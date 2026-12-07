import { useState, useRef, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { PageContainer } from '../../components/common/PageTransition';
import {
  ArrowLeft,
  Users,
  Building2,
  Key,
  Upload,
  Eye,
  EyeOff,
  Info,
  UserPlus,
  Check,
} from 'lucide-react';
import Card from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import useAdminStore from '../../store';

const FALLBACK_GRADE_SALARIES = {
  'Grade I': 7500,
  'Grade II': 11200,
  'Grade III': 16500,
  'Grade IV': 24000,
  'Grade V': 32000,
};

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export const AddEmployee = ({ onNavigate, employeeId = null }) => {
  const employees = useAdminStore((state) => state.employees || []);
  const departments = useAdminStore((state) => state.departments || []);
  const grades = useAdminStore((state) => state.grades || []);
  const hydrateFromBackend = useAdminStore((state) => state.hydrateFromBackend);
  const addEmployee = useAdminStore((state) => state.addEmployee);
  const updateEmployee = useAdminStore((state) => state.updateEmployee);

  const existingEmployee = employeeId
    ? employees.find((e) => String(e.id) === String(employeeId))
    : null;

  const gradeOptions = useMemo(() => {
    const base = grades.length
      ? grades.map((g) => ({ id: g.id, name: g.name, salary: Number(g.salary || 0) }))
      : Object.entries(FALLBACK_GRADE_SALARIES).map(([name, salary]) => ({ id: name, name, salary }));
    if (existingEmployee?.grade && !base.some((g) => g.name === existingEmployee.grade)) {
      base.push({
        id: existingEmployee.gradeId || existingEmployee.grade,
        name: existingEmployee.grade,
        salary: Number(existingEmployee.basicSalary || existingEmployee.salary || 11200),
      });
    }
    return base;
  }, [grades, existingEmployee]);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    gender: 'Male',
    birthDate: '',
    qualification: '',
    department: departments[0]?.name || '',
    grade: gradeOptions[0]?.name || 'Grade II',
    employmentType: 'Permanent',
    hiredDate: new Date().toISOString().slice(0, 10),
    email: '',
    portalRole: 'Employee',
    temporaryPassword: '',
    status: 'Active',
  });

  const [educationDoc, setEducationDoc] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const docInputRef = useRef(null);
  const initializedIdRef = useRef(null);

  useEffect(() => {
    if (departments.length === 0 || grades.length === 0) {
      hydrateFromBackend?.();
    }
  }, [departments.length, grades.length, hydrateFromBackend]);

  useEffect(() => {
    if (existingEmployee && initializedIdRef.current !== existingEmployee.id) {
      initializedIdRef.current = existingEmployee.id;
      const resolvedPortalRole =
        existingEmployee.portalRole ||
        (existingEmployee.role === 'DEPARTMENT_HEAD'
          ? 'Head of Department'
          : existingEmployee.role === 'HR_MANAGER'
            ? 'HR Manager'
            : 'Employee');
      setFormData({
        id: existingEmployee.id || '',
        name: existingEmployee.name || `${existingEmployee.firstName || ''} ${existingEmployee.lastName || ''}`.trim(),
        gender: existingEmployee.gender || 'Male',
        birthDate: existingEmployee.birthDate || '',
        qualification: existingEmployee.qualification || existingEmployee.designation || '',
        department: existingEmployee.department || departments[0]?.name || '',
        grade: existingEmployee.grade || gradeOptions[0]?.name || 'Grade II',
        employmentType: existingEmployee.employmentType || 'Permanent',
        hiredDate: existingEmployee.hiredDate || existingEmployee.joinDate || new Date().toISOString().slice(0, 10),
        email: existingEmployee.email || '',
        portalRole: resolvedPortalRole,
        temporaryPassword: '',
        status: existingEmployee.status || 'Active',
      });
    }
  }, [existingEmployee, departments, gradeOptions]);

  const resolvedDepartment =
    formData.department && departments.some((d) => d.name === formData.department)
      ? formData.department
      : departments[0]?.name || formData.department || '';

  const resolvedGrade =
    formData.grade && gradeOptions.some((g) => g.name === formData.grade)
      ? formData.grade
      : (gradeOptions.find((g) => g.name === 'Grade II')?.name || gradeOptions[0]?.name || formData.grade);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDocChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setEducationDoc(file);
    }
  };

  const selectedGradeObj = gradeOptions.find((g) => g.name === resolvedGrade);
  const currentSalary =
    selectedGradeObj?.salary ?? FALLBACK_GRADE_SALARIES[resolvedGrade] ?? 11200;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    if (trimmedName.length < 2) {
      toast.error('Employee full name must be at least 2 characters.');
      return;
    }
    if (!trimmedEmail) {
      toast.error('Official email address is required.');
      return;
    }
    if (!resolvedDepartment) {
      toast.error('Please select an assigned department.');
      return;
    }
    if (!existingEmployee && !formData.temporaryPassword) {
      toast.error('Temporary initial password is required.');
      return;
    }
    if (formData.temporaryPassword && !PASSWORD_REGEX.test(formData.temporaryPassword)) {
      toast.error('Temporary password must be at least 8 characters and include a letter and a number.');
      return;
    }

    const selectedDeptObj = departments.find((d) => d.name === resolvedDepartment);
    const finalRecord = {
      ...formData,
      department: resolvedDepartment,
      grade: resolvedGrade,
      id: formData.id.trim(),
      serialNumber: formData.id.trim(),
      name: trimmedName,
      email: trimmedEmail,
      departmentId: selectedDeptObj?.dbId || selectedDeptObj?.id || undefined,
      gradeId:
        selectedGradeObj && typeof selectedGradeObj.id === 'number'
          ? selectedGradeObj.id
          : undefined,
      basicSalary: currentSalary,
      salary: currentSalary,
      hiredDate: formData.hiredDate,
      joinDate: formData.hiredDate,
    };

    setSubmitting(true);
    try {
      if (existingEmployee) {
        const saved = await updateEmployee(existingEmployee.id, finalRecord);
        toast.success(`Updated employee "${saved?.name || trimmedName}"`);
      } else {
        const saved = await addEmployee(finalRecord);
        toast.success(`Registered new employee "${saved?.name || trimmedName}"`);
      }

      setSavedSuccess(true);
      setTimeout(() => {
        if (onNavigate) {
          onNavigate('/employees');
        } else {
          window.history.pushState(null, '', '/employees');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
      }, 600);
    } catch (err) {
      toast.error(err?.message || 'Unable to save employee to the database.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (onNavigate) {
      onNavigate('/employees');
    } else {
      window.history.pushState(null, '', '/employees');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <PageContainer className="max-w-[1100px] mx-auto space-y-6 pb-12">
      {/* Top Heading */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={handleBack}
          className="w-10 h-10 inline-flex items-center justify-center rounded-[9px] border border-[#d6e4e8] bg-white text-[#466b82] hover:border-[#a0cec1] hover:text-[#087f6d] transition-all cursor-pointer shadow-2xs shrink-0"
          title="Back to directory"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#092a32] tracking-tight">
            {existingEmployee ? 'Edit Employee' : 'Add New Department Employee'}
          </h1>
          <p className="text-xs text-[#628097] mt-0.5">
            {existingEmployee
              ? 'Review and update this employee’s information.'
              : 'Create an official staff record with identity, placement, and portal details.'}
          </p>
        </div>
      </div>

      {/* Main Form */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* STEP 01: Employee Identity & Demographics */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="w-full flex items-center gap-3 pb-3.5 mb-5 border-b border-[#e4eee9]">
              <span className="w-9 h-9 rounded-[8px] bg-[#e9f7f1] text-[#087f6d] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <small className="block text-[8px] font-bold tracking-wider text-[#71928a] uppercase">
                  STEP 01
                </small>
                <span className="text-sm font-bold text-[#154d44]">
                  Employee Identity & Demographics
                </span>
              </div>
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Employee ID No <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.id}
                  onChange={(e) => handleChange('id', e.target.value)}
                  placeholder="e.g. HD-IT-002"
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Full name (first, father, grandfather) <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g. Yohannes Solomon Haile"
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Gender <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Date of birth <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleChange('birthDate', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Highest qualification / specialization <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.qualification}
                  onChange={(e) => handleChange('qualification', e.target.value)}
                  placeholder="e.g. MSc in Computer Science"
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>
            </div>
          </fieldset>

          {/* STEP 02: Department Placement, Grade & Education */}
          <fieldset className="border-0 p-0 m-0">
            <legend className="w-full flex items-center gap-3 pb-3.5 mb-5 border-b border-[#e4eee9]">
              <span className="w-9 h-9 rounded-[8px] bg-[#e9f7f1] text-[#087f6d] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <small className="block text-[8px] font-bold tracking-wider text-[#71928a] uppercase">
                  STEP 02
                </small>
                <span className="text-sm font-bold text-[#154d44]">
                  Department Placement, Grade & Education
                </span>
              </div>
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Assigned department <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={resolvedDepartment}
                  onChange={(e) => handleChange('department', e.target.value)}
                  required
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {departments.length === 0 && (
                    <option value="">Loading departments…</option>
                  )}
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Civil job grade <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={resolvedGrade}
                  onChange={(e) => handleChange('grade', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  {gradeOptions.map((g) => (
                    <option key={g.name} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Monthly base salary (ETB)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={`ETB ${currentSalary.toLocaleString('en-US')}`}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-[#f8fafc] text-[#092a32] font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Employment type <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.employmentType}
                  onChange={(e) => handleChange('employmentType', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="Permanent">Permanent</option>
                  <option value="Contract">Contract</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Hired date <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.hiredDate}
                  onChange={(e) => handleChange('hiredDate', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Roster status <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="Active">Active</option>
                  <option value="Transferred">Transferred</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Retired">Retired</option>
                  <option value="Terminated">Terminated</option>
                </select>
              </div>

              {/* Education Document Dropzone matching Image 2 */}
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Education document
                </label>
                <div
                  onClick={() => docInputRef.current?.click()}
                  className="border-2 border-dashed border-[#d6e4e8] hover:border-[#087f6d] rounded-xl p-8 text-center cursor-pointer bg-[#fafcfb] hover:bg-[#f7fcfa] transition-all"
                >
                  <Upload className="w-6 h-6 text-[#087f6d] mx-auto mb-2" />
                  <p className="text-xs font-semibold text-[#092a32]">
                    {educationDoc ? educationDoc.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-[10px] text-[#628097] mt-1">
                    PDF, DOC, DOCX, JPG, PNG - Up to 10 MB
                  </p>
                  <input
                    type="file"
                    ref={docInputRef}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={handleDocChange}
                  />
                </div>
              </div>
            </div>
          </fieldset>

          {/* STEP 03: Portal Login Account & Role Assignment matching Image 2 */}
          <div className="rounded-[10px] bg-[#f2faf6] border border-[#dbeee3] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-8 h-8 rounded-[8px] bg-[#e9f7f1] text-[#087f6d] flex items-center justify-center shrink-0">
                <Key className="w-4 h-4" />
              </span>
              <div>
                <small className="block text-[8px] font-bold tracking-wider text-[#71928a] uppercase">
                  STEP 03
                </small>
                <h3 className="text-sm font-bold text-[#154d44]">
                  Portal Login Account & Role Assignment
                </h3>
              </div>
            </div>
            <p className="text-xs text-[#628097] mb-4">
              Configure the requested portal role and temporary initial password.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Official email / Portal login ID <span className="text-[#b65265]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="e.g. yohannes@hadiya.gov.et"
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Portal role <span className="text-[#b65265]">*</span>
                </label>
                <select
                  value={formData.portalRole}
                  onChange={(e) => handleChange('portalRole', e.target.value)}
                  className="w-full h-[38px] px-3 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                >
                  <option value="Employee">Employee</option>
                  <option value="Head of Department">Head of Department</option>
                  <option value="HR Manager">HR Manager</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#48655f] mb-1.5">
                  Temporary initial password {!existingEmployee && <span className="text-[#b65265]">*</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required={!existingEmployee}
                    value={formData.temporaryPassword}
                    onChange={(e) => handleChange('temporaryPassword', e.target.value)}
                    placeholder="e.g. Pass1234 (min 8 chars)"
                    className="w-full h-[38px] pl-3 pr-10 text-xs rounded-lg border border-[#d6e4e8] bg-white text-[#092a32] focus:outline-none focus:border-[#087f6d]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#79958b] hover:text-[#087f6d] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-[#628097] mt-1">
                  Must be at least 8 characters with both a letter and a number.
                </p>
              </div>
            </div>
          </div>

          {/* Registration Footer Bar matching Image 2 */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-[#edf3f6]">
            <p className="flex items-center gap-2 text-xs text-[#628097]">
              <Info className="w-4 h-4 text-[#7b98a7] shrink-0" />
              <span>Review the employee details before saving.</span>
            </p>

            <div className="flex items-center gap-3 self-end sm:self-auto">
              <Button
                variant="secondary"
                size="default"
                type="button"
                onClick={handleBack}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="default"
                type="submit"
                disabled={submitting || savedSuccess}
                className="flex items-center gap-2"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Saving…'
                        : existingEmployee
                          ? 'Save Changes'
                          : 'Register Employee'}
                    </span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </PageContainer>
  );
};

export default AddEmployee;
