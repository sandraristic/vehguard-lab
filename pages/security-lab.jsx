import { DriveLab } from '@/components/simulator/DriveLab';

const SecurityLabPage = ({ workspace }) => {
  const { store, policy, globalMs, setPolicy } = workspace;

  return <DriveLab store={store} policy={policy} globalMs={globalMs} setPolicy={setPolicy} />;
};

SecurityLabPage.workspacePage = 'drive';

export default SecurityLabPage;
