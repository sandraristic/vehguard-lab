import { Cockpit } from '@/components/cockpit/Cockpit';

const CockpitPage = ({ workspace }) => {
  const {
    policy,
    setPolicy,
    fault,
    setFault,
    target,
    setTarget,
    globalMs,
    setGlobalMs,
    injectDemo,
  } = workspace;

  return (
    <Cockpit
      policy={policy}
      setPolicy={setPolicy}
      fault={fault}
      setFault={setFault}
      target={target}
      setTarget={setTarget}
      globalMs={globalMs}
      setGlobalMs={setGlobalMs}
      onDemo={injectDemo}
    />
  );
};

CockpitPage.workspacePage = 'cockpit';

export default CockpitPage;
