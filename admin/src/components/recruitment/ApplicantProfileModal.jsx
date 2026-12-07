import Modal from '../common/Modal';
import { formatDate } from '../../utils/formatters/formatDate';
import { Mail, Phone, FileText } from 'lucide-react';
import { toast } from 'sonner';

export const ApplicantProfileModal = ({
  isOpen,
  onClose,
  applicant,
  onUpdateStage,
}) => {
  if (!applicant) return null;

  const stages = [
    { value: 'new', label: 'New Application' },
    { value: 'screening', label: 'Screening' },
    { value: 'interview', label: 'Interview Scheduled' },
    { value: 'offered', label: 'Formal Offer' },
    { value: 'hired', label: 'Hired' },
    { value: 'rejected', label: 'Archived / Rejected' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Candidate Application Dossier"
      subtitle={`Application Ref: ${applicant.id}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5 p-1">
        {/* Profile Card Header */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{applicant.name}</h3>
            <p className="text-xs text-primary font-medium">{applicant.jobTitle}</p>
            <span className="text-[11px] text-slate-400">Applied on {formatDate(applicant.appliedDate)}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Qualification Score</span>
            <span className="text-xl font-black text-emerald-600">{applicant.score}%</span>
          </div>
        </div>

        {/* Contact info */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 bg-white">
            <Mail className="w-4 h-4 text-primary" />
            <span className="truncate">{applicant.email}</span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 bg-white">
            <Phone className="w-4 h-4 text-primary" />
            <span>{applicant.phone}</span>
          </div>
        </div>

        {/* Attachment */}
        <div className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-primary" />
            <div>
              <div className="text-xs font-bold text-slate-900">{applicant.resume || 'curriculum_vitae.pdf'}</div>
              <span className="text-[10px] text-slate-400">Verified PDF Attachment</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const attachedUrl = applicant.cvUrl || applicant.credentialsUrl;
              if (attachedUrl && (attachedUrl.startsWith('data:') || attachedUrl.startsWith('/uploads/') || attachedUrl.startsWith('http'))) {
                const apiRoot = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');
                const resolvedUrl = attachedUrl.startsWith('/uploads/') ? `${apiRoot}${attachedUrl}` : attachedUrl;
                const link = document.createElement('a');
                link.href = resolvedUrl;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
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
                `Name: ${applicant.name}`,
                `Applied Position: ${applicant.jobTitle || 'N/A'}`,
                `Email: ${applicant.email}`,
                `Phone: ${applicant.phone}`,
                `Qualification Score: ${applicant.score}%`,
                `Current Stage: ${applicant.stage}`,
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
        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Move Candidate in Hiring Pipeline
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {stages.map((st) => (
              <button
                key={st.value}
                onClick={() => {
                  onUpdateStage(applicant.id, st.value, st.label);
                  onClose();
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                  applicant.stage === st.value
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-primary/50'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ApplicantProfileModal;
