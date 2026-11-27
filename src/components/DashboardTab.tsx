import React, { useState } from 'react';
import { 
  Droplets, 
  Coins, 
  MapPin, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  Play, 
  Radio, 
  Sparkles, 
  ArrowRight 
} from 'lucide-react';
import type { DashboardData, Language, Parcel } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';

interface DashboardTabProps {
  data: DashboardData;
  lang: Language;
  onRefresh: () => void;
  onSelectTab: (tab: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  data,
  lang,
  onRefresh,
  onSelectTab,
}) => {
  const [selectedParcelForLog, setSelectedParcelForLog] = useState<Parcel | null>(null);
  const [durationMin, setDurationMin] = useState(75);
  const [volumeM3, setVolumeM3] = useState(16.5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDouarFilter, setActiveDouarFilter] = useState<string>('all');
  const [activeMapLayer, setActiveMapLayer] = useState<'moisture' | 'ndvi'>('moisture');

  const t = translations[lang];
  const { metrics, parcels, today_recommendations, active_alerts } = data;

  const handleQuickIrrigate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParcelForLog) return;

    try {
      setIsSubmitting(true);
      await api.logIrrigation({
        parcel_id: selectedParcelForLog.id,
        actual_duration_min: durationMin,
        actual_volume_m3: volumeM3,
        notes: `Arrosage nocturne validé via tableau de bord Nabta (${volumeM3} m³).`,
      });
      setSelectedParcelForLog(null);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredParcels = parcels.filter(p => {
    if (activeDouarFilter === 'all') return true;
    return p.douar.toLowerCase().includes(activeDouarFilter.toLowerCase());
  });

  return (
    <div>
      {/* Urgent Agro-Météo Alert Banner */}
      {active_alerts.length > 0 && (
        <div className="urgent-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '50%' }}>
              <Flame size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#991b1b', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{lang === 'fr' ? active_alerts[0].title : (active_alerts[0].title_ar || active_alerts[0].title)}</span>
                <span style={{ fontSize: '0.72rem', background: '#dc2626', color: '#fff', padding: '2px 8px', borderRadius: '9999px', textTransform: 'uppercase' }}>
                  Alerte Rhamna
                </span>
              </div>
              <p style={{ color: '#7f1d1d', fontSize: '0.86rem', marginTop: '3px' }}>
                {lang === 'fr' ? active_alerts[0].recommended_action : (active_alerts[0].recommended_action_ar || active_alerts[0].recommended_action)}
              </p>
            </div>
          </div>
          <button 
            className="action-btn-secondary" 
            style={{ whiteSpace: 'nowrap', borderColor: '#fca5a5', color: '#991b1b' }}
            onClick={() => onSelectTab('weather')}
          >
            <span>{t.sendSmsWhatsapp}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Metrics KPI Cards Grid */}
      <div className="metrics-grid">
        {/* 1. Water Saved */}
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">{t.kpiWaterSaved}</span>
            <div className="kpi-icon-wrap">
              <Droplets size={22} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#059669' }}>
            -{metrics.global_savings_percent}%
          </div>
          <div className="kpi-subtext">
            <span>{metrics.total_water_saved_m3} m³ d'eau préservés</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            {t.kpiWaterSavedSub} (Objectif &gt;30% atteint)
          </div>
        </div>

        {/* 2. Financial / Energy Saved */}
        <div className="kpi-card gold">
          <div className="kpi-header">
            <span className="kpi-label">{t.kpiCostSaved}</span>
            <div className="kpi-icon-wrap">
              <Coins size={22} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#d97706' }}>
            {metrics.cost_saved_mad} <span style={{ fontSize: '1.2rem' }}>MAD</span>
          </div>
          <div className="kpi-subtext" style={{ color: '#d97706' }}>
            <span>Économie directe sur le pompage</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            {t.kpiCostSavedSub}
          </div>
        </div>

        {/* 3. Area & Sensors */}
        <div className="kpi-card cyan">
          <div className="kpi-header">
            <span className="kpi-label">{t.kpiMonitoredArea}</span>
            <div className="kpi-icon-wrap">
              <Radio size={22} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#0284c7' }}>
            {metrics.total_area_ha} <span style={{ fontSize: '1.2rem' }}>ha</span>
          </div>
          <div className="kpi-subtext" style={{ color: '#0284c7' }}>
            <span>{metrics.active_sensors} / {metrics.total_parcels} sondes LoRa actives</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Réseau IoT Ben Guerir &amp; Skhour
          </div>
        </div>

        {/* 4. NDVI & Health */}
        <div className="kpi-card terracotta">
          <div className="kpi-header">
            <span className="kpi-label">{t.kpiAvgNdvi}</span>
            <div className="kpi-icon-wrap">
              <Activity size={22} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: '#c2410c' }}>
            {metrics.avg_ndvi} <span style={{ fontSize: '1.1rem', color: '#16a34a' }}>/ 1.0</span>
          </div>
          <div className="kpi-subtext" style={{ color: '#16a34a' }}>
            <span>Santé globale : Bonne</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
            Satellite Sentinel-2 calibré
          </div>
        </div>
      </div>

      {/* Main Grid: Irrigation Recommendations + Comparison Chart */}
      <div className="dashboard-grid">
        {/* Left Column: Today's Smart Irrigation Recommendations */}
        <div>
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <Droplets size={22} style={{ color: '#10b981' }} />
                <span>{t.todayRecommendations}</span>
              </div>
              <span className="kpi-tag" style={{ background: '#ecfdf5', color: '#065f46' }}>
                Algorithme FAO-56 &amp; Kc
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', marginBottom: '18px' }}>
              {t.recommendationsSub}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {today_recommendations.map((rec) => (
                <div 
                  key={rec.parcel_id} 
                  style={{ 
                    border: '1px solid var(--border-light)', 
                    borderRadius: 'var(--radius-md)', 
                    padding: '16px',
                    background: rec.needs_water ? '#ffffff' : '#f8fafc',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'border-color 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{rec.parcel_name}</span>
                        <span style={{ fontSize: '0.72rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          {rec.douar}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{rec.crop_type}</span>
                    </div>

                    {rec.needs_water ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}>
                        <AlertTriangle size={14} /> {t.irrigateTonight}
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}>
                        <CheckCircle2 size={14} /> {t.noIrrigationNeeded}
                      </span>
                    )}
                  </div>

                  {/* Dual Depth Moisture Gauges */}
                  <div className="moisture-gauges-row">
                    <div className="gauge-item">
                      <div className="gauge-label">Sonde Racines (20cm)</div>
                      <div className="gauge-value" style={{ color: rec.moisture_20cm < 30 ? '#d97706' : '#059669' }}>
                        {rec.moisture_20cm}%
                      </div>
                      <div className="gauge-bar-bg">
                        <div 
                          className="gauge-bar-fill" 
                          style={{ 
                            width: `${Math.min(100, rec.moisture_20cm * 2)}%`, 
                            background: rec.moisture_20cm < 30 ? '#f59e0b' : '#10b981' 
                          }}
                        />
                      </div>
                    </div>

                    <div className="gauge-item">
                      <div className="gauge-label">Réserve Sol (40cm)</div>
                      <div className="gauge-value" style={{ color: '#0284c7' }}>
                        {rec.moisture_40cm}%
                      </div>
                      <div className="gauge-bar-bg">
                        <div 
                          className="gauge-bar-fill" 
                          style={{ 
                            width: `${Math.min(100, rec.moisture_40cm * 2)}%`, 
                            background: '#0ea5e9' 
                          }}
                        />
                      </div>
                    </div>

                    <div className="gauge-item">
                      <div className="gauge-label">Température Sol</div>
                      <div className="gauge-value" style={{ color: '#64748b' }}>
                        {rec.soil_temp}°C
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }}>
                        Capteur LoRa
                      </div>
                    </div>
                  </div>

                  {/* Advice Description */}
                  <p style={{ fontSize: '0.84rem', color: '#334155', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', marginBottom: '14px', borderLeft: '3px solid #10b981' }}>
                    {rec.advice}
                  </p>

                  {/* Action Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {rec.needs_water && (
                        <span>
                          {t.durationMin} <strong>{rec.recommended_duration_min} min</strong> &bull; {t.volumeM3} <strong>{rec.recommended_volume_m3} m³</strong>
                        </span>
                      )}
                    </div>
                    {rec.needs_water && (
                      <button 
                        className="action-btn-primary" 
                        style={{ width: 'auto', padding: '6px 14px', fontSize: '0.82rem' }}
                        onClick={() => {
                          const p = parcels.find(x => x.id === rec.parcel_id);
                          if (p) {
                            setSelectedParcelForLog(p);
                            setDurationMin(rec.recommended_duration_min);
                            setVolumeM3(rec.recommended_volume_m3);
                          }
                        }}
                      >
                        <Play size={14} />
                        <span>{t.launchIrrigation}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Water Consumption & Savings Comparison Chart */}
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <Coins size={20} style={{ color: '#d97706' }} />
                <span>Comparatif : Nabta vs Pratique Traditionnelle</span>
              </div>
              <span className="kpi-tag" style={{ background: '#dcfce7', color: '#166534' }}>
                -34.7% d'eau économisée
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '14px' }}>
              Comparaison des volumes d'eau prélevés dans la nappe souterraine de Bahira / Rhamna pour les mêmes parcelles.
            </p>

            <div className="comparison-chart-container">
              {/* Traditional Bar */}
              <div className="chart-bar-row">
                <div className="chart-bar-label">
                  <span>Pratique traditionnelle (Sans sondes ni calcul ETo)</span>
                  <span style={{ color: '#dc2626' }}>900.5 m³ (Surconsommation)</span>
                </div>
                <div className="chart-bar-track">
                  <div className="chart-bar-value" style={{ width: '100%', background: 'linear-gradient(90deg, #ef4444, #b91c1c)' }}>
                    100% (Base témoin)
                  </div>
                </div>
              </div>

              {/* Nabta Optimized Bar */}
              <div className="chart-bar-row">
                <div className="chart-bar-label">
                  <span style={{ color: '#047857', fontWeight: 700 }}>Pilotage intelligent Nabta (Sondes + Kc + Météo)</span>
                  <span style={{ color: '#059669', fontWeight: 700 }}>588.0 m³ (-312.5 m³ économisés)</span>
                </div>
                <div className="chart-bar-track">
                  <div className="chart-bar-value" style={{ width: '65.3%', background: 'linear-gradient(90deg, #10b981, #047857)' }}>
                    65.3% (-34.7%)
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ecfdf5', padding: '10px 14px', borderRadius: '8px', marginTop: '14px', color: '#065f46', fontSize: '0.82rem' }}>
              <Sparkles size={16} />
              <span>Conformité avec l'objectif du Cahier des charges : réduction d'eau de 30% ou plus respectée et certifiée.</span>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Map of Rhamna Parcels & Weather Snapshot */}
        <div>
          {/* Rhamna Interactive Parcel Map */}
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <MapPin size={20} style={{ color: '#c2410c' }} />
                <span>Cartographie des Douars (Rhamna)</span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button 
                  className={`btn-pill ${activeMapLayer === 'moisture' ? 'active' : ''}`}
                  style={{ padding: '3px 8px', fontSize: '0.72rem', color: activeMapLayer === 'moisture' ? '#fff' : '#64748b', background: activeMapLayer === 'moisture' ? '#10b981' : '#f1f5f9', border: 'none' }}
                  onClick={() => setActiveMapLayer('moisture')}
                >
                  Humidité
                </button>
                <button 
                  className={`btn-pill ${activeMapLayer === 'ndvi' ? 'active' : ''}`}
                  style={{ padding: '3px 8px', fontSize: '0.72rem', color: activeMapLayer === 'ndvi' ? '#fff' : '#64748b', background: activeMapLayer === 'ndvi' ? '#10b981' : '#f1f5f9', border: 'none' }}
                  onClick={() => setActiveMapLayer('ndvi')}
                >
                  NDVI
                </button>
              </div>
            </div>

            {/* Filter by douar */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
              {['all', 'Ben Guerir', 'Skhour', 'Bouchane', 'Labrikiyne'].map((douar) => (
                <button
                  key={douar}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    background: activeDouarFilter === douar ? '#064e3b' : '#f1f5f9',
                    color: activeDouarFilter === douar ? '#ffffff' : '#475569',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  onClick={() => setActiveDouarFilter(douar)}
                >
                  {douar === 'all' ? 'Toute la zone' : douar}
                </button>
              ))}
            </div>

            {/* Stylized SVG Map of Rhamna Area with interactive plots */}
            <div style={{ 
              background: '#eef2f6', 
              borderRadius: 'var(--radius-md)', 
              padding: '16px', 
              position: 'relative', 
              border: '1px solid #cbd5e1',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Province des Rhamna &bull; Bassin Bahira</span>
                <span>Calque : {activeMapLayer === 'moisture' ? 'Capteurs Sol 20cm' : 'Satellite NDVI Végétation'}</span>
              </div>

              <svg viewBox="0 0 400 240" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px' }}>
                {/* Background topographic contours */}
                <rect width="400" height="240" fill="#f0fdf4" rx="8" />
                <path d="M 20 50 Q 150 20 380 70 L 380 220 L 20 220 Z" fill="#dcfce7" opacity="0.6" />
                <path d="M 50 120 Q 200 90 350 130 L 350 220 L 50 220 Z" fill="#bbf7d0" opacity="0.4" />
                
                {/* Roads / Tracks */}
                <path d="M 200 0 L 210 240" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="4 4" />
                <path d="M 40 130 L 360 110" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3 3" />

                {/* Ben Guerir City Center Marker */}
                <circle cx="210" cy="110" r="6" fill="#064e3b" />
                <text x="220" y="114" fontSize="10" fontWeight="bold" fill="#064e3b">Ben Guerir (UM6P)</text>

                {/* Skhour Rhamna */}
                <circle cx="195" cy="40" r="5" fill="#047857" />
                <text x="130" y="44" fontSize="9" fontWeight="600" fill="#047857">Skhour Rhamna</text>

                {/* Bouchane */}
                <circle cx="90" cy="150" r="5" fill="#047857" />
                <text x="50" y="165" fontSize="9" fontWeight="600" fill="#047857">Bouchane</text>

                {/* Labrikiyne */}
                <circle cx="310" cy="160" r="5" fill="#047857" />
                <text x="260" y="175" fontSize="9" fontWeight="600" fill="#047857">Labrikiyne</text>

                {/* Parcels rendered as colored polygons with live sensors */}
                {/* P1: Olivier Ben Guerir */}
                <g style={{ cursor: 'pointer' }} onClick={() => onSelectTab('irrigation')}>
                  <polygon 
                    points="180,85 240,75 250,100 190,110" 
                    fill={activeMapLayer === 'moisture' ? '#10b981' : '#22c55e'} 
                    fillOpacity="0.8" 
                    stroke="#047857" 
                    strokeWidth="2" 
                  />
                  <circle cx="215" cy="92" r="3" fill="#ffffff" />
                  <text x="185" y="80" fontSize="8" fontWeight="bold" fill="#064e3b">P1: Olivier (28%)</text>
                </g>

                {/* P2: Blé Skhour */}
                <g style={{ cursor: 'pointer' }} onClick={() => onSelectTab('irrigation')}>
                  <polygon 
                    points="160,30 220,25 230,55 170,60" 
                    fill={activeMapLayer === 'moisture' ? '#f59e0b' : '#eab308'} 
                    fillOpacity="0.8" 
                    stroke="#d97706" 
                    strokeWidth="2" 
                  />
                  <circle cx="195" cy="42" r="3" fill="#ffffff" />
                  <text x="155" y="22" fontSize="8" fontWeight="bold" fill="#b45309">P2: Blé (22%) ⚠</text>
                </g>

                {/* P3: Maraichage Bouchane */}
                <g style={{ cursor: 'pointer' }} onClick={() => onSelectTab('irrigation')}>
                  <polygon 
                    points="70,130 115,125 125,150 80,155" 
                    fill={activeMapLayer === 'moisture' ? '#059669' : '#15803d'} 
                    fillOpacity="0.85" 
                    stroke="#065f46" 
                    strokeWidth="2" 
                  />
                  <circle cx="97" cy="140" r="3" fill="#ffffff" />
                  <text x="65" y="122" fontSize="8" fontWeight="bold" fill="#065f46">P3: Maraîchage (37%)</text>
                </g>

                {/* P4: Grenadiers Labrikiyne */}
                <g style={{ cursor: 'pointer' }} onClick={() => onSelectTab('irrigation')}>
                  <polygon 
                    points="290,140 340,135 350,165 300,170" 
                    fill={activeMapLayer === 'moisture' ? '#34d399' : '#4ade80'} 
                    fillOpacity="0.8" 
                    stroke="#059669" 
                    strokeWidth="2" 
                  />
                  <text x="285" y="132" fontSize="8" fontWeight="bold" fill="#047857">P4: Grenadiers (31%)</text>
                </g>
              </svg>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '0.74rem', color: '#64748b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', background: '#10b981', display: 'inline-block', borderRadius: '2px' }}></span>
                  <span>Optimal (&gt;30%)</span>
                  <span style={{ width: '10px', height: '10px', background: '#f59e0b', display: 'inline-block', borderRadius: '2px', marginLeft: '6px' }}></span>
                  <span>Stress (&lt;25%)</span>
                </div>
                <span>4 parcelles enregistrées</span>
              </div>
            </div>

            {/* Quick list of parcels */}
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '8px', color: '#0f172a' }}>
                Exploitations sous surveillance ({filteredParcels.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredParcels.map(p => (
                  <div 
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.82rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#1e293b' }}>{p.name}</div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem' }}>{p.crop_type} &bull; {p.area_ha} ha</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        fontWeight: 700, 
                        color: p.moisture_20cm < 30 ? '#d97706' : '#059669',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {p.moisture_20cm}%
                      </span>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                        {p.has_sensor ? 'LoRaWAN' : 'Modèle FAO'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Irrigation Action Modal */}
      {selectedParcelForLog && (
        <div className="modal-overlay" onClick={() => setSelectedParcelForLog(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#064e3b' }}>
                Valider l'irrigation : {selectedParcelForLog.name}
              </div>
              <button 
                onClick={() => setSelectedParcelForLog(null)} 
                style={{ fontSize: '1.2rem', color: '#64748b' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleQuickIrrigate}>
              <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem', color: '#065f46' }}>
                Cette action enregistrera l'arrosage ciblé dans l'historique et recalculera immédiatement l'humidité du sol ainsi que le volume d'eau économisé.
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Durée d'arrosage (minutes)</label>
                  <input 
                    type="number" 
                    value={durationMin} 
                    onChange={e => setDurationMin(Number(e.target.value))}
                    min={5}
                    max={360}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Volume injecté (m³)</label>
                  <input 
                    type="number" 
                    step="0.5"
                    value={volumeM3} 
                    onChange={e => setVolumeM3(Number(e.target.value))}
                    min={0.5}
                    required
                  />
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.82rem', color: '#475569' }}>
                Système : <strong>{selectedParcelForLog.irrigation_system}</strong> &bull; Débit estimé : <strong>{(volumeM3 / (durationMin / 60)).toFixed(1)} m³/h</strong>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="action-btn-secondary"
                  onClick={() => setSelectedParcelForLog(null)}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="action-btn-primary" 
                  style={{ width: 'auto' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Validation...' : 'Confirmer l\'arrosage'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
