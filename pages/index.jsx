import { CommandCenter } from '@/components/command/CommandCenter';

const CommandPage = ({ workspace }) => {
  const { store, navigate } = workspace;

  return <CommandCenter store={store} navigate={navigate} />;
};

CommandPage.workspacePage = 'command';

export default CommandPage;
