import React from 'react';
import { Calendar, Plus, ArrowRight } from 'lucide-react';
import WorkforceStats from '../../components/dashboard/WorkforceStats';
import AttendanceSummaryChart from '../../components/dashboard/AttendanceSummaryChart';
import DepartmentDistributionChart from '../../components/dashboard/DepartmentDistributionChart';
import QuickActions from '../../components/dashboard/QuickActions';
import EmployeeTable from '../../components/employees/EmployeeTable';
import Card from '../../components/common/Card';
import Button, { TextButton } from '../../components/common/Button';
import useAdminStore from '../../store';
import { PageContainer, PageItem } from '../../components/common/PageTransition';

export const Dashboard = ({ onNavigate }) => {
  const employees = useAdminStore((state) => state.employees) || [];

  return (
    <PageContainer className="space-y-5">
      {/* Top Intro Section with exact original text */}
      <PageItem>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2.5 mb-2 text-[#7c988e] text-[10px]">
            <span className="font-bold tracking-[1.4px] text-[#0d6b52] uppercase">
              HR COMMAND CENTER
            </span>
            <span className="w-px h-2.5 bg-[#dbebe3]" />
            <span>HR Manager Portal</span>
          </div>

          <h1 className="text-[25px] sm:text-[28px] font-bold text-[#0a4738] tracking-tight leading-tight">
            Hadiya Science And Technology HR Management
          </h1>

          <p className="text-[12px] leading-relaxed text-[#516d63] mt-2 max-w-2xl">
            Manage personnel, review leave approvals, process payroll, and publish institutional announcements.
          </p>
        </div>

        <div className="flex flex-col items-end gap-3.5 shrink-0 self-start sm:self-auto">
          <div className="flex items-start gap-2 text-[#516d63] text-[11px]">
            <Calendar className="w-4 h-4 text-[#0d6b52] mt-0.5" />
            <div className="text-right">
              <span className="font-semibold text-[#0a4738]">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <small className="block text-[#7c988e] text-[9.5px]">As of</small>
            </div>
          </div>

          <Button
            onClick={() => onNavigate?.('/employees/new')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Employee</span>
          </Button>
        </div>
      </div>

      </PageItem>

      {/* 4 Stat Cards */}
      <PageItem><WorkforceStats /></PageItem>

      {/* 3 Middle Cards: Attendance (45%), Distribution (32%), Quick Operations (23%) */}
      <PageItem>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-5">
          <AttendanceSummaryChart onViewLog={() => onNavigate?.('/attendance')} />
        </div>
        <div className="lg:col-span-4">
          <DepartmentDistributionChart onNavigate={onNavigate} />
        </div>
        <div className="lg:col-span-3">
          <QuickActions onNavigate={onNavigate} />
        </div>
      </div>
      </PageItem>

      {/* Personnel Roster Card at Bottom */}
      <PageItem hover>
      <Card className="p-[20px_22px]">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold text-[#0a4738]">Personnel Roster</h2>
              <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-md text-[10px] font-semibold text-[#0d6b52] bg-[#e6f7f1]">
                {employees.length}
              </span>
            </div>
            <p className="text-[11.5px] text-[#7c988e] mt-0.5">
              Recently registered employees in Hadiya Science IT Department
            </p>
          </div>

          <TextButton
            onClick={() => onNavigate?.('/employees')}
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </TextButton>
        </div>

        <EmployeeTable
          employees={employees.slice(0, 5)}
          onSelect={() => onNavigate?.('/employees')}
        />
      </Card>

      </PageItem>

      {/* Footer with exact original text */}
      <PageItem>
      <footer className="flex justify-between items-center gap-4 text-[#7c988e] py-3 text-[10px]">
        <span>&copy; 2026 Hadiya Science &middot; IT Department</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0d6b52]" />
          <span>HR Management</span>
        </span>
      </footer>
      </PageItem>
    </PageContainer>
  );
};

export default Dashboard;
