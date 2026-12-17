import useAdminStore from '../../store';

export const useEmployees = () => {
  const employees = useAdminStore((state) => state.employees);
  const addEmployee = useAdminStore((state) => state.addEmployee);
  const updateEmployee = useAdminStore((state) => state.updateEmployee);
  const deleteEmployee = useAdminStore((state) => state.deleteEmployee);

  return {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  };
};

export default useEmployees;
