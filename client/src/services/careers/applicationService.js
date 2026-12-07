import adminSyncEngine, { BACKEND_URL } from '../adminSync';

export async function submitApplication(payload) {
  return adminSyncEngine.submitApplication(payload);
}

export async function trackApplication(refOrNationalId) {
  const resp = await fetch(`${BACKEND_URL}/applications/track/${encodeURIComponent(refOrNationalId)}`);
  if (!resp.ok) return null;
  const json = await resp.json();
  return json?.data || null;
}

export default {
  submitApplication,
  trackApplication,
};
