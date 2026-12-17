export const applicationStages = [
  { key: 'received', label: 'Application received', shortLabel: 'Received', description: 'Application registered' },
  { key: 'screening', label: 'Screening', shortLabel: 'Screening', description: 'Documents and eligibility review' },
  { key: 'assessment', label: 'Shortlisted for assessment', shortLabel: 'Shortlisted', description: 'Written exam or other assessment' },
  { key: 'interview', label: 'Interview scheduled', shortLabel: 'Interview', description: 'Department interview' },
  { key: 'offered', label: 'Formal offer', shortLabel: 'Offer', description: 'Employment offer' },
  { key: 'hired', label: 'Hired', shortLabel: 'Hired', description: 'Final placement' },
];

const rejectedStage = { key: 'rejected', label: 'Rejected', shortLabel: 'Rejected' };
const stagesByKey = new Map([...applicationStages, rejectedStage].map((stage) => [stage.key, stage]));
const aliases = new Map([
  ['new', 'received'], ['new application', 'received'], ['pending', 'received'],
  ['application received / under review', 'received'], ['under review', 'received'],
  ['documents verified / under final review', 'screening'], ['document verification', 'screening'],
  ['shortlisted', 'assessment'], ['shortlisted for written exam', 'assessment'], ['competency exam', 'assessment'],
  ['department interview', 'interview'], ['offer', 'offered'], ['final placement', 'offered'],
  ['archived / rejected', 'rejected'], ['archived', 'rejected'],
]);

export function applicationStageKey(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const normalized = String(value ?? '').trim().toLowerCase().replace(/_/g, ' ');
  if (/^\d+$/.test(normalized)) return applicationStages[Number(normalized)]?.key;
  if (stagesByKey.has(normalized)) return normalized;
  return aliases.get(normalized) ?? applicationStages.find(({ label }) => label.toLowerCase() === normalized)?.key;
}

export function applicationProgress(application) {
  const stageKey = applicationStageKey(application.stage);
  const statusKey = applicationStageKey(application.status);
  const rejected = stageKey === 'rejected' || statusKey === 'rejected';
  const reached = statusKey && statusKey !== 'received' && !rejected ? statusKey : stageKey;
  const index = Math.max(0, applicationStages.findIndex(({ key }) => key === reached));
  return { ...(rejected ? rejectedStage : applicationStages[index]), index };
}

export function applicationDecision(application, key) {
  const stage = stagesByKey.get(key);
  const index = key === 'rejected' ? applicationProgress(application).index
    : applicationStages.indexOf(stage);
  return { stage: index, status: stage.label };
}
