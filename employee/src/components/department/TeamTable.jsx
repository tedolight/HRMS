import React from 'react';
import { Link } from 'react-router-dom';

export default function TeamTable({ employees = [] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Department employee table">
      <table className="w-full min-w-[680px] border-collapse text-left text-[12px]">
        <caption className="sr-only">Employees in your assigned department</caption>
        <thead>
          <tr className="bg-[#f6f9fb] text-[10px] uppercase tracking-wide text-[#7c988e]">
            <th scope="col" className="p-4">Employee</th>
            <th scope="col" className="p-4">Registered email</th>
            <th scope="col" className="p-4">Portal role</th>
            <th scope="col" className="p-4">Employment status</th>
            <th scope="col" className="p-4">Attendance</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id} className="border-t border-[#edf2f3] hover:bg-[#f9fcfb]">
              <td className="p-4">
                <strong className="block font-semibold text-[#0a4738]">{employee.fullName}</strong>
                <small className="mt-0.5 block text-[11px] text-[#7c988e]">{employee.serialNumber}</small>
              </td>
              <td className="p-4 text-[#516d63]">{employee.email || 'Not provided'}</td>
              <td className="p-4 text-[#516d63]">
                {employee.role === 'DEPARTMENT_HEAD'
                  ? 'Head of Department'
                  : employee.role === 'HR_MANAGER'
                    ? 'HR Manager'
                    : 'Employee'}
              </td>
              <td className="p-4 capitalize text-[#516d63]">
                {String(employee.employmentStatus || 'Active').toLowerCase().replaceAll('_', ' ')}
              </td>
              <td className="p-4">
                <Link
                  to="/head/team-attendance"
                  className="font-semibold text-[#0d6b52] hover:underline"
                >
                  View attendance
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!employees.length && (
        <p className="p-6 text-[13px] text-[#7c988e]">No team members match your search.</p>
      )}
    </div>
  );
}
