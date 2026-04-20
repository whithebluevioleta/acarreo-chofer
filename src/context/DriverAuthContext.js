// FILE: src/context/DriverAuthContext.js
import { createContext, useMemo, useState } from 'react';

export const DriverAuthContext = createContext(null);

export function DriverAuthProvider({ children }) {
  const [driverCar, setDriverCar] = useState(null);
  const [loading, setLoading] = useState(false);

  const value = useMemo(
    () => ({
      driverCar,
      loading,
      setLoading,
      isAuthenticated: !!driverCar?.id,
      setDriverSession: (car) => {
        setDriverCar(car);
      },
      clearDriverSession: () => {
        setDriverCar(null);
      },
    }),
    [driverCar, loading]
  );

  return (
    <DriverAuthContext.Provider value={value}>
      {children}
    </DriverAuthContext.Provider>
  );
}