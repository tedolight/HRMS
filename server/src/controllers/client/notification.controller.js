import { createHash } from 'node:crypto';
import { dataStore } from '../../models/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { applicationProgress } from '../../utils/applicationProgress.js';

export const getPublicNotifications = (req, res) => {
  res.set('Cache-Control', 'no-store');
  const items = dataStore.getPublicNews().map((notice) => ({
    id: `announcement:${notice.id}`,
    kind: 'announcement',
    title: notice.title,
    message: notice.excerpt || '',
    timestamp: notice.createdAt || notice.date,
  }));
  return sendSuccess(res, items, 'Public announcements retrieved.');
};

function belongsToAccount(application, account) {
  if (application.applicantAccountId != null) {
    return String(application.applicantAccountId) === String(account.id);
  }

  // Older submissions saved the signed-in email without the account ID.
  const email = String(account.email ?? '').trim().toLowerCase();
  const registeredAt = Number(account.registeredAtSeconds) * 1000;
  const appliedAt = Date.parse(application.appliedAt);
  return Boolean(email && registeredAt > 0 && Number.isFinite(appliedAt) && registeredAt <= appliedAt &&
    String(application.email ?? '').trim().toLowerCase() === email);
}

export const getApplicantNotifications = (req, res) => {
  const account = req.account;
  const notifications = [];

  for (const application of dataStore.getApplications()) {
    if (!belongsToAccount(application, account)) continue;
    const { key, label, index } = applicationProgress(application);
    const position = `${application.jobTitle || 'Job application'} (${application.id})`;
    const submittedAt = application.appliedAt || application.appliedDate;
    const receiptId = createHash('sha256').update(JSON.stringify([account.id, application.id, submittedAt])).digest('hex');
    notifications.push({
      id: `application:${receiptId}`,
      kind: 'application',
      title: 'Application received',
      message: `${position} was submitted successfully.`,
      timestamp: submittedAt,
    });
    if (key !== 'received' || application.stageChangedAt) {
      const timestamp = application.stageChangedAt || application.updatedAt || submittedAt;
      const changeId = createHash('sha256').update(JSON.stringify([receiptId, key, index, timestamp])).digest('hex');
      notifications.push({
        id: `application:${changeId}`,
        kind: 'application',
        title: label,
        message: position,
        timestamp,
      });
    }
  }

  return sendSuccess(res, { accountId: String(account.id), notifications }, 'Application updates retrieved.');
};
