import React, { useState, useEffect } from 'react';
import { 
  Sprout, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  Droplets, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  ArrowRight, 
  RefreshCw, 
  MapPin, 
  Wifi,
  Radio,
  ChevronRight,
  Sun
} from 'lucide-react';
import type { Language, AuthUser } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';
import { speakText, stopSpeech } from '../services/speech';

// High-resolution generated photography assets
import heroFarmImg from '../assets/hero-farm.jpg';
import agronomistImg from '../assets/agronomist.jpg';
import smartSensorImg from '../assets/smart-sensor.jpg';

interface LoginPageProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  lang,
  onLanguageChange,
  onLoginSuccess,
}) => {
  const t = translations[lang];

  const [identifier, setIdentifier] = useState('haj.miloud@nabta.ma');
  const [password, setPassword] = useState('nabta2026');
  const [selectedRole, setSelectedRole] = useState<AuthUser['role']>('agriculteur');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activePhoto, setActivePhoto] = useState<number>(0);
  const [demoUsers, setDemoUsers] = useState<AuthUser[]>([]);

  // Photos and narratives for the photo showcase
  const photos = [
    {
      img: heroFarmImg,
      tag: lang === 'fr' ? 'Agriculture de Précision' : 'فلاحة ذكية ومضبوطة',
      title: lang === 'fr' ? 'Parcelles d’oliviers & céréales sous surveillance hydrique' : 'ضيعات الزيتون والقمح مراقبة بالسقي العصري',
      subtitle: lang === 'fr' ? 'Bassin versant des Rhamna & Ben Guerir • Économie ciblée de 34%' : 'حوض الرحامنة وبن جرير • اقتصاد 34% ديال الما',
      badge: '💧 -34.7% Éco. Eau',
    },
    {
      img: agronomistImg,
      tag: lang === 'fr' ? 'Accompagnement Terrain' : 'الإرشاد والمرافقة فالحقل',
      title: lang === 'fr' ? 'Partenariat avec l’ONCA & la Chaire Eau UM6P' : 'شراكة مع المكتب الوطني للاستشارة الفلاحية وجامعة UM6P',
      subtitle: lang === 'fr' ? 'Diagnostics maladies foliaires par IA & recommandations agronomiques' : 'تشخيص أمراض الأوراق بالذكاء الاصطناعي وتوجيه الفلاحين',
      badge: '🔬 IA & Agronomie',
    },
    {
      img: smartSensorImg,
      tag: lang === 'fr' ? 'Sondes Connectées LoRa' : 'سونضات الرطوبة اللاسلكية',
      title: lang === 'fr' ? 'Télémétrie en temps réel aux racines à 20cm et 40cm' : 'قياس مباشر لرطوبة الجذور فعمق 20 و 40 سنتيم',
      subtitle: lang === 'fr' ? 'Détection anticipée du stress hydrique lors des épisodes de Chergui' : 'تنبيه مبكر قبل ما ينشف الجدر مع صهد رياح الشرقي',
      badge: '📡 Réseau LoRaWAN',
    },
  ];

  // Load demo accounts
  useEffect(() => {
    api.getDemoUsers().then(users => {
      setDemoUsers(users);
    }).catch(err => console.warn('Could not load demo users:', err));
  }, []);

  // Auto-rotate photos every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePhoto((prev) => (prev + 1) % photos.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [photos.length]);

  // Voice Greeting
  const handleVoiceWelcome = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    let speechMessage = '';
    if (lang === 'fr') {
      speechMessage = "Bienvenue sur Nabta, la plateforme d'irrigation intelligente pour la province des Rhamna. Connectez-vous avec votre compte ou cliquez sur l'un des profils démo pour accéder au tableau de bord.";
    } else if (lang === 'darija') {
      speechMessage = "مرحبا بيك في تطبيق نبتة للسقي الذكي بإقليم الرحامنة. دخل بالنمرة ديال التيليفون ولا كليكي على حساب تجريبي باش تشوف الضيعة ديالك.";
    } else {
      speechMessage = "أهلاً بكم في منصة نبتة للري الذكي بإقليم الرحامنة. يرجى تسجيل الدخول أو اختيار أحد الحسابات التجريبية لاستعراض لوحة التحكم.";
    }

    speakText(speechMessage, lang).then(() => {
      setIsSpeaking(false);
    });
  };

  // Submit login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(lang === 'fr' ? 'Veuillez saisir votre identifiant' : 'عفاك دخل النمرة ولا الإيميل');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const user = await api.login(identifier.trim(), password, selectedRole);
      
      if (rememberMe) {
        localStorage.setItem('nabta_auth_user', JSON.stringify(user));
      }

      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || 'Identifiant ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  // Quick select a demo role
  const handleSelectRole = (roleUser: AuthUser) => {
    setIdentifier(roleUser.email || roleUser.phone || '');
    setPassword('nabta2026');
    setSelectedRole(roleUser.role);
    setError(null);
    // Instant smooth log-in for fast testing
    setLoading(true);
    setTimeout(() => {
      if (rememberMe) {
        localStorage.setItem('nabta_auth_user', JSON.stringify(roleUser));
      }
      onLoginSuccess(roleUser);
      setLoading(false);
    }, 400);
  };

  const isRtl = lang === 'darija';

  return (
    <div className="login-master-screen" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Top Floating Bar for Language & Voice */}
      <div className="login-top-bar">
        <div className="login-top-brand">
          <div className="brand-logo-icon mini">
            <Sprout size={20} />
          </div>
          <div>
            <span className="login-brand-text">نبتة &bull; Nabta</span>
            <span className="login-brand-region">Province des Rhamna</span>
          </div>
        </div>

        <div className="login-top-actions">
          {/* Voice button */}
          <button 
            type="button"
            className={`btn-pill voice-btn ${isSpeaking ? 'active' : ''}`}
            onClick={handleVoiceWelcome}
            title={t.welcomeVoice}
          >
            {isSpeaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{isSpeaking ? t.listening : t.welcomeVoice}</span>
          </button>

          {/* Language Switcher */}
          <div className="login-lang-pills">
            <button 
              type="button"
              className={`login-lang-btn ${lang === 'fr' ? 'active' : ''}`}
              onClick={() => onLanguageChange('fr')}
            >
              FR
            </button>
            <button 
              type="button"
              className={`login-lang-btn ${lang === 'darija' ? 'active' : ''}`}
              onClick={() => onLanguageChange('darija')}
            >
              الدارجة
            </button>
          </div>
        </div>
      </div>

      <div className="login-container">
        {/* Left Column: Interactive Photo Showcase */}
        <div className="login-photo-column">
          <div className="photo-carousel-wrapper">
            {photos.map((item, index) => (
              <div 
                key={index} 
                className={`photo-slide ${activePhoto === index ? 'active' : ''}`}
                style={{ backgroundImage: `url(${item.img})` }}
              >
                {/* Visual dark overlay gradient for readability */}
                <div className="photo-slide-overlay" />

                {/* Overlaid Badges */}
                <div className="photo-slide-top">
                  <div className="photo-tag-pill">
                    <Sparkles size={14} />
                    <span>{item.tag}</span>
                  </div>
                  <div className="photo-stat-chip">
                    <span>{item.badge}</span>
                  </div>
                </div>

                {/* Bottom Card Content */}
                <div className="photo-slide-bottom">
                  <div className="photo-location-pill">
                    <MapPin size={13} />
                    <span>Ben Guerir &bull; Sidi Bou Othmane &bull; Skhour Rhamna</span>
                  </div>
                  <h2 className="photo-slide-title">{item.title}</h2>
                  <p className="photo-slide-desc">{item.subtitle}</p>

                  {/* Indicators / Progress bars */}
                  <div className="photo-indicators">
                    {photos.map((_, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        className={`photo-dot ${activePhoto === pIdx ? 'active' : ''}`}
                        onClick={() => setActivePhoto(pIdx)}
                        aria-label={`Photo ${pIdx + 1}`}
                      >
                        <span className="dot-fill" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Metrics Strip below photo */}
          <div className="photo-metrics-strip">
            <div className="metric-pill">
              <Droplets size={16} className="text-emerald-400" />
              <div>
                <strong>-34.7%</strong>
                <span>{t.waterStat}</span>
              </div>
            </div>
            <div className="metric-pill">
              <Radio size={16} className="text-amber-400" />
              <div>
                <strong>LoRaWAN</strong>
                <span>Sondes Sol 40cm</span>
              </div>
            </div>
            <div className="metric-pill">
              <Sun size={16} className="text-sky-400" />
              <div>
                <strong>ETo Penman</strong>
                <span>Prévisions Chergui</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Smart Login Form */}
        <div className="login-form-column">
          <div className="login-form-card">
            {/* Header */}
            <div className="form-card-header">
              <div className="brand-badge-main">
                <Sprout size={32} className="text-emerald-500" />
              </div>
              <h1 className="form-card-title">{t.loginTitle}</h1>
              <p className="form-card-subtitle">{t.loginSubtitle}</p>
            </div>

            {/* Quick 1-Click Role Login Selector */}
            <div className="quick-roles-container">
              <div className="quick-roles-header">
                <Sparkles size={14} className="text-amber-400" />
                <span>{t.quickRoleTitle}</span>
              </div>
              
              <div className="quick-roles-grid">
                {/* Farmer Haj Miloud */}
                <button
                  type="button"
                  className={`role-card-btn ${identifier.includes('miloud') ? 'selected' : ''}`}
                  onClick={() => handleSelectRole(demoUsers[0] || {
                    id: 1,
                    name: 'Haj Miloud Ben Salem',
                    email: 'haj.miloud@nabta.ma',
                    role: 'agriculteur',
                    phone: '0661234567',
                    douar: 'Douar Sidi Bou Othmane (Rhamna)'
                  })}
                >
                  <div className="role-avatar-icon farmer">👨‍🌾</div>
                  <div className="role-info">
                    <span className="role-name">Haj Miloud</span>
                    <span className="role-type">{t.roleFarmer}</span>
                    <span className="role-douar">Sidi Bou Othmane</span>
                  </div>
                  <ChevronRight size={16} className="role-arrow" />
                </button>

                {/* ONCA Advisor Samir */}
                <button
                  type="button"
                  className={`role-card-btn ${identifier.includes('samir') ? 'selected' : ''}`}
                  onClick={() => handleSelectRole(demoUsers[1] || {
                    id: 2,
                    name: 'Ing. Samir El Amrani',
                    email: 'samir.onca@nabta.ma',
                    role: 'conseiller',
                    phone: '0662345678',
                    douar: 'Centre ONCA Ben Guerir'
                  })}
                >
                  <div className="role-avatar-icon advisor">🌾</div>
                  <div className="role-info">
                    <span className="role-name">Ing. Samir</span>
                    <span className="role-type">{t.roleAdvisor}</span>
                    <span className="role-douar">ONCA Rhamna</span>
                  </div>
                  <ChevronRight size={16} className="role-arrow" />
                </button>

                {/* UM6P Researcher Fatima */}
                <button
                  type="button"
                  className={`role-card-btn ${identifier.includes('fatima') ? 'selected' : ''}`}
                  onClick={() => handleSelectRole(demoUsers[2] || {
                    id: 3,
                    name: 'Dr. Fatima-Zahra Alami',
                    email: 'fatima.um6p@nabta.ma',
                    role: 'chercheur',
                    phone: '0663456789',
                    douar: 'Chaire Eau & Agronomie UM6P'
                  })}
                >
                  <div className="role-avatar-icon researcher">🔬</div>
                  <div className="role-info">
                    <span className="role-name">Dr. Fatima-Zahra</span>
                    <span className="role-type">{t.roleResearcher}</span>
                    <span className="role-douar">UM6P Ben Guerir</span>
                  </div>
                  <ChevronRight size={16} className="role-arrow" />
                </button>
              </div>
            </div>

            <div className="divider-text">
              <span>{lang === 'fr' ? 'OU AVEC VOS IDENTIFIANTS' : 'أو بالمعلومات ديالك'}</span>
            </div>

            {/* Error banner if any */}
            {error && (
              <div className="form-error-banner">
                <span>{error}</span>
              </div>
            )}

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} className="login-form">
              <div className="input-group">
                <label className="input-label" htmlFor="login-role">{t.roleLabel}</label>
                <select
                  id="login-role"
                  className="form-input"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as AuthUser['role'])}
                  required
                >
                  <option value="agriculteur">{t.roleFarmer}</option>
                  <option value="conseiller">{t.roleAdvisor}</option>
                  <option value="chercheur">{t.roleResearcher}</option>
                  <option value="admin">{t.roleAdmin}</option>
                </select>
              </div>

              {/* Identifier Input */}
              <div className="input-group">
                <label className="input-label" htmlFor="login-identifier">
                  {t.identifierLabel}
                </label>
                <div className="input-field-wrapper">
                  <User size={18} className="field-icon" />
                  <input
                    id="login-identifier"
                    type="text"
                    className="form-input"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t.identifierPlaceholder}
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="input-group">
                <div className="label-row">
                  <label className="input-label" htmlFor="login-password">
                    {t.passwordLabel}
                  </label>
                  <button 
                    type="button" 
                    className="forgot-link" 
                    onClick={() => alert(lang === 'fr' ? 'Mot de passe démo : "nabta2026"' : 'الموت دو باس التجريبي هو: nabta2026')}
                  >
                    {t.forgotPassword}
                  </button>
                </div>
                <div className="input-field-wrapper">
                  <Lock size={18} className="field-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember me & offline sync note */}
              <div className="form-aux-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>{t.rememberMe}</span>
                </label>
                <div className="offline-pill" title="Connexion fonctionnelle même sans réseau 4G">
                  <Wifi size={13} />
                  <span>LoRa & Hors-ligne</span>
                </div>
              </div>

              {/* Main Submit Button */}
              <button 
                type="submit" 
                className="login-submit-btn" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    <span>{t.loggingIn}</span>
                  </>
                ) : (
                  <>
                    <span>{t.loginButton}</span>
                    {isRtl ? <ArrowRight size={18} style={{ transform: 'rotate(180deg)' }} /> : <ArrowRight size={18} />}
                  </>
                )}
              </button>
            </form>

            {/* Direct Guest Access */}
            <div className="guest-action-wrapper">
              <button 
                type="button"
                className="guest-login-btn"
                onClick={() => {
                  const guestUser: AuthUser = {
                    id: 99,
                    name: 'Visiteur Ben Guerir',
                    email: 'visiteur@nabta.ma',
                    role: 'agriculteur',
                    douar: 'Province des Rhamna',
                  };
                  onLoginSuccess(guestUser);
                }}
              >
                <span>{t.guestMode}</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
