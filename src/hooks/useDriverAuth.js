// FILE: src/hooks/useDriverAuth.js
import { useContext } from 'react';
import { DriverAuthContext } from '../context/DriverAuthContext';

export function useDriverAuth() {
  const context = useContext(DriverAuthContext);

  if (!context) {
    throw new Error('useDriverAuth debe usarse dentro de DriverAuthProvider.');
  }

  return context;
}