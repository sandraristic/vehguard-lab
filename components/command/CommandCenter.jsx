import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';

import { MetricGuide } from '@/components/research/MetricGuide';
import { FreshnessDemo } from '@/components/command/FreshnessDemo';
import { TelemetryOverview } from '@/components/command/TelemetryOverview';
import { RecentEvents } from '@/components/command/RecentEvents';
import { CommandHero } from '@/components/command/CommandHero';

export const CommandCenter = observer(function CommandCenter({ store, navigate }) {

  return (
    <Box className="command-center">
      <CommandHero navigate={navigate} />

      <FreshnessDemo store={store} navigate={navigate} />

      <Box className="cc-split">
        <TelemetryOverview store={store} />

        <RecentEvents store={store} />
      </Box>

      <MetricGuide />

    </Box>
  );
});
