import Link from 'next/link';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';

import { X } from 'lucide-react';

import { MenuButton } from '@/components/common/MenuButton';
import { SimulatorStatus } from '@/components/workspace/SimulatorStatus';
import { navItems, pagePaths } from '@/config/navigation';

export const WorkspaceSidebar = ({ page, researchBusy, sidebarCollapsed, onClose }) => {
  return (
    <Box
      component="aside"
      id="workspace-sidebar"
      className={`workspace-sidebar${sidebarCollapsed ? ' is-collapsed' : ''}`}
      aria-label="VehGuard workspace"
    >
      <Box className="brand-panel">
        <Box
          component={researchBusy ? 'span' : Link}
          {...(researchBusy ? { 'aria-disabled': true } : { href: '/' })}
          aria-label="VehGuard Lab - Home"
          onClick={researchBusy ? undefined : onClose}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            minWidth: 0,
            color: 'inherit',
            textDecoration: 'none',
            cursor: researchBusy ? 'default' : 'pointer',
          }}
        >
          <Box className="brand-mark">
            <img src="/vehguard.svg" alt="" />
          </Box>

          <Box className="brand-copy">
            <Box className="brand-title">VehGuard Lab</Box>

            <Box className="brand-subtitle">Vehicle telemetry research</Box>
          </Box>
        </Box>

        {onClose && (
          <IconButton
            className="mobile-menu-close"
            aria-label="Close navigation menu"
            size="small"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </IconButton>
        )}
      </Box>

      <Box className="navlabel">WORKSPACE</Box>

      <Box component="nav" className="nav-stack" aria-label="Main navigation">
        {navItems.map((item) => (
          <MenuButton
            key={item.id}
            item={item}
            active={page === item.id}
            disabled={researchBusy}
            href={pagePaths[item.id]}
            onClick={onClose}
          />
        ))}
      </Box>

      <SimulatorStatus researchBusy={researchBusy} />
    </Box>
  );
};
