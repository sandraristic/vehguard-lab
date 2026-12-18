import Box from '@mui/material/Box';

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(13px, 1.45vw, 19px)',
    marginBottom: '14px',
    backgroundColor: 'var(--surface)',
    color: 'var(--ink)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    boxShadow: 'var(--vg-shadow)',

    '@media (max-width: 750px)': {
      overflow: 'auto',
    },
  },
};

export const Panel = ({ children, component = 'section', sx = [], ...props }) => (
  <Box {...props} component={component} sx={[styles.root, ...(Array.isArray(sx) ? sx : [sx])]}>
    {children}
  </Box>
);
