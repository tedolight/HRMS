import useAdminStore from '../../store';

export const usePayroll = () => {
  const payrollRecords = useAdminStore((state) => state.payrollRecords);
  const deductions = useAdminStore((state) => state.deductions);
  const addDeduction = useAdminStore((state) => state.addDeduction);
  const deleteDeduction = useAdminStore((state) => state.deleteDeduction);
  const processPayrollItem = useAdminStore((state) => state.processPayrollItem);

  return {
    payrollRecords,
    deductions,
    addDeduction,
    deleteDeduction,
    processPayrollItem,
  };
};

export default usePayroll;
