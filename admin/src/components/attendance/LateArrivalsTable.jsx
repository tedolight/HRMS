import React from 'react';
import { Table, TableRow, TableCell } from '../common/Table';
import Badge from '../common/Badge';

export const LateArrivalsTable = ({ records = [] }) => {
  const lateList = records.filter((r) => r.status === 'late');
  const headers = ['Employee ID', 'Name', 'Department', 'Recorded Check-In', 'Designated Standard', 'Status'];

  return (
    <Table headers={headers} isEmpty={lateList.length === 0} emptyMessage="No late arrivals detected today.">
      {lateList.map((rec) => (
        <TableRow key={rec.id}>
          <TableCell>
            <span className="font-mono text-xs font-bold text-slate-500">{rec.employeeId}</span>
          </TableCell>
          <TableCell>
            <span className="font-bold text-xs sm:text-sm text-slate-900">{rec.name}</span>
          </TableCell>
          <TableCell>
            <span className="text-xs text-slate-600">{rec.department}</span>
          </TableCell>
          <TableCell>
            <span className="text-xs font-mono font-bold text-amber-600">{rec.checkIn}</span>
          </TableCell>
          <TableCell>
            <span className="text-xs font-mono text-slate-500">08:30 AM (15m grace)</span>
          </TableCell>
          <TableCell>
            <Badge variant="warning">Late Arrival</Badge>
          </TableCell>
        </TableRow>
      ))}
    </Table>
  );
};

export default LateArrivalsTable;
