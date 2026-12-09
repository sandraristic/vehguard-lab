import { useEffect, useState } from 'react';

const STORAGE_KEY = 'vehguard-sidebar-collapsed';

const getInitialSidebarState = () => {
  if (typeof window === 'undefined') return false;

  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const useSidebar = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(sidebarCollapsed));
    } catch {
      // Storage unavailable.
    }
  }, [sidebarCollapsed]);

  const toggleSidebar = () => {
    setSidebarCollapsed((value) => !value);
  };

  return { sidebarCollapsed, toggleSidebar };
};
