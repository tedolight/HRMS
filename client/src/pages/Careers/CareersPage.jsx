import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  Send,
  X,
  FileCheck,
  Upload,
  FileText,
  Trash2,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import SearchBar from '@/components/common/SearchBar';
import { useAdminSync } from '@/hooks/useAdminSync';
import { BACKEND_URL } from '@/services/adminSync';
import { useLanguage } from '@/context/app/LanguageContext';
import { useAuthContext } from '@/context/auth/AuthContext';
import { usePublicNotifications } from '@/context/app/PublicNotificationsContext';
import { toast } from 'sonner';

export default function CareersPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthContext();
  const { refresh: refreshNotifications } = usePublicNotifications();
  const { jobs: adminJobs, submitApplication } = useAdminSync();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [trackId, setTrackId] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    nationalId: '',
    email: '',
    phone: '',
    education: "Bachelor's Degree",
    coverNote: '',
  });
  const [resumeFile, setResumeFile] = useState(null);

  const handleNationalIdChange = (event) => {
    const nationalId = event.target.value.replace(/[^0-9]/g, '');
    if (nationalId.length <= 16) {
      setFormData((previous) => ({ ...previous, nationalId }));
    }
  };

  const handleCvChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('CV file must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setResumeFile({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: typeof reader.result === 'string' ? reader.result : '',
      });
      toast.success(`Attached ${file.name}`);
    };
    reader.onerror = () => {
      toast.error('Could not read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const mergedJobs = useMemo(() => {
    return adminJobs.map((j) => ({
      id: j.id,
      title: j.title,
      department: j.department || 'Science & Technology',
      type: j.type || 'Full-time',
      level: j.level || 'Professional',
      positions: j.positions || 1,
      deadline: j.deadline || '2026-12-31',
      status: j.status || 'OPEN',
      description: j.description || 'Join Hadiya Zone Civil Service in advancing digital public infrastructure.',
      requirements: Array.isArray(j.requirements)
        ? j.requirements
        : typeof j.requirements === 'string'
        ? j.requirements.split('\n')
        : ['Demonstrated professional background in the relevant technical discipline.'],
    }));
  }, [adminJobs]);

  const departments = useMemo(() => {
    const depts = new Set(mergedJobs.map((j) => j.department));
    return ['All', ...Array.from(depts)];
  }, [mergedJobs]);

  const filteredJobs = useMemo(() => {
    return mergedJobs.filter((j) => {
      const matchDept = selectedDept === 'All' || j.department === selectedDept;
      const matchQuery =
        !query ||
        j.title.toLowerCase().includes(query.toLowerCase()) ||
        j.department.toLowerCase().includes(query.toLowerCase()) ||
        j.description.toLowerCase().includes(query.toLowerCase());
      return matchDept && matchQuery;
    });
  }, [mergedJobs, query, selectedDept]);

  const hasAppliedToJob = (jobId) => {
    if (!isAuthenticated || !user?.email) return false;
    const email = String(user.email).trim().toLowerCase();
    try {
      const appliedMap = JSON.parse(localStorage.getItem('portal_applied_jobs') || '{}');
      return Array.isArray(appliedMap[email]) && appliedMap[email].includes(String(jobId));
    } catch {
      return false;
    }
  };

  const openApplyModal = (job) => {
    if (!isAuthenticated) {
      toast.info('Please register or sign in before applying for a vacancy.');
      navigate('/login', { state: { from: '/careers' } });
      return;
    }
    if (hasAppliedToJob(job.id)) {
      toast.warning('You have already submitted an application for this vacancy.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || '',
      email: user.email,
      phone: prev.phone || user?.phone || '',
    }));
    setApplyJob(job);
    setSubmittedRef(null);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applyJob) return;
    if (!isAuthenticated) {
      toast.error('Please sign in or register before applying.');
      navigate('/login', { state: { from: '/careers' } });
      return;
    }
    if (hasAppliedToJob(applyJob.id)) {
      toast.warning('You have already submitted an application for this vacancy.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitApplication({
        jobId: applyJob.id,
        jobTitle: applyJob.title,
        ...formData,
        resume: resumeFile?.name || '',
        cvUrl: resumeFile?.dataUrl || '',
        resumeSize: resumeFile?.size || 0,
        resumeType: resumeFile?.type || '',
      });
      const ref = res.referenceCode;
      try {
        const email = String(user?.email || formData.email || '').trim().toLowerCase();
        if (email) {
          const appliedMap = JSON.parse(localStorage.getItem('portal_applied_jobs') || '{}');
          const list = Array.isArray(appliedMap[email]) ? appliedMap[email] : [];
          if (!list.includes(String(applyJob.id))) list.push(String(applyJob.id));
          appliedMap[email] = list;
          localStorage.setItem('portal_applied_jobs', JSON.stringify(appliedMap));
        }
      } catch {}
      setSubmittedRef(ref);
      refreshNotifications();
      toast.success(`Application submitted! Reference: ${ref}`);
      setFormData({
        fullName: '',
        nationalId: '',
        email: '',
        phone: '',
        education: "Bachelor's Degree",
        coverNote: '',
      });
      setResumeFile(null);
    } catch (err) {
      toast.error(err?.message || 'Could not submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (tracking) return;
    if (!trackId.trim()) {
      toast.error('Please enter an application reference code.');
      return;
    }
    const code = trackId.trim().toUpperCase();
    setTracking(true);
    setTrackResult(null);
    setTrackError('');
    try {
      const resp = await fetch(`${BACKEND_URL}/applications/track/${encodeURIComponent(code)}`);
      if (resp.status === 404) {
        setTrackError('No application found. Check your reference code or National ID and try again.');
        return;
      }
      if (!resp.ok) throw new Error('Application lookup failed');
      const { data } = await resp.json();
      if (!data) throw new Error('Application progress is missing');
      setTrackResult(data);
    } catch {
      setTrackError('Could not load application progress. Please try again.');
    } finally {
      setTracking(false);
    }
  };

  const headerStats = [
    { label: 'Open Positions', value: `${mergedJobs.length}`, subtext: 'Civil Service Listings', icon: Briefcase },
    { label: 'Evaluation Basis', value: '100% Merit', subtext: 'Public Transparency', icon: ShieldCheck },
    { label: 'Departments', value: `${departments.length - 1}`, subtext: 'Zonal Directorates', icon: Users },
    { label: 'Application Fee', value: 'Free', subtext: 'Open to all citizens', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-[#f4faf7] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageHeader
          icon={Briefcase}
          badge="Careers & Merit Recruitment"
          title="Civil Service Career Opportunities"
          description="Explore certified vacancies within Hadiya Zone Science & Technology Department. Open, transparent, and merit-based recruitment."
          breadcrumbs={[
            { label: t('navHome') || 'Home', href: '/' },
            { label: 'Careers', href: '/careers' },
          ]}
          stats={headerStats}
        />

        {/* Track Application Quick Card */}
        <div className="mb-8 p-6 bg-white border border-[#dbebe3] rounded-2xl shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#0a4738]">Track Existing Application Status</h2>
              <p className="text-xs text-[#516d63] mt-0.5">
                Enter your application reference code or National ID to check your progress.
              </p>
            </div>
            <form onSubmit={handleTrack} className="flex gap-2 w-full md:w-auto">
              <input
                type="text"
                placeholder="Enter reference ID..."
                aria-label="Application reference code or National ID"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="px-3.5 py-2 text-xs bg-[#f4faf7] border border-[#dbebe3] rounded-xl text-[#0a4738] focus:outline-none focus:border-[#0d6b52] w-full md:w-64"
              />
              <button
                type="submit"
                disabled={tracking}
                className="px-4 py-2 bg-[#0d6b52] hover:bg-[#074533] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-60"
              >
                {tracking ? 'Checking…' : 'Track'}
              </button>
            </form>
          </div>
          {trackError && <p role="alert" className="mt-4 text-xs text-[#9d3347]">{trackError}</p>}
          {trackResult && (
            <div className="mt-4 p-4 bg-[#e6f7f1] border border-[#b2e2d3] rounded-xl text-xs text-[#0a4738]">
              <div className="flex flex-wrap items-center justify-between gap-2 font-bold" aria-live="polite">
                <span className="[overflow-wrap:anywhere]">{trackResult.jobTitle} · {trackResult.referenceNumber}</span>
                <span className={`px-2.5 py-1 rounded-full text-white text-[11px] ${trackResult.stageKey === 'rejected' ? 'bg-[#9d3347]' : 'bg-[#0d6b52]'}`}>
                  {trackResult.status}
                </span>
              </div>
              <ol className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" aria-label="Application progress">
                {trackResult.stages?.map((stage) => (
                  <li
                    key={stage.key || stage.title}
                    aria-current={stage.current ? 'step' : undefined}
                    className={`flex items-center gap-1.5 rounded-lg border p-2 leading-snug ${stage.current
                      ? 'bg-white border-[#0d6b52] font-bold text-[#0a4738]'
                      : 'border-[#b2e2d3] text-[#36594d]'}`}
                  >
                    {stage.completed && !stage.current && <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />}
                    {stage.shortLabel || stage.title}
                    {stage.completed && !stage.current && <span className="sr-only"> (completed)</span>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Filter & Search Bar — single row matching ServicesPage */}
        <div className="bg-white rounded-2xl p-5 border border-[#dbebe3] shadow-sm mb-8">
          <div className="flex items-center gap-3">
            {/* Department Dropdown */}
            <div className="relative shrink-0">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#0d6b52] pointer-events-none" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="h-10 pl-8 pr-8 text-xs font-bold text-[#0a4738] bg-white border border-[#dbebe3] rounded-lg appearance-none cursor-pointer hover:border-[#0d6b52]/40 focus:outline-none focus:ring-2 focus:ring-[#0d6b52]/20 focus:border-[#0d6b52] transition-colors"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7c988e] pointer-events-none"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Search Bar */}
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search positions, keywords, departments..."
              className="flex-1"
            />
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white border border-[#dbebe3] hover:border-[#0d6b52] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e6f7f1] text-[#0d6b52] uppercase">
                    {job.type}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7c988e] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#0d6b52]" />
                    Closes: {job.deadline}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#0a4738] mb-1.5 leading-snug">{job.title}</h3>
                <p className="text-xs font-semibold text-[#516d63] mb-3 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#0d6b52]" /> {job.department}
                </p>
                <p className="text-xs text-[#516d63] line-clamp-3 leading-relaxed mb-4">{job.description}</p>
              </div>

              <div className="pt-4 border-t border-[#edf5f1] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="flex-1 py-2 text-xs font-semibold text-[#0d6b52] bg-[#f4faf7] hover:bg-[#e6f7f1] rounded-xl transition-colors cursor-pointer"
                >
                  View Details
                </button>
                <button
                  type="button"
                  disabled={hasAppliedToJob(job.id)}
                  onClick={() => openApplyModal(job)}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-colors text-center ${
                    hasAppliedToJob(job.id)
                      ? 'bg-[#e6f7f1] text-[#0d6b52] cursor-not-allowed'
                      : 'text-white bg-[#0d6b52] hover:bg-[#074533] cursor-pointer'
                  }`}
                >
                  {hasAppliedToJob(job.id)
                    ? 'Already Applied'
                    : isAuthenticated
                      ? 'Apply Now'
                      : 'Sign in to Apply'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute right-4 top-4 text-[#7c988e] hover:text-[#0a4738]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e6f7f1] text-[#0d6b52] uppercase">
                {selectedJob.department}
              </span>
              <h3 className="text-xl font-bold text-[#0a4738] mt-2">{selectedJob.title}</h3>
              <p className="text-xs text-[#7c988e] mt-1">Application Closes: {selectedJob.deadline}</p>
            </div>
            <div className="space-y-4 text-xs text-[#516d63]">
              <div>
                <h4 className="font-bold text-[#0a4738] mb-1">Role Description</h4>
                <p className="leading-relaxed">{selectedJob.description}</p>
              </div>
              <div>
                <h4 className="font-bold text-[#0a4738] mb-2">Requirements & Eligibility</h4>
                <ul className="space-y-1.5 list-disc list-inside">
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx} className="leading-relaxed">{req}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-[#edf5f1] flex justify-end gap-2">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#516d63] hover:bg-[#f4faf7]"
              >
                Close
              </button>
              <button
                type="button"
                disabled={hasAppliedToJob(selectedJob.id)}
                onClick={() => {
                  const target = selectedJob;
                  setSelectedJob(null);
                  openApplyModal(target);
                }}
                className={`px-5 py-2 rounded-xl text-xs font-bold ${
                  hasAppliedToJob(selectedJob.id)
                    ? 'bg-[#e6f7f1] text-[#0d6b52] cursor-not-allowed'
                    : 'text-white bg-[#0d6b52] hover:bg-[#074533] cursor-pointer'
                }`}
              >
                {hasAppliedToJob(selectedJob.id)
                  ? 'Already Applied'
                  : isAuthenticated
                    ? 'Apply for this Role'
                    : 'Sign in to Apply'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Modal */}
      {applyJob && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setApplyJob(null)}
              className="absolute right-4 top-4 text-[#7c988e] hover:text-[#0a4738]"
            >
              <X className="w-5 h-5" />
            </button>

            {submittedRef ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 rounded-full bg-[#e6f7f1] text-[#0d6b52] flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0a4738]">Application Submitted!</h3>
                <p className="text-xs text-[#516d63] mt-1 mb-4">
                  Your application for <span className="font-semibold text-[#0a4738]">{applyJob.title}</span> has been filed into the recruitment registry.
                </p>
                <div className="p-3 bg-[#f4faf7] rounded-xl border border-[#dbebe3] font-mono font-bold text-sm text-[#0d6b52] mb-6 inline-block">
                  Reference: {submittedRef}
                </div>
                <button
                  type="button"
                  onClick={() => setApplyJob(null)}
                  className="block w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#0d6b52] hover:bg-[#074533]"
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-[#0a4738]">Apply for Position</h3>
                  <p className="text-xs text-[#516d63]">{applyJob.title} · {applyJob.department}</p>
                </div>
                <form onSubmit={handleSubmitApplication} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-[#0a4738] mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Abebe Bekele"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                    />
                  </div>
                  <div>
                    <label htmlFor="application-national-id" className="block font-semibold text-[#0a4738] mb-1">
                      National ID / Fayda Number
                    </label>
                    <input
                      id="application-national-id"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{16}"
                      title="Enter exactly 16 digits."
                      required
                      placeholder="Enter 16 digits"
                      value={formData.nationalId}
                      onChange={handleNationalIdChange}
                      className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#0a4738] mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formData.email}
                        readOnly
                        className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#0a4738] mb-1">Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="+251 9..."
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0a4738] mb-1">Highest Qualification</label>
                    <select
                      value={formData.education}
                      onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                      className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                    >
                      <option>Diploma / TVET Level IV</option>
                      <option>Bachelor's Degree</option>
                      <option>Master's Degree</option>
                      <option>PhD / Doctorate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0a4738] mb-1">
                      CV / Resume &amp; Supporting Document
                    </label>
                    {resumeFile ? (
                      <div className="flex items-center justify-between gap-2 p-2.5 bg-[#e6f7f1] border border-[#b7e4d6] rounded-lg">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-[#0d6b52] shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0a4738] truncate">{resumeFile.name}</p>
                            <p className="text-[10px] text-[#516d63]">
                              {(resumeFile.size / 1024).toFixed(1)} KB · Attached
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setResumeFile(null)}
                          className="p-1.5 rounded-md text-[#b42344] hover:bg-[#ffe8ee] transition-colors shrink-0 cursor-pointer"
                          title="Remove file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-2.5 w-full px-3 py-3 bg-[#f4faf7] border border-dashed border-[#9fd4c3] hover:border-[#0d6b52] hover:bg-[#ecf8f3] rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4 text-[#0d6b52] shrink-0" />
                        <span className="text-[#0a4738] font-medium">
                          Upload CV / Document <span className="text-[#7c988e] font-normal">(PDF, DOC, DOCX · Max 5 MB)</span>
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={handleCvChange}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0a4738] mb-1">Cover Note / Remarks</label>
                    <textarea
                      rows={3}
                      placeholder="Briefly state your relevant experience and motivation..."
                      value={formData.coverNote}
                      onChange={(e) => setFormData({ ...formData, coverNote: e.target.value })}
                      className="w-full px-3 py-2 bg-[#f4faf7] border border-[#dbebe3] rounded-lg focus:outline-none focus:border-[#0d6b52]"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setApplyJob(null)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-[#516d63] hover:bg-[#f4faf7]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#0d6b52] hover:bg-[#074533] disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {submitting ? 'Submitting…' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
