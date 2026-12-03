import React from 'react';
import { Mail, FileText, Users, X } from 'lucide-react';
import Button from '../common/Button';
import ApplicationStatusBadge from './ApplicationStatusBadge';
import { formatDate } from '../../utils/formatters/formatDate';

export default function ApplicantsTable({
  applications = [],
  onView,
  onDecide,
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
              className="w-[14%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-l-[5px]"
            >
              Applicant full name
            </th>
            <th
              scope="col"
              className="w-[8%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              National ID
            </th>
            <th
              scope="col"
              className="w-[18%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Applied job title
            </th>
            <th
              scope="col"
              className="w-[18%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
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
              className="w-[10%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2]"
            >
              Status
            </th>
            <th
              scope="col"
              className="w-[20%] p-[22px_16px] uppercase text-[10px] tracking-[0.6px] font-[650] text-[#5c768a] border-b border-[#e6eff2] rounded-r-[5px]"
            >
              HR review decision
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr
              key={app.id}
              className="hover:bg-[#f9fcfb] transition-colors border-b border-[#f0f4f6] last:border-b-0"
            >
              <td className="p-[22px_16px] align-middle">
                <strong className="block text-[#092a32] text-[12.5px] font-[650]">
                  {app.fullName || app.name}
                </strong>
                <small className="block text-[#628097] text-[11px] leading-[1.6]">
                  Applied {formatDate(app.appliedDate, 'MMM d, yyyy')}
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
                  {app.email}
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
                  <FileText size={15} />
                  View CV / Cert
                </button>
              </td>
              <td className="p-[22px_16px] align-middle">
                <ApplicationStatusBadge status={app.status} />
              </td>
              <td className="p-[22px_16px] align-middle">
                {['PENDING', 'SHORTLISTED'].includes(app.status) ? (
                  <div className="flex flex-wrap gap-2 items-center">
                    {app.status === 'PENDING' ? (
                      <button
                        type="button"
                        onClick={() => onDecide?.(app, 'SHORTLISTED')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#087f6d] hover:bg-[#066756] rounded-[6px] transition-colors cursor-pointer"
                      >
                        <Users size={14} />
                        Shortlist for Interview
                      </button>
                    ) : (
                      <small className="basis-full text-[#466b82] text-[11px]">
                        Awaiting interview
                      </small>
                    )}
                    <button
                      type="button"
                      onClick={() => onDecide?.(app, 'REJECTED')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#b42344] bg-[#fff0f3] hover:bg-[#ffe2e8] border border-[#fbd3db] rounded-[6px] transition-colors cursor-pointer"
                    >
                      <X size={14} />
                      Reject
                    </button>
                  </div>
                ) : (
                  <small className="block text-[#628097] text-[11px]">
                    Decision recorded
                  </small>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { ApplicantsTable };
