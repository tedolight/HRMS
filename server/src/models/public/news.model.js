import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';
import { NotificationModel } from '../notification/notification.model.js';

function formatAnnouncementRow(r) {
  const dateStr = r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : '2026-10-22';
  const body = String(r.content || '');
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    id: r.announcement_code || `ANN-${r.announcement_id}`,
    dbId: r.announcement_id,
    title: r.title,
    category: r.category || 'Announcement',
    targetAudience: r.target_audience || 'ALL',
    date: dateStr,
    postedBy: r.posted_by_name || 'HR Management',
    author: r.posted_by_name || 'HR Management',
    excerpt: body.slice(0, 180),
    content: paragraphs.length > 0 ? paragraphs : [body],
    readTime: `${Math.max(1, Math.ceil(body.split(/\s+/).length / 180))} min read`,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

export class NewsModel {
  static async getAll(filters = {}) {
    const conditions = [];
    const params = [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(category);
    }
    if (q) {
      const term = `%${String(q).trim()}%`;
      conditions.push('(title LIKE ? OR content LIKE ?)');
      params.push(term, term);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `SELECT * FROM announcements ${whereSql} ORDER BY created_at DESC, announcement_id DESC`,
      params
    );
    return rows.map(formatAnnouncementRow);
  }

  static async getById(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      'SELECT * FROM announcements WHERE announcement_code = ? OR announcement_id = ? LIMIT 1',
      [clean, numId]
    );
    return row ? formatAnnouncementRow(row) : null;
  }

  static async create(annData = {}) {
    const code = annData.id || `ANN-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
    const contentString = Array.isArray(annData.content)
      ? annData.content.join('\n\n')
      : String(annData.content || annData.excerpt || '');
    const audienceUp = String(annData.targetAudience || 'ALL').toUpperCase();
    const targetAudience = ['ALL', 'EMPLOYEES', 'PUBLIC'].includes(audienceUp) ? audienceUp : 'ALL';
    const postedBy = annData.postedBy || annData.author || 'HR Management';

    const res = await query(
      `INSERT INTO announcements
        (announcement_code, title, content, category, posted_by_name, target_audience)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [code, annData.title, contentString, annData.category || 'Announcement', postedBy, targetAudience]
    );

    await NotificationModel.add({
      title: `Announcement: ${annData.title}`,
      message: contentString.slice(0, 160) || 'New official announcement published by HR Management.',
      type: 'ANNOUNCEMENT',
      category: 'ANNOUNCEMENT',
      audience: targetAudience === 'EMPLOYEES' ? 'EMPLOYEE' : 'ALL',
      entityType: 'announcement',
      entityId: res.insertId,
      link: '/news',
    });

    return this.getById(res.insertId);
  }

  static async delete(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return false;
    await query('DELETE FROM announcements WHERE announcement_id = ?', [existing.dbId]);
    return true;
  }
}
