import { dataStore } from '../../models/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_MULTIPART_BYTES = MAX_PHOTO_BYTES + 256 * 1024;

function parseMultipartPhoto(req) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!boundaryMatch) {
      reject(Object.assign(new Error('Invalid photo upload request.'), { status: 400 }));
      return;
    }

    const boundary = `--${boundaryMatch[1] || boundaryMatch[2]}`;
    const boundaryBuf = Buffer.from(boundary);
    const headerSep = Buffer.from('\r\n\r\n');
    const chunks = [];
    let total = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > MAX_MULTIPART_BYTES) {
        aborted = true;
        reject(
          Object.assign(new Error('Choose a nonempty photo no larger than 5 MB.'), { status: 413 })
        );
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', () => {
      if (!aborted) {
        aborted = true;
        reject(Object.assign(new Error('Failed to read uploaded photo.'), { status: 400 }));
      }
    });

    req.on('end', () => {
      if (aborted) return;
      const body = Buffer.concat(chunks);
      let pos = 0;

      while (pos < body.length) {
        const partStart = body.indexOf(boundaryBuf, pos);
        if (partStart === -1) break;
        const afterBoundary = partStart + boundaryBuf.length;
        // End boundary `--boundary--`
        if (body[afterBoundary] === 0x2d && body[afterBoundary + 1] === 0x2d) break;

        const nextBoundary = body.indexOf(boundaryBuf, afterBoundary);
        if (nextBoundary === -1) break;

        // Skip leading CRLF after boundary line
        const partHeadStart =
          body[afterBoundary] === 0x0d && body[afterBoundary + 1] === 0x0a
            ? afterBoundary + 2
            : afterBoundary;
        const sepIdx = body.indexOf(headerSep, partHeadStart);
        if (sepIdx !== -1 && sepIdx < nextBoundary) {
          const headersText = body.subarray(partHeadStart, sepIdx).toString('utf8');
          const nameMatch = headersText.match(/name="([^"]+)"/i);
          if (nameMatch?.[1] === 'photo') {
            const typeMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i);
            const mimeType = typeMatch?.[1]?.trim().toLowerCase();
            if (!ALLOWED_PHOTO_TYPES.has(mimeType)) {
              reject(
                Object.assign(new Error('Choose a JPG, PNG, or WebP image.'), { status: 400 })
              );
              return;
            }
            let fileEnd = nextBoundary;
            if (body[fileEnd - 2] === 0x0d && body[fileEnd - 1] === 0x0a) {
              fileEnd -= 2;
            }
            const fileBuf = body.subarray(sepIdx + 4, fileEnd);
            if (!fileBuf.length || fileBuf.length > MAX_PHOTO_BYTES) {
              reject(
                Object.assign(new Error('Choose a nonempty photo no larger than 5 MB.'), {
                  status: 400,
                })
              );
              return;
            }
            resolve(`data:${mimeType};base64,${fileBuf.toString('base64')}`);
            return;
          }
        }

        pos = nextBoundary;
      }

      reject(Object.assign(new Error('Choose a profile photo.'), { status: 400 }));
    });
  });
}

export const getProfile = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeProfile(employeeId);
  return res.json(data);
};

export const updatePhoto = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const contentType = req.headers['content-type'] || '';

  try {
    let photoUrl = null;
    if (contentType.toLowerCase().includes('multipart/form-data')) {
      photoUrl = await parseMultipartPhoto(req);
    } else if (typeof req.body?.photoUrl === 'string' && req.body.photoUrl.trim()) {
      photoUrl = req.body.photoUrl.trim();
    } else {
      return res.status(400).json({ message: 'Choose a profile photo.' });
    }

    const updated = await dataStore.change(() =>
      dataStore.updateEmployeePhoto(employeeId, photoUrl)
    );
    return res.json(updated);
  } catch (err) {
    return res
      .status(err.status || 400)
      .json({ message: err.message || 'Your photo could not be saved. Please try again.' });
  }
};

export const deletePhoto = async (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  try {
    const updated = await dataStore.change(() =>
      dataStore.updateEmployeePhoto(employeeId, null)
    );
    return res.json(updated);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({ message: err.message || 'Your photo could not be removed. Please try again.' });
  }
};
