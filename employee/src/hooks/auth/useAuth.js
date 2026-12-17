import useEmployeeStore from '../../store';

export const useAuth = () => {
  const { user, isAuthenticated, signIn, signOut } = useEmployeeStore();
  return { user, isAuthenticated, signIn, signOut };
};

export default useAuth;

