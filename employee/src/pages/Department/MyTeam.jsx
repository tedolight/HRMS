import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Search, Users } from 'lucide-react';
import { loadDepartmentTeam } from '../../services/department/departmentService.js';
import TeamTable from '../../components/department/TeamTable.jsx';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function MyTeam() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await loadDepartmentTeam();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(false), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const query = search.trim().toLowerCase();
  const employees = (data?.employees || []).filter((e) =>
    [e.fullName, e.serialNumber, e.email || ''].some((val) =>
      String(val).toLowerCase().includes(query)
    )
  );
  const totalPages = Math.max(1, Math.ceil(employees.length / 10));
  const current = Math.min(page, totalPages);

  return (
    <PageContainer className="space-y-5 max-w-[1240px]">
      <PageItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">My Team</h1>
              <p className="text-xs text-[#516d63] mt-0.5">
                View your department&apos;s employees and add new team members. HR manages later record changes.
              </p>
            </div>
          </div>

          <Link
            to="/head/team/add"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0d6b52] px-4 text-[12px] font-semibold text-white hover:bg-[#0a5742] self-start sm:self-auto"
          >
            <UserPlus size={16} />
            <span>Add Employee</span>
          </Link>
        </div>
      </PageItem>

      <PageItem>
        <section className="overflow-hidden rounded-xl border border-[#dbebe3] bg-white">
          <div className="p-5 border-b border-[#edf5f1]">
            <label htmlFor="team-search" className="mb-2 block text-[12px] font-semibold text-[#0a4738]">
              Search team
            </label>
            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-[#7c988e] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="team-search"
                value={search}
                placeholder="Name, employee ID, or email"
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="min-h-10 w-full rounded-lg border border-[#dbebe3] bg-[#f7fbf9] pl-10 pr-3 text-[13px] text-[#0a4738] focus:bg-white focus:border-[#0d6b52] focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <p className="p-6 text-xs text-[#7c988e]">Loading department team…</p>
          ) : (
            <TeamTable employees={employees.slice((current - 1) * 10, current * 10)} />
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#edf5f1] text-xs text-[#516d63]">
              <span>
                Page {current} of {totalPages} ({employees.length} members)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={current <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded border border-[#dbebe3] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={current >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded border border-[#dbebe3] disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </PageItem>
    </PageContainer>
  );
}
