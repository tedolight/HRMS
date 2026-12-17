import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  createDepartmentEmployee,
  loadDepartmentEmployeeOptions,
} from '../../services/department/departmentService.js';
import { PageContainer, PageItem } from '../../components/common/PageTransition.jsx';

export default function AddTeamEmployee() {
  const navigate = useNavigate();
  const [options, setOptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    serialNumber: '',
    fullName: '',
    email: '',
    phone: '',
    gender: 'Male',
    qualification: '',
    gradeId: '',
    employmentType: 'Permanent',
    temporaryPassword: '',
  });

  useEffect(() => {
    loadDepartmentEmployeeOptions()
      .then((res) => {
        setOptions(res);
        if (res?.grades?.[0]?.id) {
          setFormData((p) => ({ ...p, gradeId: res.grades[0].id }));
        }
      })
      .catch((err) => toast.error(err.message || 'Unable to load form options'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createDepartmentEmployee(formData);
      toast.success(`${created.fullName} was added to ${options?.department?.name || 'your department'}.`);
      navigate('/team-leader/team');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add employee.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer className="space-y-5 max-w-3xl">
      <PageItem>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/team-leader/team')}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#dbebe3] bg-white text-[#516d63] hover:text-[#0d6b52] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-[#0a4738]">Add New Department Employee</h1>
            <p className="text-xs text-[#516d63]">
              Register a new team member in {options?.department?.name || 'your department'}.
            </p>
          </div>
        </div>
      </PageItem>

      <PageItem>
        <section className="rounded-xl border border-[#dbebe3] bg-white p-6">
          {loading ? (
            <p className="text-xs text-[#7c988e]">Loading employee form…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="e.g. Abebe Bikila"
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Employee ID / Serial
                  </label>
                  <input
                    value={formData.serialNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, serialNumber: e.target.value }))}
                    placeholder="Auto-generated if blank"
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Registered Email / Username *
                  </label>
                  <input
                    required
                    value={formData.email}
                    onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                    placeholder="e.g. abebe@hadiya.gov.et"
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Phone Number
                  </label>
                  <input
                    value={formData.phone}
                    onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+251 9..."
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Job Grade
                  </label>
                  <select
                    value={formData.gradeId}
                    onChange={(e) => setFormData((p) => ({ ...p, gradeId: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-white border border-[#dbebe3] rounded-lg"
                  >
                    {(options?.grades || []).map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.salary} ETB)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0a4738] mb-1">
                    Temporary Password
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={formData.temporaryPassword}
                    onChange={(e) => setFormData((p) => ({ ...p, temporaryPassword: e.target.value }))}
                    className="w-full h-10 px-3 text-xs bg-[#f7fbf9] border border-[#dbebe3] rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#edf5f1]">
                <button
                  type="button"
                  onClick={() => navigate('/team-leader/team')}
                  className="px-4 py-2 rounded-lg border border-[#dbebe3] text-xs font-semibold text-[#516d63] cursor-pointer"
                >
                  Back to My Team
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d6b52] hover:bg-[#0a5742] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                  <span>{saving ? 'Saving…' : 'Register Employee'}</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </PageItem>
    </PageContainer>
  );
}
