import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const RESUMES_DIR = path.resolve(__dirname, '../../uploads/resumes');
export const PHOTOS_DIR = path.resolve(__dirname, '../../uploads/photos');

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

function verifyResumeMagicBytes(buffer, ext) {
  if (!buffer || buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    return false;
  }
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.docx') {
    // ZIP container: PK\x03\x04
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (ext === '.doc') {
    // OLE2 binary container: D0 CF 11 E0
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  }
  if (ext === '.txt') {
    if (buffer.includes(0)) return false;
    const textSample = buffer.subarray(0, 4096).toString('utf8');
    return !/<\s*script\b/i.test(textSample);
  }
  return false;
}

/**
 * Validates and persists a base64 data URI resume onto disk under uploads/resumes/.
 */
export function saveBase64ResumeToDisk(appId, dataUri, originalName = '') {
  if (!dataUri || typeof dataUri !== 'string') return '';
  if (!dataUri.startsWith('data:')) {
    // Only allow safe local upload URLs
    if (dataUri.startsWith('/uploads/') && !dataUri.includes('..')) {
      return dataUri;
    }
    throw Object.assign(new Error('Invalid CV / resume URL format.'), { statusCode: 400 });
  }

  const match = dataUri.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw Object.assign(new Error('Invalid base64 resume attachment.'), { statusCode: 400 });
  }

  const mime = match[1].toLowerCase().trim();
  if (!ALLOWED_RESUME_MIMES.has(mime)) {
    throw Object.assign(
      new Error('Unsupported resume file format. Please upload PDF, DOC, DOCX, or TXT.'),
      { statusCode: 400 }
    );
  }

  const mimeToExt = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'text/plain': '.txt',
  };

  const extFromName = path.extname(path.basename(String(originalName || ''))).toLowerCase();
  const ext = mimeToExt[mime] || (['.pdf', '.doc', '.docx', '.txt'].includes(extFromName) ? extFromName : '');
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');

  if (!verifyResumeMagicBytes(buffer, ext)) {
    throw Object.assign(
      new Error('Uploaded resume binary does not match its declared file type or exceeds 5 MB.'),
      { statusCode: 400 }
    );
  }

  const safeId = String(appId || `APP-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  fs.mkdirSync(RESUMES_DIR, { recursive: true });
  const filename = `${safeId}${ext}`;
  const fullPath = path.resolve(RESUMES_DIR, filename);
  if (!fullPath.startsWith(RESUMES_DIR)) {
    throw Object.assign(new Error('Invalid target filename.'), { statusCode: 400 });
  }

  fs.writeFileSync(fullPath, buffer);
  return `/uploads/resumes/${filename}`;
}

export function deleteUploadedFileByUrl(fileUrl) {
  if (!fileUrl || typeof fileUrl !== 'string' || !fileUrl.startsWith('/uploads/')) return;
  const rel = fileUrl.replace(/^\/uploads\//, '');
  if (rel.includes('..')) return;
  const uploadsRoot = path.resolve(__dirname, '../../uploads');
  const target = path.resolve(uploadsRoot, rel);
  if (target.startsWith(uploadsRoot) && fs.existsSync(target)) {
    try {
      fs.unlinkSync(target);
    } catch {
      // Ignore cleanup errors
    }
  }
}
