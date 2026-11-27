import { useState, useEffect, useCallback } from 'react';
import { 
  WifiOff, 
  RefreshCw 
} from 'lucide-react';
import type { 
  Language, 
  DashboardData, 
  RhamnaLiveWeather,
  ForecastDay, 
  WeatherAlert, 
  CropLog, 
  DiseaseDiagnostic,
  AuthUser 
} from './types';
import { translations } from './locales/translations';
import { api } from './services/api';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './components/LoginPage';
import { DashboardTab } from './components/DashboardTab';
import { IrrigationTab } from './components/IrrigationTab';
import { WeatherTab } from './components/WeatherTab';
import { CropsTab } from './components/CropsTab';
import { AiDoctorTab } from './components/AiDoctorTab';
import { AdviceTab } from './components/AdviceTab';
import { ReportTab } from './components/ReportTab';

export function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [loading, setLoading] = useState<boolean>(true);

  // Authentication state
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('nabta_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Core application data
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [liveWeather, setLiveWeather] = useState<RhamnaLiveWeather | null>(null);
  const [liveWeatherError, setLiveWeatherError] = useState<string | null>(null);
  const [isLiveWeatherLoading, setIsLiveWeatherLoading] = useState(true);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [cropLogs, setCropLogs] = useState<CropLog[]>([]);
  const [diagnostics, setDiagnostics] = useState<DiseaseDiagnostic[]>([]);

  const t = translations[lang];

  // Set document direction for Moroccan Darija.
  useEffect(() => {
    const isRtl = lang === 'darija';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Online / offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [dash, weatherRes, alertsRes, cropsRes, diagRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getWeather(),
        api.getWeatherAlerts(),
        api.getCropLogs(),
        api.getDiagnostics(),
      ]);

      setDashboardData(dash);
      if (weatherRes) {
        setForecast(weatherRes.forecast);
      }
      setAlerts(alertsRes);
      setCropLogs(cropsRes);
      setDiagnostics(diagRes);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const refreshLiveWeather = useCallback(async () => {
    try {
      setIsLiveWeatherLoading(true);
      setLiveWeatherError(null);
      setLiveWeather(await api.getRhamnaLiveWeather());
    } catch (err) {
      console.error('Could not refresh live Rhamna weather:', err);
      setLiveWeatherError(err instanceof Error ? err.message : 'La météo de Rhamna est indisponible.');
    } finally {
      setIsLiveWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshLiveWeather();
    const refreshInterval = window.setInterval(() => {
      void refreshLiveWeather();
    }, 15 * 60 * 1000);

    return () => window.clearInterval(refreshInterval);
  }, [refreshLiveWeather]);

  const handleLogout = () => {
    localStorage.removeItem('nabta_auth_user');
    setCurrentUser(null);
  };

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  // If not authenticated, display the photo-driven smart login screen
  if (!currentUser) {
    return (
      <LoginPage 
        lang={lang}
        onLanguageChange={setLang}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />
    );
  }

  return (
    <div className="app-container">
      {/* Offline Alert Strip if connection lost */}
      {!isOnline && (
        <div className="offline-banner">
          <WifiOff size={16} />
          <span>{t.offline} – Consultation et saisies conservées en mémoire locale.</span>
        </div>
      )}

      {/* Main App Header */}
      <Header 
        lang={lang}
        onLanguageChange={setLang}
        isOnline={isOnline}
        liveWeather={liveWeather}
        isLiveWeatherLoading={isLiveWeatherLoading}
        liveWeatherError={liveWeatherError}
        activeAlertCount={alerts.length}
        onSelectTab={handleSelectTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        isSidebarOpen={isMobileSidebarOpen}
        onToggleSidebar={() => setIsMobileSidebarOpen((isOpen) => !isOpen)}
      />

      <div className="app-content-shell">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          lang={lang}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((isCollapsed) => !isCollapsed)}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Tab View */}
        <main className="main-content">
          {loading && !dashboardData ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#064e3b' }}>
              <RefreshCw size={36} className="animate-spin" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Chargement de l'application Nabta...</h3>
              <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Connexion aux parcelles et capteurs de la région des Rhamna</p>
            </div>
          ) : (
            <>
            {activeTab === 'dashboard' && dashboardData && (
              <DashboardTab 
                data={dashboardData}
                lang={lang}
                onRefresh={fetchData}
                onSelectTab={setActiveTab}
              />
            )}

            {activeTab === 'irrigation' && dashboardData && (
              <IrrigationTab 
                parcels={dashboardData.parcels}
                lang={lang}
                onRefresh={fetchData}
              />
            )}

            {activeTab === 'weather' && (
              <WeatherTab 
                forecast={forecast}
                alerts={alerts}
                lang={lang}
                onRefresh={fetchData}
                liveWeather={liveWeather}
                liveWeatherError={liveWeatherError}
                isLiveWeatherLoading={isLiveWeatherLoading}
                onRefreshLiveWeather={refreshLiveWeather}
              />
            )}

            {activeTab === 'crops' && dashboardData && (
              <CropsTab 
                parcels={dashboardData.parcels}
                cropLogs={cropLogs}
                lang={lang}
                onRefresh={fetchData}
              />
            )}

            {activeTab === 'aiDoctor' && (
              <AiDoctorTab 
                diagnostics={diagnostics}
                lang={lang}
                onRefresh={fetchData}
              />
            )}

            {activeTab === 'advice' && (
              <AdviceTab 
                lang={lang}
              />
            )}

            {activeTab === 'reports' && (
              <ReportTab 
                lang={lang}
              />
            )}
            </>
          )}
        </main>
      </div>

    </div>
  );
}

export default App;
