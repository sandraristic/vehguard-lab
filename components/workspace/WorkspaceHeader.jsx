import Link from 'next/link';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

import { ThemeSwitch } from '@/components/common/ThemeSwitch';

const styles = {
  root: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'nowrap',
    gap: '10px',
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: 'var(--canvas)',
    borderBottom: '1px solid var(--edge)',
    padding: '12px 0',
    marginBottom: '24px',

    '@media (min-width: 901px)': {
      margin: '0 calc(-1 * var(--workspace-gutter)) 16px',
      padding: '12px var(--workspace-gutter)',
      boxShadow: '0 5px 16px #00000008',
    },
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    minWidth: 0,
    flex: 1,

    '@media (max-width: 900px)': {
      gap: '10px',
    },
  },

  toggleWrap: {
    display: 'inline-flex',
    flexShrink: 0,
  },

  toggle: {
    display: 'grid',
    placeItems: 'center',
    width: '42px',
    height: '42px',
    flexShrink: 0,
    padding: 0,
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--muted)',
    transition: 'background 160ms, color 160ms, border-color 160ms',

    '&:hover:not(.Mui-disabled)': {
      borderColor: 'var(--accent-edge)',
      backgroundColor: 'var(--accent-bg)',
      color: 'var(--accent)',
    },

    '&.Mui-disabled': {
      opacity: 0.45,
    },

    '&.Mui-focusVisible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '3px',
    },

    '@media (max-width: 900px)': {
      width: '38px',
      height: '38px',
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  title: {
    fontSize: 'clamp(20px, 1.8vw, 26px)',
    lineHeight: 1.2,
    letterSpacing: '-0.04em',
    fontWeight: 700,
    margin: '5px 0 0',
  },
};

export const WorkspaceHeader = ({
  title,
  appearance,
  onAppearance,
  researchBusy,
  sidebarCollapsed,
  onToggleSidebar,
  isMobile,
  mobileMenuOpen,
  onOpenMobileMenu,
}) => {
  const sidebarToggleLabel = isMobile
    ? 'Open navigation menu'
    : sidebarCollapsed
      ? 'Expand sidebar'
      : 'Collapse sidebar';

  const sidebarTooltip = researchBusy ? 'Layout locked during experiment' : sidebarToggleLabel;

  return (
    <Box component="header" sx={styles.root}>
      <Box sx={styles.heading}>
        <Tooltip title={sidebarTooltip}>
          <Box component="span" sx={styles.toggleWrap}>
            <ButtonBase
              disableRipple
              type="button"
              sx={styles.toggle}
              aria-label={sidebarToggleLabel}
              aria-expanded={isMobile ? mobileMenuOpen : !sidebarCollapsed}
              aria-controls={
                isMobile
                  ? mobileMenuOpen
                    ? 'mobile-workspace-menu'
                    : undefined
                  : 'workspace-sidebar'
              }
              aria-haspopup={isMobile ? 'dialog' : undefined}
              disabled={researchBusy}
              onClick={isMobile ? onOpenMobileMenu : onToggleSidebar}
            >
              {isMobile ? (
                <Menu size={21} aria-hidden="true" />
              ) : sidebarCollapsed ? (
                <PanelLeftOpen size={21} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={21} aria-hidden="true" />
              )}
            </ButtonBase>
          </Box>
        </Tooltip>

        {isMobile ? (
          <Box
            component={Link}
            href="/"
            aria-label="VehGuard Lab - Home"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              minWidth: 0,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Box
              component="img"
              src="/vehguard.svg"
              alt=""
              sx={{
                display: 'block',
                width: 34,
                height: 34,
                flexShrink: 0,
                objectFit: 'contain',
                '@media (max-width: 380px)': {
                  width: 28,
                  height: 28,
                },
              }}
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                minWidth: 0,
                gap: 0.25,
              }}
            >
              <Typography
                component="span"
                noWrap
                sx={{
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: 1.2,
                  color: 'text.primary',
                }}
              >
                VehGuard Lab
              </Typography>

              <Typography
                component="h1"
                variant="inherit"
                noWrap
                sx={{
                  fontSize: '11px',
                  fontWeight: 400,
                  lineHeight: 1.3,
                  color: 'text.secondary',
                  margin: 0,
                }}
              >
                {title}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box minWidth={0}>
            <Box className="eyebrow">AUTOMOTIVE TELEMETRY / RESEARCH</Box>

            <Typography
              component="h1"
              variant="inherit"
              sx={{
                ...styles.title,
                color: appearance === 'dark' ? 'var(--accent)' : 'var(--ink)',
              }}
            >
              {title}
            </Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ flexShrink: 0 }}>
        <ThemeSwitch appearance={appearance} onChange={onAppearance} disabled={researchBusy} />
      </Box>
    </Box>
  );
};
