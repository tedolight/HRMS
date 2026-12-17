import React, { useState } from 'react';
import { Briefcase, Search, Plus } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import JobOpeningsTable from '../../components/recruitment/JobOpeningsTable';
import PostJobForm from '../../components/recruitment/PostJobForm';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';
import { toast } from 'sonner';

export const RecruitmentDashboard = ({ onNavigate }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingJob, setEditingJob] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const jobs = useAdminStore((state) => state.jobs) || [];
  const departments = useAdminStore((state) => state.departments) || [];
  const addJob = useAdminStore((state) => state.addJob);
  const updateJob = useAdminStore((state) => state.updateJob);
  const toggleJobStatus = useAdminStore((state) => state.toggleJobStatus);

  const filtered = Boolean(search.trim() || statusFilter);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !search.trim() ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      (job.department && job.department.toLowerCase().includes(search.toLowerCase())) ||
      (job.description && job.description.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = !statusFilter || job.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleToggleStatus = (job) => {
    try {
      toggleJobStatus(job.id);
      setErrorMessage('');
      toast.success(`Vacancy "${job.title}" status updated.`);
    } catch (err) {
      const msg = `${job.title}: ${err.message || 'Could not update vacancy status.'}`;
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleSaveJob = (jobData) => {
    try {
      if (jobData.id) {
        updateJob(jobData.id, jobData);
        toast.success(`Vacancy "${jobData.title}" updated.`);
      } else {
        addJob(jobData);
        toast.success(`Vacancy "${jobData.title}" published.`);
      }
      setEditingJob(null);
      setErrorMessage('');
    } catch (err) {
      const msg = err.message || 'Could not save vacancy.';
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <PageContainer className="space-y-6">
      {/* Heading */}
      <div className="flex items-center flex-wrap gap-[13px]">
        <span className="inline-flex items-center justify-center shrink-0 rounded-full w-[49px] h-[49px] bg-[#d8f8ee] text-[#05695c]">
          <Briefcase size={26} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[27px] font-bold text-[#092a32] tracking-[-0.6px] leading-tight">
            Job Postings &amp; Vacancies
          </h1>
          <p className="text-[#628097] text-[12px] leading-[1.7] mt-1">
            Create, edit, and close vacancies. Keep every application in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-[10px] ml-auto">
          <Button
            variant="secondary"
            type="button"
            onClick={() => onNavigate?.('/recruitment/applicants')}
          >
            Applications
          </Button>
          <Button type="button" onClick={() => setEditingJob({})}>
            <Plus size={18} />
            Post New Vacancy
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <Card className="flex flex-wrap items-center gap-3 p-[18px]">
        <label className="flex items-center gap-2.5 flex-[1_1_280px] border border-[#e3eef2] rounded-[8px] px-3 text-[#628097] focus-within:outline-2 focus-within:outline-[#087f6d] bg-white">
          <Search size={18} className="text-[#628097] shrink-0" />
          <span className="sr-only">Search job postings</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or department…"
            className="w-full py-2.5 bg-transparent border-0 outline-none text-[#092a32] text-[12px]"
          />
        </label>

        <label>
          <span className="sr-only">Vacancy status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[42px] max-w-[235px] px-3 py-2 border border-[#e3eef2] rounded-[8px] bg-white text-[#092a32] text-[12px] outline-none focus:border-[#087f6d]"
          >
            <option value="">All Vacancy Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </label>

        {filtered && (
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
            }}
          >
            Clear filters
          </Button>
        )}
      </Card>

      {errorMessage && (
        <p className="text-[13px] rounded-[5px] p-[10px_12px] leading-[1.6] text-[#b42344] bg-[#fff0f3] border border-[#ffd2dc]">
          {errorMessage}
        </p>
      )}

      {/* Table Card */}
      <Card className="p-0 overflow-hidden" aria-label="Job postings">
        <JobOpeningsTable
          jobs={filteredJobs}
          onEdit={(job) => setEditingJob(job)}
          onToggleStatus={handleToggleStatus}
          onViewApplicants={(jobId) => onNavigate?.(`/recruitment/applicants?jobId=${encodeURIComponent(jobId)}`)}
        />

        {!filteredJobs.length && (
          <div className="flex flex-col items-center justify-center gap-3 py-9 px-5 text-center text-[#628097]">
            <Briefcase size={32} />
            <h3 className="text-[17px] font-bold text-[#092a32]">
              {filtered ? 'No matching vacancies' : 'No vacancies yet'}
            </h3>
            <p className="text-[13px] max-w-[470px] leading-[1.8]">
              {filtered
                ? 'Try another title, department, or status.'
                : 'Post your first vacancy to start recruiting.'}
            </p>
          </div>
        )}

        <div className="p-[14px_20px] border-t border-[#e3eef2] text-[#628097] text-[11px]">
          {filteredJobs.length} of {jobs.length} vacancies
        </div>
      </Card>

      {/* Create / Edit Modal */}
      {editingJob && (
        <PostJobForm
          job={editingJob.id ? editingJob : null}
          departments={departments}
          onSave={handleSaveJob}
          onClose={() => setEditingJob(null)}
        />
      )}
    </PageContainer>
  );
};

export default RecruitmentDashboard;
