import Box from '@mui/material/Box';

import { Guide } from '@/components/guide/Guide';
import { GuidedTutorial } from '@/components/guide/GuidedTutorial';

const GuidePage = ({ workspace }) => {
  const { store, navigate, injectDemo } = workspace;

  const handleOpenCockpit = () => navigate('cockpit');
  const handleOpenLab = () => navigate('lab');
  const handleOpenDrive = () => navigate('drive');
  const handleOpenHistory = () => navigate('history');

  return (
    <Box className="start-guide">
      <Guide
        onDemo={injectDemo}
        onCockpit={handleOpenCockpit}
        onLab={handleOpenLab}
        onDrive={handleOpenDrive}
      />

      <GuidedTutorial store={store} onLab={handleOpenLab} onHistory={handleOpenHistory} />
    </Box>
  );
};

GuidePage.workspacePage = 'guide';

export default GuidePage;
