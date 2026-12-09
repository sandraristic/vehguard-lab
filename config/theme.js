import { createTheme } from '@mui/material';
export const makeTheme = (mode) => createTheme({
    palette: {
        mode,
        primary: { main: mode === 'light' ? '#075f91' : '#60d7f2', contrastText: mode === 'light' ? '#ffffff' : '#081b2b' },
        background: { default: mode === 'light' ? '#f0f4f9' : '#080f1c', paper: mode === 'light' ? '#ffffff' : '#111c2e' },
        text: { primary: mode === 'light' ? '#15243a' : '#f1f5fb', secondary: mode === 'light' ? '#455a73' : '#a6b8d0' },
    },
    typography: { fontFamily: 'Inter, sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
    shape: { borderRadius: 12 },
    components: { MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 36, borderRadius: 12, padding: '7px 13px' } } } },
});
