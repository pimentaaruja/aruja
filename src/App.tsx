import { Sidebar } from './components/Sidebar';
import { Ticker } from './components/Ticker';
import { useNavigationStore } from './store/navigationStore';
import { SignalsView } from './views/SignalsView';
import { LiveChartView } from './views/LiveChartView';
import { StrategiesView } from './views/StrategiesView';
import { JournalView } from './views/JournalView';
import { RiskView } from './views/RiskView';
import { ToolsView } from './views/ToolsView';
import { makeStyles } from '@fluentui/react-components';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    backgroundColor: 'transparent',
  },
  main: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Acrylic feel
    backdropFilter: 'blur(20px)',
    overflow: 'hidden',
    position: 'relative',
  }
});

function App() {
  const styles = useStyles();
  const { activeTab } = useNavigationStore();

  const renderContent = () => {
    switch (activeTab) {
      case 'signals': return <SignalsView />;
      case 'chart': return <LiveChartView />;
      case 'strategies': return <StrategiesView />;
      case 'journal': return <JournalView />;
      case 'risk': return <RiskView />;
      case 'tools': return <ToolsView />;
      default: return <SignalsView />;
    }
  };

  return (
    <div className={styles.root}>
      <Ticker />
      <div className={styles.main}>
        <Sidebar />
        <div className={styles.content}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default App;
