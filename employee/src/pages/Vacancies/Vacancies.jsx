import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Search,
  Building2,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Send,
  X,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api/api.js';
import useEmployeeStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function Vacancies() {
  const { user } = useEmployeeStore();
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [appliedIds, setAppliedIds] = useState(() => new Set());
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    nationalId: '',
    email: '',
    phone: '',
    coverLetter: '',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/client/vacancies')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setVacancies(list);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load open vacancies.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const departments = useMemo(() => {
    return Array.from(new Set(vacancies.map((v) => v.department).filter(Boolean))).sort();
  }, [vacancies]);

  const filteredVacancies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vacancies.filter((v) => {
      const matchesStatus = !v.status || String(v.status).toUpperCase() === 'OPEN';
      const matchesDept = !departmentFilter || v.department === departmentFilter;
      const matchesSearch =
        !q ||
        v.title?.toLowerCase().includes(q) ||
        v.department?.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q) ||
        v.level?.toLowerCase().includes(q);
      return matchesStatus && matchesDept && matchesSearch;
    });
  }, [vacancies, search, departmentFilter]);

  const openApplyModal = (job) => {
    const numericFallback = String(user?.id || '').replace(/\D/g, '');
    setFormData({
      fullName: user?.fullName || user?.name || '',
      nationalId: numericFallback.length >= 4 ? numericFallback : '',
      email: user?.email?.includes('@') ? user.email : '',
      phone: user?.phone || '+251900000000',
      coverLetter: '',
    });
    setSelectedJob(job);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;

    if (!/^\d{4,20}$/.test(formData.nationalId.trim())) {
      toast.error('National ID must be 4 to 20 digits (numbers only).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/client/applications', {
        jobId: selectedJob.id,
        fullName: formData.fullName.trim(),
        nationalId: formData.nationalId.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        coverLetter: formData.coverLetter.trim(),
      });
      const refNum = res.data?.data?.referenceNumber || res.data?.data?.id || 'Submitted';
      setAppliedIds((prev) => new Set([...prev, selectedJob.id]));
      toast.success(`Application submitted for ${selectedJob.title} (Ref: ${refNum})`);
      setSelectedJob(null);
    } catch (err) {
      const details = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || err.message;
      toast.error(details || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="space-y-6 max-w-5xl mx-auto">
      {/* Header Card */}
      <PageItem>
        <div className="bg-white border border-[#dbebe3] rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0a4738]">Open Vacancies</h1>
              <p className="text-xs text-[#516d63] mt-0.5">
                Browse active institutional openings and apply directly with your employee profile.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f1] px-3 py-1.5 text-xs font-semibold text-[#0d6b52] border border-[#c1e8df] self-start sm:self-auto">
            <span>{filteredVacancies.length} Open Position{filteredVacancies.length === 1 ? '' : 's'}</span>
          </span>
        </div>
      </PageItem>

      {/* Filters */}
      <PageItem>
        <div className="bg-white border border-[#dbebe3] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7c988e] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search job title, department, or level..."
              className="w-full h-10 pl-10 pr-4 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-xl text-[#0a4738] placeholder:text-[#7c988e] focus:outline-none focus:border-[#0d6b52] focus:bg-white transition-colors"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="h-10 px-3.5 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-xl text-[#0a4738] focus:outline-none focus:border-[#0d6b52] focus:bg-white sm:w-64"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </PageItem>

      {/* Content */}
      <PageItem>
        {loading ? (
          <div className="bg-white border border-[#dbebe3] rounded-2xl p-10 text-center text-xs text-[#516d63]">
            Loading open vacancies…
          </div>
        ) : error ? (
          <div className="bg-[#fff0f3] border border-[#f0d3dc] rounded-2xl p-5 text-xs text-[#b42344]">
            {error}
          </div>
        ) : filteredVacancies.length === 0 ? (
          <div className="bg-white border border-[#dbebe3] rounded-2xl p-10 text-center">
            <Briefcase className="w-8 h-8 text-[#7c988e] mx-auto mb-2" />
            <p className="text-sm font-bold text-[#0a4738]">No matching open vacancies</p>
            <p className="text-xs text-[#516d63] mt-1">
              Check back later or clear your search filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredVacancies.map((job) => {
              const isApplied = appliedIds.has(job.id);
              return (
                <article
                  key={job.id}
                  className="bg-white border border-[#dbebe3] rounded-2xl p-5 shadow-sm hover:border-[#b9ddd1] transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center rounded-md bg-[#e6f7f1] px-2 py-0.5 text-[10px] font-bold text-[#0d6b52] mb-2">
                          {job.type || 'Full Time'}
                        </span>
                        <h2 className="text-sm font-bold text-[#0a4738] leading-snug">
                          {job.title}
                        </h2>
                      </div>
                      <span className="text-[11px] font-semibold text-[#516d63] shrink-0">
                        {job.id}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-[11px] text-[#516d63]">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#0d6b52]" />
                        {job.department}
                      </span>
                      {job.positions && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#0d6b52]" />
                          {job.positions} position{Number(job.positions) === 1 ? '' : 's'}
                        </span>
                      )}
                      {job.deadline && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#0d6b52]" />
                          Deadline: {job.deadline}
                        </span>
                      )}
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#0d6b52]" />
                          {job.location}
                        </span>
                      )}
                    </div>

                    {job.description && (
                      <p className="mt-3 text-xs text-[#516d63] leading-relaxed line-clamp-3">
                        {job.description}
                      </p>
                    )}

                    {Array.isArray(job.requirements) && job.requirements.length > 0 && (
                      <ul className="mt-3 space-y-1 text-[11px] text-[#516d63] list-disc pl-4">
                        {job.requirements.slice(0, 3).map((req, idx) => (
                          <li key={idx}>{req}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#edf5f1] flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium text-[#7c988e]">
                      {job.level || 'Professional'}
                    </span>
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0d6b52]">
                        <CheckCircle2 className="w-4 h-4" />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openApplyModal(job)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Apply Now
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </PageItem>

      {/* Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#dbebe3] shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#edf5f1] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0a4738]">Apply for Vacancy</h3>
                <p className="text-[11px] text-[#516d63] mt-0.5">{selectedJob.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="p-1.5 rounded-lg text-[#516d63] hover:bg-[#edf5f1] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg text-[#0a4738]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    National ID (Digits)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 12345678"
                    value={formData.nationalId}
                    onChange={(e) => setFormData((p) => ({ ...p, nationalId: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg text-[#0a4738]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg text-[#0a4738]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@hadiya.gov.et"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg text-[#0a4738]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                  Motivation / Internal Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.coverLetter}
                  onChange={(e) => setFormData((p) => ({ ...p, coverLetter: e.target.value }))}
                  placeholder="Briefly explain your qualifications or interest..."
                  className="w-full p-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg text-[#0a4738]"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 rounded-lg border border-[#dbebe3] text-xs font-semibold text-[#516d63] hover:bg-[#f4faf7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Submitting…' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
