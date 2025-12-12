import React from 'react';
import { useNavigationStore } from '../store/navigationStore';
import { 
  Activity, 
  BarChart2, 
  BookOpen, 
  Settings, 
  ShieldAlert, 
  Cpu, 
  Menu 
} from 'lucide-react';
import { Button, makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'rgba(32, 32, 32, 0.95)',
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    transition: 'width 0.2s',
  },
  menuItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    cursor: 'pointer',
    color: '#ccc',
    ':hover': {
      backgroundColor: 'rgba(255, 215, 0, 0.1)',
      color: '#FFD700',
    }
  },
  active: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    color: '#FFD700',
    borderLeft: '3px solid #FFD700',
  }
});

export const Sidebar: React.FC = () => {
  const styles = useStyles();
  const { isSidebarExpanded, activeTab, toggleSidebar, setActiveTab } = useNavigationStore();

  const items = [
    { id: 'signals', icon: Activity, label: 'Signals' },
    { id: 'chart', icon: BarChart2, label: 'Live Chart' },
    { id: 'strategies', icon: Cpu, label: 'Strategies' },
    { id: 'journal', icon: BookOpen, label: 'Journal' },
    { id: 'risk', icon: ShieldAlert, label: 'Risk' },
    { id: 'tools', icon: Settings, label: 'Tools' },
  ];

  return (
    <div className={styles.container} style={{ width: isSidebarExpanded ? '240px' : '60px' }}>
      <div style={{ padding: '12px', borderBottom: '1px solid #333' }}>
        <Button 
            appearance="subtle" 
            icon={<Menu />} 
            onClick={toggleSidebar}
            title="Toggle Sidebar"
        />
      </div>
      
      <div style={{ flex: 1, marginTop: '10px' }}>
        {items.map((item) => (
          <div 
            key={item.id}
            className={`${styles.menuItem} ${activeTab === item.id ? styles.active : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon size={20} />
            {isSidebarExpanded && <span style={{ marginLeft: '12px', fontWeight: 500 }}>{item.label}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};
