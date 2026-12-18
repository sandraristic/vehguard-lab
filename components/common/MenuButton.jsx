import Link from 'next/link';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import { ChevronRight } from 'lucide-react';

const styles = {
  root: {
    position: 'relative',
    overflow: 'hidden',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    minHeight: '41px',
    padding: '6px 10px',
    border: '1px solid transparent',
    borderRadius: '11px',
    backgroundColor: 'transparent',
    color: 'var(--muted)',
    fontFamily: 'inherit',
    textAlign: 'left',
    transition: 'background 160ms ease, border-color 160ms ease, color 160ms ease',

    '&:hover:not(.Mui-disabled)': {
      backgroundColor: 'var(--surface-high)',
      borderColor: 'var(--accent-edge)',
      color: 'var(--accent)',
    },

    '&:hover:not(.Mui-disabled) > [data-nav-chevron]': {
      transform: 'translateX(3px)',
    },

    '&.Mui-focusVisible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '3px',
    },

    '&.Mui-disabled': {
      opacity: 0.55,
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      '&:hover:not(.Mui-disabled) > [data-nav-chevron]': {
        transform: 'none',
      },
    },
  },

  active: {
    color: 'var(--accent)',

    '&:hover:not(.Mui-disabled)': {
      borderColor: 'transparent',
      backgroundColor: 'transparent',
    },
  },

  collapsed: {
    display: 'flex',
    justifyContent: 'center',
    padding: '6px 0',
  },

  icon: {
    display: 'grid',
    placeItems: 'center',
    width: '28px',
    height: '28px',
    flexShrink: 0,
    borderRadius: '12px',
    color: 'var(--accent)',
  },

  activeCollapsedIcon: {
    borderRadius: '7px',
    backgroundColor: 'var(--accent-bg)',
  },

  label: {
    display: 'block',
    minWidth: 0,
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--ink)',
    whiteSpace: 'nowrap',
  },

  mobile: {
    paddingInline: '10px',
    minHeight: '41px',
  },

  mobileLabel: {
    fontSize: '13px',
    whiteSpace: 'normal',
  },

  activeLabel: {
    color: 'var(--accent)',
    fontWeight: 700,
    textDecoration: 'underline',
    textUnderlineOffset: '4px',
  },

  chevron: {
    display: 'flex',
    color: 'var(--muted)',
    transition: 'transform 180ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  visuallyHidden: {
    position: 'absolute',
    width: 0,
    overflow: 'hidden',
    opacity: 0,
    pointerEvents: 'none',
  },
};

export const MenuButton = ({
  active = false,
  disabled = false,
  item,
  href,
  onClick,
  collapsed = false,
  mobile = false,
}) => {
  const { icon: Icon, label, subtitle } = item;

  return (
    <Tooltip title={`${label}: ${subtitle}`} placement="right">
      <Box component="span">
        <ButtonBase
          disableRipple
          component={disabled ? 'button' : Link}
          {...(disabled ? { type: 'button' } : { href })}
          aria-label={label}
          aria-current={active ? 'page' : undefined}
          disabled={disabled}
          onClick={disabled ? undefined : onClick}
          sx={[styles.root, active && styles.active, collapsed && styles.collapsed, mobile && styles.mobile]}
        >
          <Box
            component="span"
            sx={[styles.icon, active && collapsed && styles.activeCollapsedIcon]}
          >
            <Icon size={18} aria-hidden="true" />
          </Box>

          <Box
            component="span"
            sx={[
              styles.label,
              mobile && styles.mobileLabel,
              active && styles.activeLabel,
              collapsed && styles.visuallyHidden,
            ]}
          >
            {label}
          </Box>

          <Box
            component="span"
            data-nav-chevron=""
            sx={[styles.chevron, collapsed && styles.visuallyHidden]}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </Box>
        </ButtonBase>
      </Box>
    </Tooltip>
  );
};
