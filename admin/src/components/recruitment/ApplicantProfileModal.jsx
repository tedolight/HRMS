import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import ConfirmationModal from '../common/ConfirmationModal';
import ApplicationStatusBadge from './ApplicationStatusBadge';
import { formatDate } from '../../utils/formatters/formatDate';
import { Mail, Phone, FileText, Check, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export const ApplicantProfileModal = ({
  isOpen,
  onClose,
  applicant,
  stages = [],
  onUpdateStage,
}) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmingReject, setConfirmingReject] = useState(false);
  if (!applicant) return null;

  const name = applicant.fullName || applicant.name || 'Candidate';
  const progress = applicant.progress;
  const nextStage = progress && progress.key !== 'rejected' ? stages[progress.index + 1] : undefined;
  const canReject = progress && !['rejected', 'hired'].includes(progress.key);

  const updateStage = async (stage) => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await onUpdateStage(applicant.id, stage);
    } catch (saveError) {
      setError(saveError.message || 'Could not update application progress.');
    } finally {
      setConfirmingReject(false);
      setSaving(false);
    }
  };

  if (confirmingReject) {
    return (
      <ConfirmationModal
        isOpen={isOpen}
        title="Reject this application?"
        message={`${name} will see the rejected status in the application tracker.`}
        confirmText="Reject application"
        onConfirm={() => updateStage('rejected')}
        onClose={() => { if (!saving) setConfirmingReject(false); }}
        loading={saving}
      />
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? undefined : onClose}
      title="Candidate Application Dossier"
      subtitle={`Application Ref: ${applicant.id}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5 p-1">
        {/* Profile Card Header */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-3 [overflow-wrap:anywhere]">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900">{name}</h3>
            <p className="text-xs text-primary font-medium">{applicant.jobTitle}</p>
            <span className="text-[11px] text-slate-500">Applied on {formatDate(applicant.appliedAt || applicant.appliedDate)}</span>
          </div>
          {Number.isFinite(applicant.score) && (
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Qualification Score</span>
              <span className="text-xl font-black text-emerald-600">{applicant.score}%</span>
            </div>
          )}
        </div>

        {/* Contact info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs [overflow-wrap:anywhere]">
          <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 bg-white">
            <Mail className="w-4 h-4 text-primary shrink-0" />
            <span className="min-w-0">{applicant.email}</span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 bg-white">
            <Phone className="w-4 h-4 text-primary shrink-0" />
            <span>{applicant.phone}</span>
          </div>
        </div>

        {/* Attachment */}
        <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <div className="text-xs font-bold text-slate-900">{applicant.resume || 'curriculum_vitae.pdf'}</div>
              <span className="text-[10px] text-slate-400">Verified PDF Attachment</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const attachedUrl = applicant.cvUrl || applicant.credentialsUrl;
              if (attachedUrl && attachedUrl.startsWith('data:')) {
                const link = document.createElement('a');
                link.href = attachedUrl;
                link.download = applicant.resume || `${applicant.name || applicant.fullName || 'applicant'}_cv.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success(`Downloaded ${applicant.resume || 'attached CV'}`);
                return;
              }
              const filename = (applicant.resume || `${applicant.name || applicant.fullName || 'applicant'}_cv.txt`).replace(/\.pdf$/i, '.txt');
              const content = [
                `CANDIDATE CURRICULUM VITAE SUMMARY`,
                `==================================`,
                `Name: ${name}`,
                `Applied Position: ${applicant.jobTitle || 'N/A'}`,
                `Email: ${applicant.email}`,
                `Phone: ${applicant.phone}`,
                `Qualification Score: ${applicant.score}%`,
                `Current Stage: ${progress?.label || applicant.status}`,
                `Original File: ${applicant.resume || 'curriculum_vitae.pdf'}`,
              ].join('\n');
              const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              toast.success(`Downloaded CV summary for ${applicant.name}`);
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            Download CV
          </button>
        </div>

        {/* Pipeline Stage Transition */}
        <section className="pt-4 border-t border-slate-100" aria-labelledby="applicant-progress-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h4 id="applicant-progress-heading" className="text-sm font-bold text-[#092a32]">Hiring progress</h4>
            <div aria-live="polite">
              <ApplicationStatusBadge status={progress?.key ?? applicant.status} label={progress?.label} />
            </div>
          </div>
          {progress && stages.length ? (
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2" aria-label="Hiring stages">
              {stages.map((stage, index) => {
                const current = progress.key === stage.key;
                const completed = index <= progress.index && !current;
                return (
                  <li key={stage.key}>
                    <button
                      type="button"
                      aria-current={current ? 'step' : undefined}
                      disabled={saving || current}
                      onClick={() => updateStage(stage.key)}
                      className={`flex w-full items-center gap-2 p-2 text-left text-xs font-semibold rounded-lg border transition-colors disabled:cursor-default ${current
                        ? 'bg-[#e0f5ed] border-[#87c8b3] text-[#065c4d]'
                        : 'bg-white border-slate-200 text-slate-700 enabled:hover:border-[#87c8b3] enabled:hover:bg-[#f4faf7]'}`}
                    >
                      <span className={`flex size-6 shrink-0 items-center justify-center rounded-full ${current || completed ? 'bg-[#cdeee0] text-[#065c4d]' : 'bg-slate-100 text-slate-600'}`} aria-hidden="true">
                        {completed ? <Check size={14} /> : index + 1}
                      </span>
                      {stage.label}
                      {completed && <span className="sr-only"> (completed)</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : <p className="text-xs text-[#628097]">Hiring stages are unavailable.</p>}
          {error && <p role="alert" className="mt-3 text-xs text-[#b52f3f]">{error}</p>}
          {(nextStage || canReject) && (
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {canReject && <Button variant="danger-outline" size="sm" type="button" disabled={saving} onClick={() => setConfirmingReject(true)}>Reject application</Button>}
              {nextStage && (
                <Button size="sm" type="button" disabled={saving} onClick={() => updateStage(nextStage.key)}>
                  {saving ? 'Saving…' : `Next: ${nextStage.label}`} <ArrowRight size={15} className="shrink-0" />
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
};

export default ApplicantProfileModal;
