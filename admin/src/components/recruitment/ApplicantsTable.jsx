import React from 'react';
import { Mail, FileText, ChevronRight } from 'lucide-react';
import ApplicationStatusBadge from './ApplicationStatusBadge';
import { formatDate } from '../../utils/formatters/formatDate';

export default function ApplicantsTable({
  applications = [],
  onView,
}) {
  return (
    <div
      className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#c5dbd6_#f5f9f9]"
      tabIndex={0}
      role="region"
      aria-label="Candidate applications table"
    >
      <table
        className="w-full table-fixed border-collapse text-left text-[11px] min-w-[1120px]"
        id="applications-table"
      >
        <caption className="sr-only">
          Candidate applications and HR review decisions, most recent first
        </caption>
        <thead>
          <tr className="bg-[#f6f9fb]">
            <th
              scope="col"
              className="w-[16%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-l-[5px]"
            >
              Applicant full name
            </th>
            <th
              scope="col"
              className="w-[10%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              National ID
            </th>
            <th
              scope="col"
              className="w-[20%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Applied job title
            </th>
            <th
              scope="col"
              className="w-[22%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Contact info
            </th>
            <th
              scope="col"
              className="w-[12%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Credentials
            </th>
            <th
              scope="col"
              className="w-[20%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-r-[5px]"
            >
              Hiring progress
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr
              key={app.id}
              className="hover:bg-[#f9fcfb] transition-colors border-b border-[#f0f4f6] last:border-b-0 [overflow-wrap:anywhere]"
            >
              <td className="p-[22px_16px] align-middle">
                <strong className="block text-[#092a32] text-[12.5px] font-[650]">
                  {app.fullName || app.name}
                </strong>
                <small className="block text-[#628097] text-[11px] leading-[1.6]">
                  Applied {formatDate(app.appliedAt || app.appliedDate, 'MMM d, yyyy')}
                </small>
              </td>
              <td className="p-[22px_16px] align-middle text-[#466b82] text-[12px]">
                {app.nationalId || 'Not supplied'}
              </td>
              <td className="p-[22px_16px] align-middle">
                <strong className="block text-[#092a32] text-[12px] font-[650]">
                  {app.jobTitle}
                </strong>
                <small className="block text-[#628097] text-[11px] leading-[1.6]">
                  {app.department || 'Software Engineering'}
                </small>
              </td>
              <td className="p-[22px_16px] align-middle">
                <span className="flex items-center gap-1.5 text-[#466b82] text-[12px]">
                  <Mail size={14} className="text-[#628097] shrink-0" />
                  <span className="min-w-0">{app.email}</span>
                </span>
                <small className="block text-[#628097] text-[11px] leading-[1.6] mt-0.5">
                  {app.phone}
                </small>
              </td>
              <td className="p-[22px_16px] align-middle">
                <button
                  type="button"
                  onClick={() => onView?.(app)}
                  className="border-0 rounded-[5px] px-[9px] py-[5px] text-[#21598c] bg-[#edf5ff] hover:bg-[#ddeefe] text-[12px] font-[650] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                >
                  <FileText size={15} className="shrink-0" />
                  View CV / Cert
                </button>
              </td>
              <td className="p-[22px_16px] align-middle">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ApplicationStatusBadge status={app.progress?.key ?? app.status} label={app.progress?.shortLabel} />
                  <button
                    type="button"
                    onClick={() => onView?.(app)}
                    aria-label={`View hiring progress for ${app.fullName || app.name || app.id}`}
                    className="inline-flex min-w-0 items-center gap-0.5 rounded text-left text-[11px] font-semibold text-[#087f6d] hover:underline focus-visible:outline-[#087f6d] cursor-pointer"
                  >
                    View progress <ChevronRight size={13} className="shrink-0" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { ApplicantsTable };
