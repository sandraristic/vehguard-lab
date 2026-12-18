import { createTheme } from '@mui/material';

const themedPaper = {
  background: 'var(--surface)',
  color: 'var(--ink)',
  border: '1px solid var(--edge)',
};

export const makeTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'light' ? '#075f91' : '#60d7f2',
        contrastText: mode === 'light' ? '#fff' : '#081b2b',
      },
      background: {
        default: mode === 'light' ? '#f0f4f9' : '#080f1c',
        paper: mode === 'light' ? '#fff' : '#111c2e',
      },
      text: {
        primary: mode === 'light' ? '#15243a' : '#f1f5fb',
        secondary: mode === 'light' ? '#455a73' : '#a6b8d0',
      },
    },
    typography: {
      fontFamily: '"Open Sans", sans-serif',
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            minHeight: '32px',
            borderRadius: '12px',
            padding: '5px 10px',
            fontSize: '12px',
            '&.MuiButton-loading': { cursor: 'progress' },
            '&.Mui-disabled': { color: 'var(--muted)', opacity: 0.65 },
            '&:focus-visible': {
              outline: '2px solid #83e7ef',
              outlineOffset: '3px',
            },
          },
          sizeSmall: { minHeight: '32px', padding: '5px 9px', fontSize: '12px' },
          outlined: {
            '&:not(.Mui-disabled)': {
              background: 'var(--surface)',
              color: 'var(--accent)',
              borderColor: 'var(--accent-edge)',
              boxShadow: 'none',
              '&:hover': {
                background: 'var(--accent-bg)',
                color: 'var(--accent)',
                borderColor: 'var(--accent)',
              },
            },
          },
          containedPrimary: {
            '&:not(.Mui-disabled), &:not(.Mui-disabled):hover': {
              background: 'var(--primary)',
              color: 'var(--primary-ink)',
              boxShadow: '0 4px 10px #08778222',
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            background: 'var(--surface-low)',
            color: 'var(--ink)',
            borderRadius: '12px',
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--muted)' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--accent)' },
          },
          notchedOutline: { borderColor: 'var(--edge)' },
          input: { color: 'var(--ink)' },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: { color: 'var(--muted)', '&.Mui-focused, &.Mui-error': { color: 'var(--muted)' } },
        },
      },
      MuiFormHelperText: { styleOverrides: { root: { color: 'var(--muted)' } } },
      MuiInputAdornment: { styleOverrides: { root: { color: 'var(--muted)' } } },
      MuiSelect: {
        styleOverrides: { select: { color: 'var(--ink)' }, icon: { color: 'var(--muted)' } },
      },
      MuiMenu: { styleOverrides: { paper: themedPaper } },
      MuiDialog: { styleOverrides: { paper: themedPaper } },
      MuiPopover: { styleOverrides: { paper: themedPaper } },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            '&.Mui-selected': { background: 'var(--accent-bg)', color: 'var(--accent)' },
            '&:hover, &.Mui-selected:hover': { background: 'var(--surface-high)' },
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            '&.MuiAlert-standardError, &.MuiAlert-outlinedError': {
              color: 'var(--danger)',
              background: 'var(--danger-bg)',
              '& .MuiAlert-icon': { color: 'var(--danger)' },
            },
          },
        },
      },
    },
  });
