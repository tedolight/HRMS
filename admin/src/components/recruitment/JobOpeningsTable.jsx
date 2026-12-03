import React from 'react';
import { Edit2 } from 'lucide-react';
import { IconButton } from '../common/Button';
import ApplicationStatusBadge from './ApplicationStatusBadge';
import { formatDate } from '../../utils/formatters/formatDate';

export default function JobOpeningsTable({
  jobs = [],
  onEdit,
  onToggleStatus,
  onViewApplicants,
}) {
  // Use current date or fixed Nairobi date in Nov 2026
  const today = '2026-11-23';

  return (
    <div
      className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c5dbd6_#f5f9f9]"
      tabIndex={0}
      role="region"
      aria-label="Job postings table"
    >
      <table
        className="w-full table-fixed border-collapse text-left text-[11px] min-w-[780px]"
        id="job-postings-table"
      >
        <caption className="sr-only">
          Job postings, departments, application deadlines, and applicant counts
        </caption>
        <thead>
          <tr className="bg-[#f6f9fb]">
            <th
              scope="col"
              className="w-[29%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-l-[5px]"
            >
              Title
            </th>
            <th
              scope="col"
              className="w-[21%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Department
            </th>
            <th
              scope="col"
              className="w-[15%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Deadline
            </th>
            <th
              scope="col"
              className="w-[12%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Applicants
            </th>
            <th
              scope="col"
              className="w-[13%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Status
            </th>
            <th
              scope="col"
              className="w-[10%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-r-[5px]"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const isOverdue = job.status === 'OPEN' && job.deadline < today;
            return (
              <tr
                key={job.id}
                className="hover:bg-[#f9fcfb] transition-colors border-b border-[#f0f4f6] last:border-b-0"
              >
                <td className="p-[22px_16px] align-middle">
                  <strong className="block text-[#092a32] text-[12.5px] font-[650]">
                    {job.title}
                  </strong>
                  <span className="line-clamp-1 text-[#628097] text-[12px] mt-0.5">
                    {job.description}
                  </span>
                </td>
                <td className="p-[22px_16px] align-middle text-[#466b82] text-[12px]">
                  {job.department}
                </td>
                <td className="p-[22px_16px] align-middle">
                  <time dateTime={job.deadline} className="text-[#466b82] text-[12px]">
                    {formatDate(job.deadline, 'MMM d, yyyy')}
                  </time>
                  {isOverdue && (
                    <small className="block text-[#95620b] text-[11px] mt-0.5">
                      Deadline passed
                    </small>
                  )}
                </td>
                <td className="p-[22px_16px] align-middle">
                  <button
                    type="button"
                    onClick={() => onViewApplicants?.(job.id)}
                    className="border-0 rounded-[5px] px-[9px] py-[5px] text-[#21598c] bg-[#edf5ff] hover:bg-[#ddeefe] text-[12px] font-[650] cursor-pointer transition-colors"
                    aria-label={`View ${job.applicantCount || 0} applications for ${job.title}`}
                  >
                    {job.applicantCount || 0} applied
                  </button>
                </td>
                <td className="p-[22px_16px] align-middle">
                  <button
                    type="button"
                    onClick={() => onToggleStatus?.(job)}
                    className="border-0 p-0 bg-transparent cursor-pointer text-left group"
                    aria-label={`${job.status === 'OPEN' ? 'Close' : 'Reopen'} ${job.title}`}
                  >
                    <ApplicationStatusBadge status={job.status} />
                    <small className="block mt-1 text-[#628097] text-[10px] group-hover:underline">
                      {job.status === 'OPEN' ? 'Close vacancy' : 'Reopen vacancy'}
                    </small>
                  </button>
                </td>
                <td className="p-[22px_16px] align-middle">
                  <IconButton
                    variant="edit"
                    onClick={() => onEdit?.(job)}
                    title={`Edit ${job.title}`}
                    aria-label={`Edit ${job.title}`}
                  >
                    <Edit2 size={17} />
                  </IconButton>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export { JobOpeningsTable };
