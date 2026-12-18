import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import { Sun, Moon } from 'lucide-react';

const styles = {
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    padding: '3px',
    borderRadius: '11px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    flexShrink: 0,
  },

  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    padding: '6px 9px',
    borderRadius: '8px',
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    color: 'var(--muted)',
    fontFamily: 'inherit',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 180ms ease',

    '&[aria-pressed="true"]': {
      backgroundColor: 'var(--surface)',
      color: 'var(--accent)',
      borderColor: 'var(--edge)',
      boxShadow: '0 2px 4px #0001',
    },

    '&:hover:not(.Mui-disabled)': {
      color: 'var(--accent)',
      backgroundColor: 'var(--accent-bg)',
    },

    '&.Mui-focusVisible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '2px',
    },

    '&.Mui-disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },

    '@media (max-width: 520px)': {
      '& > span': {
        display: 'none',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },
};

const THEME_OPTIONS = [
  {
    value: 'light',
    icon: Sun,
    label: 'Light',
  },
  {
    value: 'dark',
    icon: Moon,
    label: 'Dark',
  },
];

export const ThemeSwitch = ({ appearance, onChange, disabled = false }) => {
  return (
    <Box sx={styles.root} role="group" aria-label="Appearance">
      {THEME_OPTIONS.map(({ value, icon: Icon, label }) => (
        <Tooltip key={value} title={label}>
          <Box component="span">
            <ButtonBase
              sx={styles.button}
              disableRipple
              type="button"
              aria-label={`${label} theme`}
              aria-pressed={appearance === value}
              disabled={disabled}
              onClick={() => onChange(value)}
            >
              <Icon size={17} aria-hidden="true" />

              <Box component="span">{label}</Box>
            </ButtonBase>
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
};
