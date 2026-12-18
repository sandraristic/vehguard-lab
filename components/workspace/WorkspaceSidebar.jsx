import Link from 'next/link';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { X } from 'lucide-react';

import { MenuButton } from '@/components/common/MenuButton';
import { SimulatorStatus } from '@/components/workspace/SimulatorStatus';
import { navItems, pagePaths } from '@/config/navigation';

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    flex: '0 0 auto',
    gap: '8px',
    position: 'sticky',
    top: 0,
    width: '242px',
    height: '100dvh',
    padding: '15px 14px 14px',
    overflowX: 'hidden',
    overflowY: 'auto',
    scrollbarWidth: 'thin',
    borderRight: '1px solid var(--edge)',
    backgroundColor: 'var(--surface)',
    color: 'var(--ink)',
    transition: 'width 240ms cubic-bezier(0.2, 0.8, 0.2, 1)',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  collapsed: {
    width: '72px',
  },

  mobile: {
    position: 'static',
    width: '100%',
    height: 'auto',
    minHeight: '100%',
    flex: '1 0 auto',
    padding: '16px',
    overflow: 'visible',
    border: 0,
    transition: 'none',
  },

  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '4px 5px 20px',
    borderBottom: '1px solid var(--edge)',
  },

  brandCollapsed: {
    justifyContent: 'center',
    gap: 0,
    paddingInline: 0,
  },

  brandMobile: {
    width: '100%',
    gap: '10px',
    padding: '4px 0 16px',
  },

  brandLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minWidth: 0,
    color: 'inherit',
    textDecoration: 'none',

    '&:focus-visible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '3px',
      borderRadius: '7px',
    },
  },

  brandMark: {
    display: 'grid',
    placeItems: 'center',
    width: '44px',
    height: '44px',
    flexShrink: 0,
    borderRadius: '13px',
    border: '1px solid var(--accent-edge)',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',

    '& img': {
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
    },
  },

  brandCopy: {
    minWidth: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  },

  brandTitle: {
    fontSize: '16px',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.035em',
    color: 'var(--ink)',
  },

  brandSubtitle: {
    fontSize: '10px',
    lineHeight: 1.4,
    mt: '4px',
    color: 'var(--muted)',
  },

  closeButton: {
    flexShrink: 0,
    color: 'var(--muted)',
  },

  navLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    margin: '18px 12px 5px',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.11em',
    color: 'var(--muted)',
  },

  collapsedNavLabel: {
    margin: '12px 0 4px',
    borderTop: '1px solid var(--edge)',
    fontSize: 0,
  },

  mobileNavLabel: {
    display: 'block',
    margin: '12px 8px 4px',
  },

  navigation: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5px',
    mb: '18px',
  },

  mobileNavigation: {
    width: '100%',
    gap: '4px',
    mb: '16px',
  },

  hiddenText: {
    position: 'absolute',
    width: 0,
    overflow: 'hidden',
    opacity: 0,
    pointerEvents: 'none',
  },
};

export const WorkspaceSidebar = ({ page, researchBusy, sidebarCollapsed, onClose }) => {
  const mobile = Boolean(onClose);
  const collapsed = sidebarCollapsed && !mobile;

  return (
    <Box
      component="aside"
      id="workspace-sidebar"
      aria-label="VehGuard workspace"
      sx={[styles.root, collapsed && styles.collapsed, mobile && styles.mobile]}
    >
      <Box sx={[styles.brand, collapsed && styles.brandCollapsed, mobile && styles.brandMobile]}>
        <Box
          component={researchBusy ? 'span' : Link}
          {...(researchBusy ? { 'aria-disabled': true } : { href: '/' })}
          aria-label="VehGuard Lab - Home"
          onClick={researchBusy ? undefined : onClose}
          sx={[
            styles.brandLink,
            {
              cursor: researchBusy ? 'default' : 'pointer',
            },
          ]}
        >
          <Box sx={styles.brandMark}>
            <Box component="img" src="/vehguard.svg" alt="" />
          </Box>

          <Box
            sx={[
              styles.brandCopy,
              mobile && { flex: 1, whiteSpace: 'normal' },
              collapsed && styles.hiddenText,
            ]}
          >
            <Typography component="div" variant="inherit" sx={styles.brandTitle}>
              VehGuard Lab
            </Typography>

            <Typography component="div" variant="inherit" sx={styles.brandSubtitle}>
              Vehicle telemetry research
            </Typography>
          </Box>
        </Box>

        {onClose && (
          <IconButton
            sx={styles.closeButton}
            aria-label="Close navigation menu"
            size="small"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </IconButton>
        )}
      </Box>

      <Box
        sx={[
          styles.navLabel,
          collapsed && styles.collapsedNavLabel,
          mobile && styles.mobileNavLabel,
        ]}
      >
        WORKSPACE
      </Box>

      <Box
        component="nav"
        aria-label="Main navigation"
        sx={[styles.navigation, mobile && styles.mobileNavigation]}
      >
        {navItems.map((item) => (
          <MenuButton
            key={item.id}
            item={item}
            active={page === item.id}
            disabled={researchBusy}
            href={pagePaths[item.id]}
            onClick={onClose}
            collapsed={collapsed}
            mobile={mobile}
          />
        ))}
      </Box>

      <SimulatorStatus researchBusy={researchBusy} collapsed={collapsed} />
    </Box>
  );
};
