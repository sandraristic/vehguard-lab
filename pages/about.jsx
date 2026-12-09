import { AboutResearch } from '@/components/research/AboutResearch';

const AboutPage = ({ workspace }) => {
  return <AboutResearch onExplore={() => workspace.navigate('lab')} />;
};

AboutPage.workspacePage = 'about';

export default AboutPage;
