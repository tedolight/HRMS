import React from 'react';
import { Table, TableRow, TableCell } from '../common/Table';
import { ShieldCheck } from 'lucide-react';

export const RolePermissionsTable = () => {
  const roles = [
    { role: 'Super Admin', employees: 'Full Control', payroll: 'Full Control', recruitment: 'Full Control', settings: 'Full Control' },
    { role: 'HR Admin', employees: 'Full Control', payroll: 'View Only', recruitment: 'Full Control', settings: 'View Only' },
    { role: 'Payroll Officer', employees: 'View Only', payroll: 'Full Control', recruitment: 'No Access', settings: 'No Access' },
    { role: 'Team Leader', employees: 'Dept Only', payroll: 'No Access', recruitment: 'Interview Only', settings: 'No Access' },
    { role: 'Head Department', employees: 'Team Leader Leave', payroll: 'No Access', recruitment: 'No Access', settings: 'No Access' },
    { role: 'Auditor', employees: 'Audit View', payroll: 'Audit View', recruitment: 'Audit View', settings: 'Audit View' },
  ];

  const headers = ['System Role', 'Workforce', 'Payroll', 'Recruitment', 'Settings'];

  return (
    <div className="space-y-3 max-w-4xl">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-bold text-slate-900">Role-Based Access Control (RBAC) Matrix</h3>
      </div>
      <Table headers={headers}>
        {roles.map((r, i) => (
          <TableRow key={i}>
            <TableCell>
              <span className="font-bold text-xs sm:text-sm text-slate-900">{r.role}</span>
            </TableCell>
            <TableCell>
              <span className="text-xs font-semibold text-slate-700">{r.employees}</span>
            </TableCell>
            <TableCell>
              <span className="text-xs font-semibold text-slate-700">{r.payroll}</span>
            </TableCell>
            <TableCell>
              <span className="text-xs font-semibold text-slate-700">{r.recruitment}</span>
            </TableCell>
            <TableCell>
              <span className="text-xs font-semibold text-slate-700">{r.settings}</span>
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
};

export default RolePermissionsTable;
