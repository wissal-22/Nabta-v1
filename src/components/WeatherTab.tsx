import React, { useState } from 'react';
import { 
  CloudSun, 
  Wind, 
  Droplet, 
  Sun, 
  Flame, 
  MapPin,
  RefreshCw,
  Send, 
  CheckCircle, 
  MessageSquare, 
  Phone, 
  ShieldAlert 
} from 'lucide-react';
import type { WeatherAlert, ForecastDay, Language, RhamnaLiveWeather } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';

interface WeatherTabProps {
  forecast: ForecastDay[];
  alerts: WeatherAlert[];
  lang: Language;
  onRefresh: () => void;
  liveWeather: RhamnaLiveWeather | null;
  liveWeatherError: string | null;
  isLiveWeatherLoading: boolean;
  onRefreshLiveWeather: () => void;
}

export const WeatherTab: React.FC<WeatherTabProps> = ({
  forecast,
  alerts,
  lang,
  onRefresh,
  liveWeather,
  liveWeatherError,
  isLiveWeatherLoading,
  onRefreshLiveWeather,
}) => {
  const [selectedAlert, setSelectedAlert] = useState<WeatherAlert | null>(null);
  const [targetChannel, setTargetChannel] = useState<'sms' | 'whatsapp' | 'both'>('both');
  const [targetDouar, setTargetDouar] = useState<string>('Tous les douars (Province des Rhamna)');
  const [broadcastSuccess, setBroadcastSuccess] = useState<string | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const t = translations[lang];

  const handleBroadcast = async () => {
    if (!selectedAlert) return;
    try {
      setIsBroadcasting(true);
      const res = await api.broadcastAlertSimulation(selectedAlert.id, targetChannel, targetDouar);
      setBroadcastSuccess(res.message);
      setTimeout(() => {
        setBroadcastSuccess(null);
        setSelectedAlert(null);
        onRefresh();
      }, 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabWeather}</h2>
        <p style={{ fontSize: '0.88rem' }}>
          Données agrométéorologiques de haute précision pour la province des Rhamna, calcul de l'évapotranspiration ETo et diffusion d'alertes par SMS/WhatsApp.
        </p>
      </div>

      <section className="card-section" aria-labelledby="rhamna-live-weather-title" style={{ marginBottom: '28px' }}>
        <div className="section-title-wrap">
          <div className="section-title" id="rhamna-live-weather-title">
            <MapPin size={20} style={{ color: '#047857' }} />
            <span>Météo locale en direct — Ben Guerir, Rhamna</span>
          </div>
          <button
            type="button"
            className="action-btn-secondary"
            onClick={onRefreshLiveWeather}
            disabled={isLiveWeatherLoading}
            style={{ width: 'auto' }}
          >
            <RefreshCw size={15} className={isLiveWeatherLoading ? 'animate-spin' : undefined} />
            <span>Actualiser</span>
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          <div style={{ minHeight: '230px', overflow: 'hidden', borderRadius: 'var(--radius-md)', border: '1px solid #e2e8f0' }}>
            <iframe
              title="Carte de Ben Guerir dans la province de Rhamna"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-8.02%2C32.19%2C-7.89%2C32.29&layer=mapnik&marker=32.238%2C-7.954"
              style={{ width: '100%', height: '230px', border: 0 }}
              loading="lazy"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
            <div>
              <strong style={{ color: '#064e3b', fontSize: '1.05rem' }}>Ben Guerir, province de Rhamna</strong>
              <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '4px' }}>32.238° N, 7.954° O</p>
            </div>
            {isLiveWeatherLoading && <p role="status" style={{ color: '#64748b' }}>Chargement des conditions météo locales...</p>}
            {liveWeatherError && <p role="alert" style={{ color: '#b91c1c', fontSize: '0.85rem' }}>{liveWeatherError}</p>}
            {liveWeather && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <strong style={{ color: '#064e3b', fontSize: '2rem' }}>{liveWeather.temperature}°C</strong>
                  <span style={{ color: '#334155' }}>{liveWeather.condition}</span>
                </div>
                <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', color: '#475569', fontSize: '0.86rem' }}>
                  <span><Droplet size={14} style={{ verticalAlign: 'middle' }} /> Humidité {liveWeather.humidity}%</span>
                  <span><Wind size={14} style={{ verticalAlign: 'middle' }} /> Vent {liveWeather.windSpeed} km/h</span>
                  <span>Ressenti {liveWeather.feelsLike}°C</span>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.75rem' }}>
                  Relevé {liveWeather.observedAt.replace('T', ' ')} · Source : Open-Meteo
                </p>
              </>
            )}
            <a
              href="https://www.openstreetmap.org/?mlat=32.238&mlon=-7.954#map=12/32.238/-7.954"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#047857', fontWeight: 700, fontSize: '0.85rem' }}
            >
              Ouvrir la carte de Rhamna
            </a>
          </div>
        </div>
      </section>

      {/* Current Agro-Weather Station Card uses the same live reading as the map card above. */}
      {liveWeather && (
        <div style={{ 
          background: 'linear-gradient(135deg, #0c3327 0%, #064e3b 60%, #047857 100%)', 
          borderRadius: 'var(--radius-lg)', 
          padding: '28px', 
          color: '#ffffff', 
          marginBottom: '28px',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.78rem', background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: '9999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Station Agrométéo Connectée
                </span>
                <span style={{ fontSize: '0.75rem', color: '#a7f3d0' }}>
                  Relevé {liveWeather.observedAt.replace('T', ' ')} · Open-Meteo
                </span>
              </div>
              <h3 style={{ fontSize: '1.6rem', color: '#ffffff', marginTop: '6px' }}>Ben Guerir Agrométéo (Rhamna)</h3>
              <p style={{ color: '#a7f3d0', fontSize: '0.86rem' }}>
                Coordonnées : 32.238° N, -7.954° O
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ fontSize: '3.4rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {liveWeather.temperature}°C
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fbbf24' }}>
                  {liveWeather.condition}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#e2e8f0' }}>
                  Ressenti {liveWeather.feelsLike}°C &bull; Min: {liveWeather.tempMin}°C / Max: {liveWeather.tempMax}°C
                </div>
              </div>
            </div>
          </div>

          {/* Key Agro Indicators Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Flame size={14} className="text-amber-400" /> Évapotranspiration ETo
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#fbbf24' }}>
                {liveWeather.etoMmDay} mm/j
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Prévision quotidienne FAO</div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Wind size={14} />                                 Vent ({liveWeather.windDirection})
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {liveWeather.windSpeed} km/h
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Rafales {liveWeather.windGusts} km/h</div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Droplet size={14} /> Humidité de l'Air
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {liveWeather.humidity}%
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Pluie max aujourd'hui {liveWeather.rainProbability}%</div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sun size={14} /> Indice UV &amp; Soleil
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                Indice {liveWeather.uvIndex}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Rayonnement {liveWeather.solarRadiation} W/m²</div>
            </div>
          </div>
        </div>
      )}
      {liveWeatherError && (
        <p role="alert" style={{ color: '#b91c1c', marginBottom: '28px' }}>
          La station agrométéo ne peut pas afficher les conditions : {liveWeatherError}
        </p>
      )}

      {/* Active Regional Weather Alerts & Broadcast Section */}
      <div className="card-section">
        <div className="section-title-wrap">
          <div className="section-title">
            <ShieldAlert size={20} style={{ color: '#dc2626' }} />
            <span>Alertes Agrométéorologiques Actives (Rhamna)</span>
          </div>
          <span className="kpi-tag" style={{ background: '#fef2f2', color: '#991b1b' }}>
            Diffusion SMS / WhatsApp
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {alerts.map((alert) => (
            <div 
              key={alert.id}
              style={{
                border: alert.severity === 'danger' ? '1px solid #f87171' : '1px solid #fed7aa',
                background: alert.severity === 'danger' ? '#fff5f5' : '#fffaf5',
                borderRadius: 'var(--radius-md)',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{ 
                    fontSize: '0.72rem', 
                    fontWeight: 800, 
                    padding: '3px 8px', 
                    borderRadius: '4px',
                    background: alert.severity === 'danger' ? '#ef4444' : '#f97316',
                    color: '#ffffff',
                    textTransform: 'uppercase'
                  }}>
                    {alert.alert_type === 'canicule_chergui' ? 'Chergui & Canicule' : alert.alert_type}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {alert.sms_sent && (
                      <span style={{ fontSize: '0.72rem', background: '#dcfce7', color: '#166534', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                        SMS OK
                      </span>
                    )}
                    {alert.whatsapp_sent && (
                      <span style={{ fontSize: '0.72rem', background: '#dcfce7', color: '#166534', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                        WhatsApp OK
                      </span>
                    )}
                  </div>
                </div>

                <h4 style={{ color: '#991b1b', fontSize: '1.05rem', marginBottom: '6px' }}>
                  {lang === 'fr' ? alert.title : (alert.title_ar || alert.title)}
                </h4>

                <p style={{ fontSize: '0.84rem', color: '#451a03', marginBottom: '10px' }}>
                  {lang === 'fr' ? alert.description : (alert.description_ar || alert.description)}
                </p>

                <div style={{ background: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '6px', fontSize: '0.82rem', color: '#1e293b', marginBottom: '14px', borderLeft: '3px solid #dc2626' }}>
                  <strong>Conseil technique :</strong> {lang === 'fr' ? alert.recommended_action : (alert.recommended_action_ar || alert.recommended_action)}
                </div>
              </div>

              <button 
                className="action-btn-primary" 
                style={{ background: 'linear-gradient(135deg, #b91c1c, #991b1b)', padding: '8px 14px', fontSize: '0.84rem' }}
                onClick={() => setSelectedAlert(alert)}
              >
                <Send size={14} />
                <span>Diffuser l'alerte aux agriculteurs du Douar</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Day Agro-Weather Forecast */}
      <div className="card-section">
        <div className="section-title-wrap">
          <div className="section-title">
            <CloudSun size={20} style={{ color: '#047857' }} />
            <span>Prévisions Agrométéo 7 Jours &amp; Risque Hydrique</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Province des Rhamna
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '10px 14px' }}>Jour</th>
                <th style={{ padding: '10px 14px' }}>Températures</th>
                <th style={{ padding: '10px 14px' }}>Conditions</th>
                <th style={{ padding: '10px 14px' }}>Vent</th>
                <th style={{ padding: '10px 14px' }}>ETo (mm/j)</th>
                <th style={{ padding: '10px 14px' }}>Risque Hydrique</th>
              </tr>
            </thead>
            <tbody>
              {forecast.map((day, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', background: idx === 0 ? '#f0fdf4' : 'transparent' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0f172a' }}>
                    {day.day} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 400 }}>({day.date})</span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ fontWeight: 800, color: '#dc2626', fontFamily: 'var(--font-mono)' }}>{day.temp_max}°C</span>
                    <span style={{ color: '#64748b', fontSize: '0.8rem', marginLeft: '6px' }}>/ {day.temp_min}°C</span>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#334155' }}>
                    {day.condition}
                  </td>
                  <td style={{ padding: '12px 14px', color: '#475569' }}>
                    {day.wind_kmh} km/h
                  </td>
                  <td style={{ padding: '12px 14px', fontWeight: 700, color: '#d97706', fontFamily: 'var(--font-mono)' }}>
                    {day.eto_mm} mm
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      padding: '3px 8px', 
                      borderRadius: '9999px',
                      background: day.irrigation_risk.includes('Élevé') ? '#fee2e2' : '#ecfdf5',
                      color: day.irrigation_risk.includes('Élevé') ? '#991b1b' : '#065f46'
                    }}>
                      {day.irrigation_risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Broadcast Modal Simulator */}
      {selectedAlert && (
        <div className="modal-overlay" onClick={() => setSelectedAlert(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Send size={18} /> Diffuser l'alerte météo aux agriculteurs
              </h3>
              <button onClick={() => setSelectedAlert(null)} style={{ fontSize: '1.2rem', color: '#64748b' }}>
                &times;
              </button>
            </div>

            {broadcastSuccess ? (
              <div style={{ textAlign: 'center', padding: '24px' }}>
                <CheckCircle size={48} style={{ color: '#16a34a', margin: '0 auto 14px' }} />
                <h4 style={{ fontSize: '1.1rem', color: '#166534', marginBottom: '8px' }}>Diffusion Réussie !</h4>
                <p style={{ color: '#475569', fontSize: '0.88rem' }}>{broadcastSuccess}</p>
              </div>
            ) : (
              <div>
                <div style={{ background: '#fef2f2', padding: '14px', borderRadius: '8px', marginBottom: '18px', borderLeft: '4px solid #ef4444' }}>
                  <div style={{ fontWeight: 700, color: '#991b1b', marginBottom: '4px' }}>{selectedAlert.title}</div>
                  <div style={{ fontSize: '0.82rem', color: '#7f1d1d' }}>{selectedAlert.recommended_action}</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Canal de transmission</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    <button
                      type="button"
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: targetChannel === 'sms' ? '2px solid #064e3b' : '1px solid #cbd5e1',
                        background: targetChannel === 'sms' ? '#ecfdf5' : '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer'
                      }}
                      onClick={() => setTargetChannel('sms')}
                    >
                      <Phone size={14} style={{ display: 'inline', marginRight: '4px' }} /> SMS Direct
                    </button>

                    <button
                      type="button"
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: targetChannel === 'whatsapp' ? '2px solid #064e3b' : '1px solid #cbd5e1',
                        background: targetChannel === 'whatsapp' ? '#ecfdf5' : '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer'
                      }}
                      onClick={() => setTargetChannel('whatsapp')}
                    >
                      <MessageSquare size={14} style={{ display: 'inline', marginRight: '4px' }} /> WhatsApp
                    </button>

                    <button
                      type="button"
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: targetChannel === 'both' ? '2px solid #064e3b' : '1px solid #cbd5e1',
                        background: targetChannel === 'both' ? '#ecfdf5' : '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer'
                      }}
                      onClick={() => setTargetChannel('both')}
                    >
                      SMS &amp; WhatsApp
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Cible géographique / Douars</label>
                  <select value={targetDouar} onChange={e => setTargetDouar(e.target.value)}>
                    <option value="Tous les douars (Province des Rhamna)">Tous les agriculteurs enregistrés (580 fellahs)</option>
                    <option value="Ben Guerir">Douars de Ben Guerir (280 fellahs)</option>
                    <option value="Skhour Rhamna">Douars de Skhour Rhamna (142 fellahs)</option>
                    <option value="Bouchane">Douars de Bouchane (95 fellahs)</option>
                    <option value="Labrikiyne">Douars de Labrikiyne (64 fellahs)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                  <button 
                    type="button" 
                    className="action-btn-secondary" 
                    onClick={() => setSelectedAlert(null)}
                  >
                    Annuler
                  </button>
                  <button 
                    type="button" 
                    className="action-btn-primary" 
                    style={{ width: 'auto', background: 'linear-gradient(135deg, #dc2626, #b91c1c)' }}
                    onClick={handleBroadcast}
                    disabled={isBroadcasting}
                  >
                    {isBroadcasting ? 'Envoi en cours...' : 'Lancer la diffusion'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
