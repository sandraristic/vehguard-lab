import { useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import { Info } from 'lucide-react';

import { pageMeta } from '@/config/navigation';

export const SectionIntro = ({ page }) => {
  const [helpOpen, setHelpOpen] = useState(false);

  const meta = pageMeta[page];
  const isResearchLab = page === 'lab';
  const hasTips = Boolean(meta?.tips?.length);
  const helpId = `page-help-${page}`;

  const handleToggleHelp = () => {
    setHelpOpen((open) => !open);
  };

  if (!meta) {
    return null;
  }

  return (
    <Box
      component="section"
      className={`panel section-intro-panel${isResearchLab ? ' lab-intro' : ''}`}
    >
      <Box className="section-intro-head">
        <Box>
          <Box className="eyebrow">{meta.eyebrow}</Box>

          <Typography component="h2" variant="inherit">
            {isResearchLab ? 'Compare telemetry freshness policies' : meta.title}
          </Typography>
        </Box>

        {hasTips && (
          <Button
            type="button"
            variant="outlined"
            className="section-intro-badge"
            startIcon={<Info size={15} />}
            aria-expanded={helpOpen}
            aria-controls={helpId}
            onClick={handleToggleHelp}
          >
            {helpOpen ? 'Hide page instructions' : 'How to use this page'}
          </Button>
        )}
      </Box>

      <Typography component="p" variant="inherit">
        {meta.description}
      </Typography>

      {hasTips && (
        <Box id={helpId} className="section-intro-grid" hidden={!helpOpen}>
          {meta.tips.map((tip, index) => (
            <Box key={tip} className="help-card compact">
              <small>TIP {String(index + 1).padStart(2, '0')}</small>

              <strong>{tip}</strong>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};
