import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';

function parseJsonArray(raw, fallback = []) {
  if (!raw) return fallback;
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function mapCategoryEnum(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('TRAIN')) return 'TRAINING';
  if (up.includes('CERT')) return 'CERTIFICATION';
  if (up.includes('CONSULT') || up.includes('ADVIS')) return 'CONSULTING';
  if (up.includes('RESEARCH')) return 'RESEARCH';
  if (up.includes('INFRA')) return 'INFRASTRUCTURE';
  if (up.includes('IT') || up.includes('PUBLIC') || up.includes('SUPPORT')) return 'IT_SUPPORT';
  return 'OTHER';
}

function formatServiceRow(r) {
  return {
    id: r.service_code || `SRV-${r.service_id}`,
    dbId: r.service_id,
    name: r.name,
    category: r.category_label || r.category || 'Public Service',
    dbCategory: r.category,
    icon: r.icon || 'Compass',
    timeframe: r.timeframe || '3-5 working days',
    description: r.description || '',
    requirements: parseJsonArray(r.requirements_json, ['Standard citizen identification']),
    steps: parseJsonArray(r.steps_json, ['Submit online or at zonal service desk']),
    status: r.is_active ? 'PUBLISHED' : 'DRAFT',
    isActive: Boolean(r.is_active),
  };
}

export class PublicServiceModel {
  static async getAll(filters = {}) {
    const conditions = ['is_active = TRUE'];
    const params = [];
    const { q, category } = filters;

    if (category && category !== 'All') {
      conditions.push('(LOWER(category_label) = LOWER(?) OR LOWER(category) = LOWER(?))');
      params.push(category, category);
    }
    if (q) {
      const term = `%${String(q).trim()}%`;
      conditions.push('(name LIKE ? OR description LIKE ?)');
      params.push(term, term);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `SELECT * FROM public_services ${whereSql} ORDER BY created_at DESC, service_id DESC`,
      params
    );
    return rows.map(formatServiceRow);
  }

  static async getById(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      'SELECT * FROM public_services WHERE service_code = ? OR service_id = ? LIMIT 1',
      [clean, numId]
    );
    return row ? formatServiceRow(row) : null;
  }

  static async save(srvData = {}) {
    const existing = srvData.id ? await this.getById(srvData.id) : null;
    const catLabel = srvData.category || 'Public Service';
    const reqs = Array.isArray(srvData.requirements)
      ? srvData.requirements
      : typeof srvData.requirements === 'string'
        ? srvData.requirements.split('\n').map((s) => s.trim()).filter(Boolean)
        : ['Citizen identification'];
    const steps = Array.isArray(srvData.steps)
      ? srvData.steps
      : typeof srvData.steps === 'string'
        ? srvData.steps.split('\n').map((s) => s.trim()).filter(Boolean)
        : ['Submit online or at zonal office'];

    if (existing) {
      await query(
        `UPDATE public_services
         SET name = ?, description = ?, icon = ?, category = ?, category_label = ?,
             timeframe = ?, requirements_json = ?, steps_json = ?, updated_at = NOW()
         WHERE service_id = ?`,
        [
          srvData.name || srvData.title || existing.name,
          srvData.description ?? existing.description,
          srvData.icon ?? existing.icon,
          mapCategoryEnum(catLabel),
          catLabel,
          srvData.timeframe ?? existing.timeframe,
          JSON.stringify(reqs),
          JSON.stringify(steps),
          existing.dbId,
        ]
      );
      return this.getById(existing.dbId);
    }

    const code = srvData.id || `SRV-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
    const res = await query(
      `INSERT INTO public_services
        (service_code, name, description, icon, category, category_label, timeframe, requirements_json, steps_json, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        code,
        srvData.name || srvData.title,
        srvData.description || '',
        srvData.icon || 'Compass',
        mapCategoryEnum(catLabel),
        catLabel,
        srvData.timeframe || '3-5 working days',
        JSON.stringify(reqs),
        JSON.stringify(steps),
      ]
    );
    return this.getById(res.insertId);
  }

  static async delete(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return false;
    await query('DELETE FROM public_services WHERE service_id = ?', [existing.dbId]);
    return true;
  }
}
