import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import useMediaQuery from '@mui/material/useMediaQuery';

import { Info, ChevronDown } from 'lucide-react';

import { pageMeta } from '@/config/navigation';

const styles = {
  root: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    padding: '14px 18px',
    marginBottom: '16px',
    minWidth: 0,

    '@media (max-width: 600px)': {
      padding: '12px',
      marginBottom: '12px',
    },
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',

    '@media (max-width: 700px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '12px',
    },
  },

  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    minWidth: 0,
  },

  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    flexShrink: 0,
    borderRadius: '10px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    fontWeight: 400,
    lineHeight: 1.7,
    margin: 0,
  },

  button: {
    color: 'var(--accent)',
    backgroundColor: 'transparent',
    border: '1px solid var(--accent-edge)',
    borderRadius: '8px',
    padding: '6px 11px',
    fontSize: '11px',
    fontWeight: 600,
    lineHeight: 1.5,
    textTransform: 'none',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    minHeight: '32px',
    boxShadow: 'none',

    '&:hover': {
      backgroundColor: 'var(--accent-bg)',
      borderColor: 'var(--accent)',
      boxShadow: 'none',
    },

    '& .MuiButton-endIcon': {
      marginLeft: '7px',
      marginRight: 0,
    },

    '@media (max-width: 700px)': {
      alignSelf: 'flex-end',
    },
  },

  chevron: {
    display: 'flex',
    alignItems: 'center',
    transition: 'transform 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  instructions: {
    borderTop: '1px solid var(--edge)',
    marginTop: '14px',
    paddingTop: '14px',
  },

  instructionsLabel: {
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: 'var(--muted)',
    marginBottom: '12px',
    textTransform: 'uppercase',
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: 0,
    margin: 0,
    listStyle: 'none',
  },

  tip: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  tipNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '25px',
    height: '25px',
    borderRadius: '50%',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    fontSize: '10px',
    fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
    flexShrink: 0,
  },

  tipText: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: 1.6,
    margin: 0,
  },
};

export const SectionIntro = ({ page }) => {
  const [helpOpen, setHelpOpen] = useState(false);

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const meta = pageMeta[page];
  const hasTips = Boolean(meta?.tips?.length);
  const helpId = `page-help-${page}`;

  const handleToggleHelp = () => {
    setHelpOpen((open) => !open);
  };

  if (!meta) {
    return null;
  }

  return (
    <Box component="section" aria-label={`${meta.title} instructions`} sx={styles.root}>
      <Box sx={styles.header}>
        <Box sx={styles.content}>
          <Box sx={styles.icon} aria-hidden="true">
            <Info size={18} strokeWidth={1.8} />
          </Box>

          <Typography component="p" variant="inherit" sx={styles.description}>
            {meta.description}
          </Typography>
        </Box>

        {hasTips && (
          <Button
            type="button"
            variant="outlined"
            sx={styles.button}
            aria-expanded={helpOpen}
            aria-controls={helpId}
            onClick={handleToggleHelp}
            endIcon={
              <Box
                component="span"
                sx={{
                  ...styles.chevron,
                  transform: helpOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              >
                <ChevronDown size={15} />
              </Box>
            }
          >
            {helpOpen ? 'Hide instructions' : 'How to use this page'}
          </Button>
        )}
      </Box>

      {hasTips && (
        <Collapse in={helpOpen} timeout={reduceMotion ? 0 : 220} id={helpId}>
          <Box sx={styles.instructions}>
            <Typography component="h2" variant="inherit" sx={styles.instructionsLabel}>
              Quick instructions
            </Typography>

            <Box component="ol" sx={styles.list}>
              {meta.tips.map((tip, index) => (
                <Box component="li" key={tip} sx={styles.tip}>
                  <Box sx={styles.tipNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </Box>

                  <Typography component="p" variant="inherit" sx={styles.tipText}>
                    {tip}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Collapse>
      )}
    </Box>
  );
};
