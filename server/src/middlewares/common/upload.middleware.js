import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendError } from '../../utils/apiResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = path.resolve(__dirname, '../../../uploads');
export const PHOTOS_DIR = path.join(UPLOADS_ROOT, 'photos');
export const RESUMES_DIR = path.join(UPLOADS_ROOT, 'resumes');

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

function detectImageExtensionByMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

/**
 * Lightweight zero-dependency multipart/form-data parser for single verified image upload ('photo').
 */
export const uploadSinglePhoto = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }

  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) {
    return sendError(res, 'Invalid multipart/form-data request: missing boundary.', 400);
  }
  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const chunks = [];
  let totalLength = 0;

  req.on('data', (chunk) => {
    totalLength += chunk.length;
    if (totalLength > MAX_PHOTO_BYTES + 64 * 1024) {
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (totalLength > MAX_PHOTO_BYTES + 64 * 1024) {
      return sendError(res, 'Photo exceeds maximum allowed size of 5 MB.', 413);
    }

    try {
      const rawBuffer = Buffer.concat(chunks);
      const boundaryBuf = Buffer.from(`--${boundary}`);
      let pos = rawBuffer.indexOf(boundaryBuf);
      if (pos === -1) {
        return sendError(res, 'Malformed multipart body.', 400);
      }

      while (pos !== -1) {
        const partStart = pos + boundaryBuf.length;
        if (rawBuffer[partStart] === 0x2d && rawBuffer[partStart + 1] === 0x2d) break;

        const nextPos = rawBuffer.indexOf(boundaryBuf, partStart);
        if (nextPos === -1) break;

        const headerStart =
          rawBuffer[partStart] === 0x0d && rawBuffer[partStart + 1] === 0x0a
            ? partStart + 2
            : partStart;
        const headerEnd = rawBuffer.indexOf(Buffer.from('\r\n\r\n'), headerStart);
        if (headerEnd === -1 || headerEnd > nextPos) {
          pos = nextPos;
          continue;
        }

        const headersText = rawBuffer.subarray(headerStart, headerEnd).toString('utf8');
        const contentStart = headerEnd + 4;
        let contentEnd = nextPos;
        if (rawBuffer[contentEnd - 2] === 0x0d && rawBuffer[contentEnd - 1] === 0x0a) {
          contentEnd -= 2;
        }
        const fileData = rawBuffer.subarray(contentStart, contentEnd);

        const nameMatch = headersText.match(/name="([^"]+)"/i);
        const filenameMatch = headersText.match(/filename="([^"]*)"/i);

        if (nameMatch && filenameMatch && filenameMatch[1]) {
          if (fileData.length === 0 || fileData.length > MAX_PHOTO_BYTES) {
            return sendError(res, 'Photo file must be between 1 byte and 5 MB.', 400);
          }
          const ext = detectImageExtensionByMagicBytes(fileData);
          if (!ext) {
            return sendError(
              res,
              'Unsupported or invalid image binary. Only genuine JPEG, PNG, and WebP images are allowed.',
              400
            );
          }

          const rawId = req.user?.id || 'emp';
          const safeId = String(rawId).replace(/[^a-zA-Z0-9_-]/g, '_');
          const filename = `${safeId}-${Date.now()}${ext}`;
          fs.mkdirSync(PHOTOS_DIR, { recursive: true });
          const targetPath = path.resolve(PHOTOS_DIR, filename);
          if (!targetPath.startsWith(PHOTOS_DIR)) {
            return sendError(res, 'Invalid destination file path.', 400);
          }

          fs.writeFileSync(targetPath, fileData);
          req.uploadedFile = {
            field: nameMatch[1],
            originalName: path.basename(filenameMatch[1]),
            filename,
            size: fileData.length,
            url: `/uploads/photos/${filename}`,
            buffer: fileData,
            mimeType: ext === '.jpg' ? 'image/jpeg' : ext === '.png' ? 'image/png' : 'image/webp',
          };
          break;
        }

        pos = nextPos;
      }

      return next();
    } catch (err) {
      return sendError(res, `Failed to process uploaded file: ${err.message}`, 400);
    }
  });

  req.on('error', () => {
    return sendError(res, 'File upload stream interrupted.', 400);
  });
};
