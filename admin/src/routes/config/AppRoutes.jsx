import React from 'react';
import Dashboard from '../../pages/Dashboard/Dashboard';
import EmployeeDirectory from '../../pages/Employees/EmployeeDirectory';
import AddEmployee from '../../pages/Employees/AddEmployee';
import DepartmentList from '../../pages/Departments/DepartmentList';
import DepartmentStructure from '../../pages/Departments/DepartmentStructure';
import GradeList from '../../pages/Grades/GradeList';
import AttendanceOverview from '../../pages/Attendance/AttendanceOverview';
import CheckInLogs from '../../pages/Attendance/CheckInLogs';
import LateArrivals from '../../pages/Attendance/LateArrivals';
import AttendanceSettings from '../../pages/Attendance/AttendanceSettings';
import LeaveOverview from '../../pages/Leave/LeaveOverview';
import LeaveRequests from '../../pages/Leave/LeaveRequests';
import LeaveSettings from '../../pages/Leave/LeaveSettings';
import PayrollOverview from '../../pages/Payroll/PayrollOverview';
import PayrollReports from '../../pages/Payroll/PayrollReports';
import Deductions from '../../pages/Payroll/Deductions';
import RecruitmentDashboard from '../../pages/Recruitment/RecruitmentDashboard';
import PostNewJob from '../../pages/Recruitment/PostNewJob';
import ViewApplicants from '../../pages/Recruitment/ViewApplicants';
import RewardsAndRecognitions from '../../pages/Rewards/RewardsAndRecognitions';
import DisciplineAndPenalties from '../../pages/Discipline/DisciplineAndPenalties';
import CareerTracking from '../../pages/Career/CareerTracking';
import Announcements from '../../pages/Announcements/Announcements';
import Reports from '../../pages/Reports/Reports';
import Documents from '../../pages/Documents/Documents';
import Services from '../../pages/Services/Services';
import Notifications from '../../pages/Notifications/Notifications';
import MainSettings from '../../pages/Settings/MainSettings';
import AdminAccount from '../../pages/Account/AdminAccount';
import Login from '../../pages/Auth/Login';

export const AppRoutes = ({ currentPath = '/', onNavigate }) => {
  // Normalize path removing any legacy leading hash
  const raw = (currentPath || '/').replace(/^#/, '');
  const clean = raw.startsWith('/') ? raw : '/' + raw;
  const [basePath, searchStr] = clean.split('?');
  const queryParams = new URLSearchParams(searchStr || '');

  // Auth / Login
  if (basePath === '/login') {
    return <Login onNavigate={onNavigate} />;
  }

  // Dashboard
  if (basePath === '/' || basePath === '/dashboard' || basePath === '') {
    return <Dashboard onNavigate={onNavigate} />;
  }

  // Employees
  if (basePath === '/employees/new' || (basePath.startsWith('/employees') && queryParams.get('action') === 'add')) {
    const editId = queryParams.get('id');
    return <AddEmployee onNavigate={onNavigate} employeeId={editId} />;
  }
  if (basePath.startsWith('/employees')) {
    return <EmployeeDirectory onNavigate={onNavigate} initialSearch={queryParams.get('search') || ''}
      initialDepartment={queryParams.get('department') || ''} initialEmployeeId={queryParams.get('employee')} />;
  }

  // Departments
  if (basePath === '/departments/structure') {
    return <DepartmentStructure onNavigate={onNavigate} />;
  }
  if (basePath.startsWith('/departments')) {
    return <DepartmentList onNavigate={onNavigate} />;
  }

  // Grades & Scales
  if (basePath.startsWith('/grades')) {
    return <GradeList onNavigate={onNavigate} />;
  }

  // Attendance
  if (basePath === '/attendance/logs') {
    return <CheckInLogs initialDate={queryParams.get('date') || ''} />;
  }
  if (basePath === '/attendance/late') {
    return <LateArrivals onNavigate={onNavigate} />;
  }
  if (basePath === '/attendance/settings') {
    return <AttendanceSettings onNavigate={onNavigate} />;
  }
  if (basePath.startsWith('/attendance')) {
    return <AttendanceOverview onNavigate={onNavigate} />;
  }

  // Leave Approvals
  if (basePath === '/leave/requests') {
    return <LeaveRequests onNavigate={onNavigate} />;
  }
  if (basePath === '/leave/settings') {
    return <LeaveSettings onNavigate={onNavigate} />;
  }
  if (basePath.startsWith('/leave')) {
    return <LeaveOverview onNavigate={onNavigate} />;
  }

  // Payroll
  if (basePath === '/payroll/reports') {
    return <PayrollReports onNavigate={onNavigate} />;
  }
  if (basePath === '/payroll/deductions') {
    return <Deductions initialMonth={queryParams.get('month')} />;
  }
  if (basePath.startsWith('/payroll')) {
    return <PayrollOverview onNavigate={onNavigate} />;
  }

  // Recruitment
  if (basePath === '/recruitment/new' || (basePath === '/recruitment' && queryParams.get('action') === 'new_job')) {
    return <PostNewJob onNavigate={onNavigate} />;
  }
  if (basePath === '/recruitment/applicants') {
    return <ViewApplicants onNavigate={onNavigate} initialJobId={queryParams.get('jobId') || ''} />;
  }
  if (basePath.startsWith('/recruitment')) {
    return <RecruitmentDashboard onNavigate={onNavigate} />;
  }

  // Rewards
  if (basePath.startsWith('/rewards')) {
    return <RewardsAndRecognitions onNavigate={onNavigate} />;
  }

  // Discipline
  if (basePath.startsWith('/discipline')) {
    return <DisciplineAndPenalties onNavigate={onNavigate} />;
  }

  // Career Tracking
  if (basePath.startsWith('/career')) {
    return <CareerTracking onNavigate={onNavigate} />;
  }

  // Announcements
  if (basePath.startsWith('/announcements')) {
    return <Announcements onNavigate={onNavigate} />;
  }

  // Reports
  if (basePath.startsWith('/reports')) {
    return <Reports onNavigate={onNavigate} />;
  }

  // Documents
  if (basePath.startsWith('/documents')) {
    return <Documents onNavigate={onNavigate} />;
  }

  // Services
  if (basePath.startsWith('/services')) {
    return <Services onNavigate={onNavigate} />;
  }

  // Notifications
  if (basePath.startsWith('/notifications')) {
    return <Notifications onNavigate={onNavigate} />;
  }

  // Account / Profile
  if (basePath.startsWith('/profile') || basePath.startsWith('/account')) {
    return <AdminAccount onNavigate={onNavigate} />;
  }

  // Settings
  if (basePath.startsWith('/settings')) {
    return <MainSettings onNavigate={onNavigate} />;
  }

  // Fallback to Dashboard
  return <Dashboard onNavigate={onNavigate} />;
};

export default AppRoutes;
