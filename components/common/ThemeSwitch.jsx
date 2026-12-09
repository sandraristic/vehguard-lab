import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';

import { Sun, Moon } from 'lucide-react';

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
    <Box className="theme-switch" role="group" aria-label="Appearance">
      {THEME_OPTIONS.map(({ value, icon: Icon, label }) => (
        <Tooltip key={value} title={label}>
          <span>
            <ButtonBase
              disableRipple
              type="button"
              aria-label={`${label} theme`}
              aria-pressed={appearance === value}
              disabled={disabled}
              onClick={() => onChange(value)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </ButtonBase>
          </span>
        </Tooltip>
      ))}
    </Box>
  );
};
