import React, { useState } from 'react';
import { 
  Sprout, 
  Volume2, 
  VolumeX, 
  Wifi, 
  WifiOff, 
  Flame, 
  CloudSun,
  LogOut,
  Menu
} from 'lucide-react';
import type { Language, RhamnaLiveWeather, AuthUser } from '../types';
import { translations } from '../locales/translations';
import { speakText, stopSpeech } from '../services/speech';

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  isOnline: boolean;
  liveWeather: RhamnaLiveWeather | null;
  isLiveWeatherLoading: boolean;
  liveWeatherError: string | null;
  activeAlertCount?: number;
  onSelectTab: (tab: string) => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onLanguageChange,
  isOnline,
  liveWeather,
  isLiveWeatherLoading,
  liveWeatherError,
  onSelectTab,
  currentUser,
  onLogout,
  isSidebarOpen,
  onToggleSidebar
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const t = translations[lang];

  const handleVoiceGuidance = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    let speechMessage = '';

    if (lang === 'fr') {
      speechMessage = `Bienvenue sur Nabta, l'application d'agriculture intelligente pour la région des Rhamna. Aujourd'hui à Ben Guerir, la température est de ${liveWeather?.temperature ?? 'indisponible'} degrés${liveWeather ? ` avec un temps ${liveWeather.condition} et un vent de ${liveWeather.windSpeed} kilomètres par heure` : ''}. Votre économie d'eau moyenne est de 34 pour cent. Deux alertes météorologiques sont en cours. Nous vous recommandons d'arroser cette nuit à partir de 22 heures pour limiter l'évaporation.`;
    } else if (lang === 'darija') {
      speechMessage = `مرحبا بيك في تطبيق نبتة للفلاحة الذكية في إقليم الرحامنة. اليوم في بن جرير الحرارة ${liveWeather?.temperature ?? 'ما متوفراش'} درجة${liveWeather ? ` والجو ${liveWeather.condition} والريح بسرعة ${liveWeather.windSpeed} كيلومتر فالساعة` : ''}. وفرتي 34 في المية ديال الما مقارنة مع السقي العادي.`;
    }

    speakText(speechMessage, lang).then(() => {
      setIsSpeaking(false);
    });
  };

  return (
    <header className="app-header">
      <div className="header-top">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={onToggleSidebar}
          aria-label={lang === 'fr' ? 'Ouvrir le menu' : 'فتح القائمة'}
          aria-expanded={isSidebarOpen}
        >
          <Menu size={22} />
        </button>

        {/* Brand */}
        <div className="brand-wrapper">
          <div className="brand-logo-icon">
            <Sprout size={28} />
          </div>
          <div className="brand-title">
            <div className="brand-name">
              <span>{t.appName}</span>
              <span className="brand-tag">Rhamna Smart Agro</span>
            </div>
            <span className="brand-subtitle">{t.appSubtitle}</span>
          </div>
        </div>

        {/* Live weather summary for Ben Guerir */}
        <button
          type="button"
          className="btn-pill"
          onClick={() => onSelectTab('weather')}
          title={liveWeather ? `Relevé météo à ${liveWeather.observedAt.replace('T', ' ')} · Open-Meteo` : liveWeatherError || 'Consulter la météo de Rhamna'}
          aria-label="Consulter la météo locale de Ben Guerir"
        >
          <CloudSun size={16} className="text-amber-300" />
          {liveWeather ? (
            <>
              <span>Ben Guerir : {liveWeather.temperature}°C</span>
              <span>{liveWeather.condition}</span>
              <span style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Flame size={14} /> ETo {liveWeather.etoMmDay}mm
              </span>
            </>
          ) : (
            <span>{isLiveWeatherLoading ? 'Chargement météo Rhamna...' : 'Météo Rhamna indisponible'}</span>
          )}
        </button>

        {/* Controls */}
        <div className="header-actions">
          {/* Voice Assistant Button */}
          <button 
            className={`btn-pill voice-btn ${isSpeaking ? 'active' : ''}`}
            onClick={handleVoiceGuidance}
            title={t.voiceAssistant}
          >
            {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{isSpeaking ? t.listening : t.voiceAssistant}</span>
          </button>

          {/* Connection Status Badge */}
          <div className="status-badge" title={isOnline ? t.online : t.offline}>
            {isOnline ? (
              <>
                <span className="pulse-dot"></span>
                <Wifi size={14} />
                <span>{lang === 'fr' ? 'LoRa & 4G' : 'متصل'}</span>
              </>
            ) : (
              <>
                <WifiOff size={14} className="text-amber-400" />
                <span>{lang === 'fr' ? 'Hors ligne' : 'أوفلاين'}</span>
              </>
            )}
          </div>

          {/* Language Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.12)', borderRadius: '9999px', padding: '3px' }}>
            <button 
              className={`btn-pill ${lang === 'fr' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 10px', fontSize: '0.78rem' }}
              onClick={() => onLanguageChange('fr')}
            >
              FR
            </button>
            <button 
              className={`btn-pill ${lang === 'darija' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 10px', fontSize: '0.78rem' }}
              onClick={() => onLanguageChange('darija')}
            >
              الدارجة
            </button>
          </div>

          {/* User Profile Chip & Logout */}
          {currentUser && (
            <div className="header-user-chip" title={`${currentUser.name} (${currentUser.role})`}>
              <div className="user-avatar-circle">
                {currentUser.role === 'agriculteur' ? '👨‍🌾' : currentUser.role === 'conseiller' ? '🌾' : '🔬'}
              </div>
              <span style={{ fontWeight: 700, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentUser.name.split(' ')[0]}
              </span>
              <span className="user-role-badge">
                {currentUser.role === 'agriculteur' ? (lang === 'fr' ? 'Fallah' : 'فلاح') : currentUser.role === 'conseiller' ? 'ONCA' : 'UM6P'}
              </span>
              {onLogout && (
                <button
                  type="button"
                  className="header-logout-btn"
                  onClick={onLogout}
                  title={t.logout}
                >
                  <LogOut size={13} />
                  <span>{t.logout}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
