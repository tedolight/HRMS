import { DailyAttendanceTable } from './DailyAttendanceTable';

export const CheckInLogTable = ({ logs = [] }) => {
  return <DailyAttendanceTable records={logs} />;
};

export default CheckInLogTable;
