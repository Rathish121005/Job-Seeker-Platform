import { useEffect, useState } from 'react';

/**
 * Debounces a rapidly changing value (e.g. search input) by delayMs milliseconds.
 */
const useDebounce = (value, delayMs = 350) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
};

export default useDebounce;
