import { useEffect, useState } from 'react';
import { ChevronDown, Inbox, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';
import ROUTES from '../../routes/config/routes.js';
import { loadDepartmentEnquiries } from '../../services/department/departmentService.js';

const receivedAt = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Addis_Ababa',
});

function Enquiry({ enquiry, expanded }) {
  const date = new Date(enquiry.createdAt);
  return (
    <details open={expanded || undefined} className="group rounded-2xl border border-[#dbebe3] bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-4 hover:bg-[#f4faf7] focus-visible:outline-2 focus-visible:outline-[#0d6b52] sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-sm font-bold text-[#0a4738] [overflow-wrap:anywhere]">{enquiry.subject}</span>
          <span className="mt-1 block text-xs text-[#516d63] [overflow-wrap:anywhere]">
            {enquiry.fullName} · {enquiry.ticketId}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {Number.isFinite(date.getTime()) && (
            <time dateTime={enquiry.createdAt} className="hidden text-xs text-[#516d63] sm:inline">{receivedAt.format(date)}</time>
          )}
          <ChevronDown aria-hidden="true" className="size-4 text-[#0d6b52] group-open:rotate-180" />
        </span>
      </summary>
      <div className="space-y-4 border-t border-[#dbebe3] p-4 sm:p-5">
        <dl className="grid gap-3 text-xs text-[#516d63] sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="font-semibold text-[#0a4738]">Sender email</dt>
            <dd className="mt-1 [overflow-wrap:anywhere]">
              <a className="text-[#0d6b52] underline" href={`mailto:${encodeURIComponent(enquiry.email).replace('%40', '@')}`}>{enquiry.email}</a>
            </dd>
          </div>
          {enquiry.phone && (
            <div>
              <dt className="font-semibold text-[#0a4738]">Phone</dt>
              <dd className="mt-1 [overflow-wrap:anywhere]">{enquiry.phone}</dd>
            </div>
          )}
        </dl>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#0a4738] [overflow-wrap:anywhere]">{enquiry.message}</p>
      </div>
    </details>
  );
}

export default function DepartmentEnquiries() {
  const [searchParams] = useSearchParams();
  const ticket = searchParams.get('ticket')?.trim().toUpperCase();
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState(null);
  const requestKey = `${ticket || ''}:${refresh}`;

  useEffect(() => {
    const controller = new AbortController();
    loadDepartmentEnquiries(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ requestKey, data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ requestKey, error: error.message });
    });
    return () => controller.abort();
  }, [requestKey]);

  const current = result?.requestKey === requestKey ? result : null;
  const enquiries = current?.data?.enquiries ?? [];
  const visible = ticket ? enquiries.filter((item) => item.ticketId.toUpperCase() === ticket) : enquiries;

  return (
    <PageContainer className="max-w-4xl space-y-5">
      <PageItem>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e6f7f1] text-[#0d6b52]">
              <Inbox aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-[#0a4738]">Public Enquiries</h1>
              {current?.data && <p className="mt-0.5 text-sm text-[#516d63] [overflow-wrap:anywhere]">{current.data.department.name}</p>}
            </div>
          </div>
          <button
            type="button"
            disabled={!current}
            onClick={() => setRefresh((version) => version + 1)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#c1e8df] bg-white px-4 text-sm font-semibold text-[#0d6b52] hover:bg-[#e6f7f1] disabled:opacity-60"
          >
            <RefreshCw aria-hidden="true" className="size-4" /> Refresh
          </button>
        </header>
      </PageItem>

      <PageItem className="space-y-3">
        {ticket && (
          <Link to={ROUTES.DEPARTMENT_ENQUIRIES} className="inline-block text-sm font-semibold text-[#0d6b52] hover:underline">
            All enquiries
          </Link>
        )}
        {!current && <p role="status" className="text-sm text-[#516d63]">Loading public enquiries…</p>}
        {current?.error && <p role="alert" className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-800">{current.error}</p>}
        {current?.data && visible.length === 0 && (
          <p className="rounded-xl border border-[#dbebe3] bg-white p-5 text-sm text-[#516d63]">
            {ticket ? 'This enquiry is unavailable.' : 'Your department has no public enquiries yet.'}
          </p>
        )}
        {visible.map((enquiry) => <Enquiry key={enquiry.ticketId} enquiry={enquiry} expanded={Boolean(ticket)} />)}
      </PageItem>
    </PageContainer>
  );
}
