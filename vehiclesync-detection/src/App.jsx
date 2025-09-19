import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import VideoUpload from './components/VideoUpload';
import LiveCamera from './components/LiveCamera';
import Features from './components/Features';
import DebugLog from './components/DebugLog';
import Footer from './components/Footer';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [debugLogVisible, setDebugLogVisible] = useState(false);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('video'); // 'video' or 'camera'
  const [activePage, setActivePage] = useState('home'); // 'home', 'features', etc.

  // Theme handling
  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Window resize handling
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Debug logging
  const logDebug = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`].slice(-100));
    console.log(message);
  };

  // UI toggle handlers
  const handleThemeToggle = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleDebugLog = () => setDebugLogVisible((prev) => !prev);
  
  // Navigation handler
  const navigateTo = (page) => {
    setActivePage(page);
    setIsSidebarOpen(false); // Close sidebar on navigation (on mobile)
  };

  // Render the appropriate content based on activePage
  const renderContent = () => {
    switch(activePage) {
      case 'features':
        return <Features />;
      case 'home':
      default:
        return (
          <>
            {/* Tab navigation */}
            <div className="flex mb-4 border-b border-[var(--text-muted)]/20">
              <button
                className={`px-4 py-2 font-medium text-sm transition-colors ${
                  activeTab === 'video'
                    ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                onClick={() => setActiveTab('video')}
              >
                <i className="fas fa-film mr-2"></i>
                Video Upload
              </button>
              <button
                className={`px-4 py-2 font-medium text-sm transition-colors ${
                  activeTab === 'camera'
                    ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
                onClick={() => setActiveTab('camera')}
              >
                <i className="fas fa-video mr-2"></i>
                Live Camera
              </button>
            </div>
            
            {/* Content area */}
            <div className="card bg-[var(--card-bg)] rounded-xl p-4 sm:p-6 shadow-custom hover:shadow-lg transition-all duration-300 flex-grow flex flex-col mb-6">
              {activeTab === 'video' ? (
                <VideoUpload logDebug={logDebug} />
              ) : (
                <LiveCamera logDebug={logDebug} />
              )}
            </div>
          </>
        );
    }
  };

  return (
    <div className="flex min-h-screen h-screen overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
        theme={theme} 
        handleThemeToggle={handleThemeToggle}
        activePage={activePage}
        navigateTo={navigateTo}
      />
      <div className={`main-content flex-1 flex flex-col ${isSidebarOpen ? 'full-width' : ''}`}>
        <main className="p-4 sm:p-6 lg:p-8 w-full flex-grow overflow-auto">
          <div className="w-full mx-auto flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <button
                className="lg:hidden text-[var(--text)] text-lg p-2 rounded-md hover:bg-[var(--card-bg)] transition-colors"
                onClick={toggleSidebar}
                aria-label="Open sidebar"
                id="hamburgerMain"
              >
                <i className="fas fa-bars"></i>
              </button>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[var(--text)] text-center lg:text-left flex-1 lg:ml-0">
                {activePage === 'home' ? 'Real-Time Vehicle Detection & Counting' : ''}
              </h1>
              <div className="w-8 lg:hidden"></div>
            </div>
            
            {renderContent()}
          </div>
        </main>
        <DebugLog logs={logs} isVisible={debugLogVisible} toggleDebugLog={toggleDebugLog} />
        <Footer />
      </div>
    </div>
  );
}

export default App;
