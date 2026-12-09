import { BrowserResearchLab } from '@/components/research/BrowserResearchLab';

const ResearchLabPage = ({ workspace }) => {
  const { onBusyChange } = workspace;

  return <BrowserResearchLab onBusyChange={onBusyChange} />;
};

ResearchLabPage.workspacePage = 'lab';

export default ResearchLabPage;
