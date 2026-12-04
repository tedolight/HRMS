import useAdminStore from '../../store';

export const useLeave = () => {
  const leaveRequests = useAdminStore((state) => state.leaveRequests);
  const addLeaveRequest = useAdminStore((state) => state.addLeaveRequest);
  const updateLeaveStatus = useAdminStore((state) => state.updateLeaveStatus);

  return {
    leaveRequests,
    addLeaveRequest,
    updateLeaveStatus,
  };
};

export default useLeave;
