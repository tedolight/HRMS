import { createContext, useContext } from 'react';
import useEmployeeStore from '../../store';

const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const store = useEmployeeStore();
  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
};
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
export default AuthContext;

