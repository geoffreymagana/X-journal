'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  // By memoizing initialValue, we prevent it from causing `readValue` to be recreated on every render.
  const memoizedInitialValue = useMemo(() => initialValue, []);
  
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return memoizedInitialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : memoizedInitialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return memoizedInitialValue;
    }
  }, [memoizedInitialValue, key]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = (value: T | ((val: T) => T)) => {
    if (typeof window == 'undefined') {
      console.warn(
        `Tried setting localStorage key “${key}” even though environment is not a client`
      );
    }
    
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error setting localStorage key “${key}”:`, error);
    }
  };
  
  useEffect(() => {
    setStoredValue(readValue());
  }, [readValue]);

  return [storedValue, setValue];
}
