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
    <Box component="header" className="workspace-topbar">
      <Box
        className="workspace-heading"
        sx={{
          minWidth: 0,
          flex: 1,
        }}
      >
        <Tooltip title={sidebarTooltip}>
          <span className={`sidebar-toggle-wrap${isMobile ? ' mobile-menu-toggle-wrap' : ''}`}>
            <ButtonBase
              disableRipple
              type="button"
              className="sidebar-toggle"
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
          </span>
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
                  fontSize: '11px !important',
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
          <Box className="workspace-heading-copy">
            <Box className="eyebrow">AUTOMOTIVE TELEMETRY / RESEARCH</Box>

            <Typography component="h1" variant="inherit" className="title">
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
