import useAdminStore from '../../store';

export const useAttendance = () => {
  const attendanceRecords = useAdminStore((state) => state.attendanceRecords);
  const recordAttendance = useAdminStore((state) => state.recordAttendance);
  const updateAttendance = useAdminStore((state) => state.updateAttendance);

  return {
    attendanceRecords,
    recordAttendance,
    updateAttendance,
  };
};

export default useAttendance;
