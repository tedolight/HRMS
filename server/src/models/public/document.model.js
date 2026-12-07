import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';

function formatDocumentRow(r) {
  const dateStr = r.uploaded_at ? new Date(r.uploaded_at).toISOString().slice(0, 10) : '2026-10-24';
  const fileData = String(r.file_data || '');
  const isDataUrl = fileData.startsWith('data:');
  const code = r.doc_code || `DOC-${r.doc_id}`;

  return {
    id: code,
    dbId: r.doc_id,
    name: r.title,
    title: r.title,
    category: r.category || 'Guidelines',
    audience: r.audience || 'Public & Staff',
    type: r.file_type || 'PDF',
    fileType: r.file_type || 'PDF',
    size: r.file_size || '1.0 MB',
    fileSize: r.file_size || '1.0 MB',
    fileName: r.file_name || '',
    fileDataUrl: isDataUrl ? fileData : '',
    downloadUrl: !isDataUrl && fileData ? fileData : `/downloads/${code}.pdf`,
    date: dateStr,
    downloads: Number(r.downloads || 0),
    description: r.description || '',
  };
}

export class DocumentModel {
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
      conditions.push('(title LIKE ? OR category LIKE ? OR description LIKE ?)');
      params.push(term, term, term);
    }
    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `SELECT * FROM institutional_documents ${whereSql} ORDER BY uploaded_at DESC, doc_id DESC`,
      params
    );
    return rows.map(formatDocumentRow);
  }

  static async getById(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      'SELECT * FROM institutional_documents WHERE doc_code = ? OR doc_id = ? LIMIT 1',
      [clean, numId]
    );
    return row ? formatDocumentRow(row) : null;
  }

  static async create(docData = {}) {
    const code = docData.id || `DOC-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
    const title = docData.name || docData.title;
    const fileData = docData.fileDataUrl || docData.downloadUrl || `/downloads/${code}.pdf`;
    const res = await query(
      `INSERT INTO institutional_documents
        (doc_code, title, category, audience, file_type, file_size, downloads, file_name, file_data, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        title,
        docData.category || 'Guidelines',
        docData.audience || 'Public & Staff',
        docData.fileType || docData.type || 'PDF',
        docData.fileSize || docData.size || '1.0 MB',
        Number(docData.downloads) || 0,
        docData.fileName || '',
        fileData,
        docData.description || 'Certified governance document.',
      ]
    );
    return this.getById(res.insertId);
  }

  static async incrementDownloads(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return null;
    await query('UPDATE institutional_documents SET downloads = downloads + 1 WHERE doc_id = ?', [
      existing.dbId,
    ]);
    return this.getById(existing.dbId);
  }

  static async delete(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return false;
    await query('DELETE FROM institutional_documents WHERE doc_id = ?', [existing.dbId]);
    return true;
  }
}
