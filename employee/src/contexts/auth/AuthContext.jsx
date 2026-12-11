import React, { createContext, useContext } from 'react';
import useEmployeeStore from '../../store';

const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const store = useEmployeeStore();
  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
export default AuthContext;

