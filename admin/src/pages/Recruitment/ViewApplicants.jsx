import React, { useState } from 'react';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { FileText, Briefcase, Search, Users } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import ApplicantsTable from '../../components/recruitment/ApplicantsTable';
import ApplicantProfileModal from '../../components/recruitment/ApplicantProfileModal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import useAdminStore from '../../store';

export const ViewApplicants = ({ onNavigate }) => {
  const [search, setSearch] = useState('');
  const [jobId, setJobId] = useState('');
  const [status, setStatus] = useState('');
  const [viewingApplicant, setViewingApplicant] = useState(null);
  const [decision, setDecision] = useState(null);

  const applications = useAdminStore((state) => state.applicants) || [];
  const jobs = useAdminStore((state) => state.jobs) || [];
  const updateApplicantStage = useAdminStore((state) => state.updateApplicantStage);

  const filtered = Boolean(search.trim() || jobId || status);

  const filteredApplications = applications.filter((app) => {
    const candidateName = app.fullName || app.name || '';
    const nationalId = app.nationalId || '';
    const position = app.jobTitle || '';

    const matchesSearch =
      !search.trim() ||
      candidateName.toLowerCase().includes(search.toLowerCase()) ||
      nationalId.toLowerCase().includes(search.toLowerCase()) ||
      position.toLowerCase().includes(search.toLowerCase());

    const matchesJob = !jobId || app.jobId === jobId;
    const matchesStatus = !status || app.status === status;

    return matchesSearch && matchesJob && matchesStatus;
  });

  const handleConfirmDecision = () => {
    if (decision) {
      updateApplicantStage(decision.applicant.id, decision.status.toLowerCase(), decision.status);
      setDecision(null);
    }
  };

  return (
    <PageContainer className="space-y-6">
      {/* Heading */}
      <div className="flex items-center flex-wrap gap-[13px]">
        <span className="inline-flex items-center justify-center shrink-0 rounded-full w-[49px] h-[49px] bg-[#d8f8ee] text-[#05695c]">
          <FileText size={26} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[27px] font-bold text-[#092a32] tracking-[-0.6px] leading-tight">
            Candidate Applications
          </h1>
          <p className="text-[#628097] text-[12px] leading-[1.7] mt-1">
            Review candidate details and credentials, then shortlist suitable applicants for interview.
          </p>
        </div>
        <Button
          variant="secondary"
          type="button"
          onClick={() => onNavigate?.('/recruitment')}
          className="ml-auto"
        >
          <Briefcase size={16} />
          Job Postings
        </Button>
      </div>

      {/* Filter Card */}
      <Card className="flex flex-wrap items-center gap-3 p-[18px]">
        <label className="flex items-center gap-2.5 flex-[1_1_280px] border border-[#e3eef2] rounded-[8px] px-3 text-[#628097] focus-within:outline-2 focus-within:outline-[#087f6d] bg-white">
          <Search size={18} className="text-[#628097] shrink-0" />
          <span className="sr-only">Search candidate applications</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by candidate name, national ID, or position…"
            className="w-full py-2.5 bg-transparent border-0 outline-none text-[#092a32] text-[12px]"
          />
        </label>

        <label>
          <span className="sr-only">Applied vacancy</span>
          <select
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className="min-h-[42px] max-w-[235px] px-3 py-2 border border-[#e3eef2] rounded-[8px] bg-white text-[#092a32] text-[12px] outline-none focus:border-[#087f6d]"
          >
            <option value="">All Vacancies</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Application status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="min-h-[42px] max-w-[235px] px-3 py-2 border border-[#e3eef2] rounded-[8px] bg-white text-[#092a32] text-[12px] outline-none focus:border-[#087f6d]"
          >
            <option value="">All Application Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="SHORTLISTED">SHORTLISTED</option>
            <option value="HIRED">HIRED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </label>

        {filtered && (
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              setSearch('');
              setJobId('');
              setStatus('');
            }}
          >
            Clear filters
          </Button>
        )}
      </Card>

      {/* Applications Table Card */}
      <Card className="p-0 overflow-hidden" aria-label="Candidate applications">
        <ApplicantsTable
          applications={filteredApplications}
          onView={(app) => setViewingApplicant(app)}
          onDecide={(app, nextStatus) => setDecision({ applicant: app, status: nextStatus })}
        />

        {!filteredApplications.length && (
          <div className="flex flex-col items-center justify-center gap-3 py-9 px-5 text-center text-[#628097]">
            <Users size={32} />
            <h3 className="text-[17px] font-bold text-[#092a32]">
              {filtered ? 'No matching applications' : 'No applications yet'}
            </h3>
            <p className="text-[13px] max-w-[470px] leading-[1.8]">
              {filtered
                ? 'Try a different candidate, vacancy, or status.'
                : 'Candidate applications will appear here when received.'}
            </p>
          </div>
        )}

        <div className="p-[14px_20px] border-t border-[#e3eef2] text-[#628097] text-[11px]">
          {filteredApplications.length} of {applications.length} applications
        </div>
      </Card>

      {/* Applicant Dossier / CV Modal */}
      {viewingApplicant && (
        <ApplicantProfileModal
          isOpen={Boolean(viewingApplicant)}
          onClose={() => setViewingApplicant(null)}
          applicant={viewingApplicant}
          onUpdateStage={(id, stage, nextStatus) => {
            updateApplicantStage(id, stage, nextStatus);
            setViewingApplicant(null);
          }}
        />
      )}

      {/* Decision confirmation modal */}
      {decision && (
        <ConfirmationModal
          isOpen={Boolean(decision)}
          title={
            decision.status === 'SHORTLISTED'
              ? 'Shortlist Candidate for Interview?'
              : 'Reject Application?'
          }
          confirmLabel={
            decision.status === 'SHORTLISTED' ? 'Shortlist for Interview' : 'Reject Application'
          }
          variant={decision.status === 'SHORTLISTED' ? 'primary' : 'danger'}
          onCancel={() => setDecision(null)}
          onConfirm={handleConfirmDecision}
        >
          <p>
            {decision.status === 'SHORTLISTED' ? 'Shortlist' : 'Reject'}{' '}
            <strong>{decision.applicant.fullName || decision.applicant.name}</strong> for{' '}
            <strong>{decision.applicant.jobTitle}</strong>
            {decision.status === 'SHORTLISTED' ? ' for an interview' : ''}?
          </p>
          {decision.status === 'SHORTLISTED' && (
            <p className="mt-2 text-xs text-[#628097]">
              Arrange the interview separately. Shortlisting does not confirm employment or send an
              invitation.
            </p>
          )}
        </ConfirmationModal>
      )}
    </PageContainer>
  );
};

export default ViewApplicants;
