import { useEffect, useLayoutEffect, useState } from 'react';

const STORAGE_KEY = 'vehguard-appearance';

const getInitialAppearance = () => {
  if (typeof window === 'undefined') return 'light';

  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Storage unavailable.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const useAppearance = () => {
  const [appearance, setAppearance] = useState(getInitialAppearance);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = appearance;
  }, [appearance]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, appearance);
    } catch {
      // Storage unavailable.
    }
  }, [appearance]);

  return { appearance, setAppearance };
};
