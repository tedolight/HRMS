import app, { ensureBackendInitialized } from '../../server.js';
import { closePool } from '../../src/config/db.js';

export async function startTestServer() {
  await ensureBackendInitialized();

  if (process.env.TEST_API_URL) {
    return {
      baseUrl: process.env.TEST_API_URL,
      close: async () => {
        await closePool();
      },
    };
  }

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}/api`,
        close: () =>
          new Promise((res) => {
            server.closeAllConnections?.();
            server.close(async () => {
              await closePool();
              res();
            });
          }),
      });
    });
  });
}
