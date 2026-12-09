import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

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
    : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const sidebarTooltip = researchBusy ? 'Layout locked during experiment' : sidebarToggleLabel;

  return (
    <Box component="header" className="workspace-topbar">
      <Box className="workspace-heading">
        <Tooltip title={sidebarTooltip}>
          <span className={`sidebar-toggle-wrap${isMobile ? ' mobile-menu-toggle-wrap' : ''}`}>
            <ButtonBase
              disableRipple
              type="button"
              className="sidebar-toggle"
              aria-label={sidebarToggleLabel}
              aria-expanded={isMobile ? mobileMenuOpen : !sidebarCollapsed}
              aria-controls={isMobile ? (mobileMenuOpen ? 'mobile-workspace-menu' : undefined) : 'workspace-sidebar'}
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

        <Box className="workspace-heading-copy">
          <Box className="eyebrow">AUTOMOTIVE TELEMETRY / RESEARCH</Box>
          <Typography component="h1" variant="inherit" className="title">
            {title}
          </Typography>
        </Box>
      </Box>

      <ThemeSwitch appearance={appearance} onChange={onAppearance} disabled={researchBusy} />
    </Box>
  );
};
