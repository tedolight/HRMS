import { createContext, useContext } from 'react';

const AppContext = createContext(null);
export const AppProvider = ({ children }) => <AppContext.Provider value={{}}>{children}</AppContext.Provider>;
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext);
export default AppContext;

