import React, { useEffect, useState } from 'react';
import { Users, Search } from 'lucide-react';
import { loadHeadDepartmentTeamLeaders } from '../../services/headDepartment/headDepartmentService.js';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function TeamLeadersList() {
  const [teamLeaders, setTeamLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await loadHeadDepartmentTeamLeaders();
        if (active) setTeamLeaders(res?.teamLeaders || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = teamLeaders.filter((t) =>
    [t.fullName, t.id, t.department, t.email].some((v) => String(v || '').toLowerCase().includes(q))
  );

  return (
    <PageContainer className="space-y-5 max-w-[1240px]">
      <PageItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-[#0a4738] tracking-tight">Team Leaders</h1>
              <p className="text-xs text-[#516d63] mt-0.5">
                All department Team Leaders whose leave permissions you manage.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#7c988e] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team leader or department..."
              className="w-full h-10 pl-9 pr-3 text-xs rounded-lg border border-[#dbeae5] bg-white text-[#0a4738] focus:outline-none focus:border-[#0d6b52]"
            />
          </div>
        </div>
      </PageItem>

      <PageItem>
        <div className="rounded-xl border border-[#dbeae5] bg-white shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#516d63]">Loading team leaders…</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#516d63]">No Team Leaders found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e8f2ee] bg-[#f7fbf9] text-[#516d63] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4 font-semibold">Team Leader</th>
                    <th className="py-3 px-4 font-semibold">Email</th>
                    <th className="py-3 px-4 font-semibold">Department</th>
                    <th className="py-3 px-4 font-semibold">Grade</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef5f2]">
                  {filtered.map((leader) => (
                    <tr key={leader.id} className="hover:bg-[#fafdfc]">
                      <td className="py-3.5 px-4">
                        <strong className="block text-[#0a4738] font-semibold">{leader.fullName}</strong>
                        <small className="text-[11px] text-[#7c988e]">{leader.id}</small>
                      </td>
                      <td className="py-3.5 px-4 text-[#516d63]">{leader.email || '—'}</td>
                      <td className="py-3.5 px-4 text-[#0a4738] font-medium">{leader.department || '—'}</td>
                      <td className="py-3.5 px-4 text-[#516d63]">{leader.grade || '—'}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e6f7f1] text-[#0d6b52]">
                          {leader.employmentStatus || 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </PageItem>
    </PageContainer>
  );
}
