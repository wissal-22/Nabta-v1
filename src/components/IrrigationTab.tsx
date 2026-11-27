import React, { useState } from 'react';
import { 
  Droplets, 
  Plus, 
  Radio, 
  Clock, 
  MapPin, 
  Calculator 
} from 'lucide-react';
import type { Parcel, Language } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';

interface IrrigationTabProps {
  parcels: Parcel[];
  lang: Language;
  onRefresh: () => void;
}

export const IrrigationTab: React.FC<IrrigationTabProps> = ({
  parcels,
  lang,
  onRefresh,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);

  // Form states for adding parcel
  const [newParcelName, setNewParcelName] = useState('');
  const [newDouar, setNewDouar] = useState('Ben Guerir');
  const [newCropType, setNewCropType] = useState('Olivier (Picholine marocaine)');
  const [newAreaHa, setNewAreaHa] = useState(3.5);
  const [newSoilType, setNewSoilType] = useState('Argilo-limoneux');
  const [newIrrigationSystem, setNewIrrigationSystem] = useState('Goutte-à-goutte (Netafim 4L/h)');
  const [newHasSensor, setNewHasSensor] = useState(true);
  const [newSensorId, setNewSensorId] = useState('RH-LORA-0450');

  // Form states for manual irrigation log
  const [logParcelId, setLogParcelId] = useState<number>(parcels[0]?.id || 1);
  const [logDurationMin, setLogDurationMin] = useState(90);
  const [logVolumeM3, setLogVolumeM3] = useState(18.0);
  const [logNotes, setLogNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const t = translations[lang];

  const handleCreateParcel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await api.createParcel({
        name: newParcelName,
        douar: newDouar,
        crop_type: newCropType,
        area_ha: Number(newAreaHa),
        soil_type: newSoilType,
        irrigation_system: newIrrigationSystem,
        has_sensor: newHasSensor,
        sensor_id: newHasSensor ? newSensorId : null,
      });
      setShowAddModal(false);
      // Reset form
      setNewParcelName('');
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogIrrigation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await api.logIrrigation({
        parcel_id: logParcelId,
        actual_duration_min: logDurationMin,
        actual_volume_m3: logVolumeM3,
        notes: logNotes || 'Session d\'irrigation enregistrée.',
      });
      setShowLogModal(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Tab Header Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabIrrigation}</h2>
          <p style={{ fontSize: '0.88rem' }}>
            Gestion précise des parcelles, sondes LoRaWAN multi-profondeurs et calculs FAO-56 Penman-Monteith.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="action-btn-secondary"
            onClick={() => setShowLogModal(true)}
          >
            <Clock size={16} />
            <span>Enregistrer un arrosage</span>
          </button>
          <button 
            className="action-btn-primary" 
            style={{ width: 'auto' }}
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} />
            <span>{t.addParcel}</span>
          </button>
        </div>
      </div>

      {/* Parcels Grid Cards */}
      <div className="parcel-cards-grid" style={{ marginBottom: '32px' }}>
        {parcels.map((parcel) => (
          <div key={parcel.id} className="parcel-card">
            {/* Top Tag & Status */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <span className="parcel-badge-douar">
                <MapPin size={12} /> {parcel.douar}
              </span>
              <span style={{ 
                fontSize: '0.74rem', 
                fontWeight: 700, 
                padding: '3px 8px', 
                borderRadius: '9999px',
                background: parcel.health_status === 'Bonne' || parcel.health_status === 'Excellente' ? '#dcfce7' : '#fef3c7',
                color: parcel.health_status === 'Bonne' || parcel.health_status === 'Excellente' ? '#166534' : '#92400e',
              }}>
                {parcel.health_status}
              </span>
            </div>

            <h3 className="parcel-title">{parcel.name}</h3>
            
            <div className="parcel-meta">
              <span><strong>Culture :</strong> {parcel.crop_type}</span>
              <span><strong>Superficie :</strong> {parcel.area_ha} ha</span>
              <span><strong>Sol :</strong> {parcel.soil_type}</span>
              <span><strong>Système :</strong> {parcel.irrigation_system}</span>
            </div>

            {/* IoT Sensor Badge */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              background: parcel.has_sensor ? '#ecfdf5' : '#f8fafc', 
              padding: '6px 12px', 
              borderRadius: '6px', 
              fontSize: '0.78rem',
              marginBottom: '14px',
              border: parcel.has_sensor ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
              color: parcel.has_sensor ? '#065f46' : '#64748b'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Radio size={14} className={parcel.has_sensor ? 'text-emerald-600' : ''} />
                <span>{parcel.has_sensor ? `Sonde connectée (${parcel.sensor_id})` : 'Calcul sans sonde (Modèle FAO)'}</span>
              </div>
              <span style={{ fontWeight: 700 }}>{parcel.has_sensor ? 'LoRa 868MHz' : 'Bilan hydrique'}</span>
            </div>

            {/* Moisture Gauges */}
            <div className="moisture-gauges-row">
              <div className="gauge-item">
                <div className="gauge-label">Humidité (20cm)</div>
                <div className="gauge-value" style={{ color: parcel.moisture_20cm < 30 ? '#d97706' : '#059669' }}>
                  {parcel.moisture_20cm}%
                </div>
                <div className="gauge-bar-bg">
                  <div 
                    className="gauge-bar-fill" 
                    style={{ 
                      width: `${Math.min(100, parcel.moisture_20cm * 2)}%`,
                      background: parcel.moisture_20cm < 30 ? '#f59e0b' : '#10b981'
                    }}
                  />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-label">Humidité (40cm)</div>
                <div className="gauge-value" style={{ color: '#0284c7' }}>
                  {parcel.moisture_40cm}%
                </div>
                <div className="gauge-bar-bg">
                  <div 
                    className="gauge-bar-fill" 
                    style={{ 
                      width: `${Math.min(100, parcel.moisture_40cm * 2)}%`,
                      background: '#0ea5e9'
                    }}
                  />
                </div>
              </div>

              <div className="gauge-item">
                <div className="gauge-label">Température</div>
                <div className="gauge-value" style={{ color: '#475569' }}>
                  {parcel.soil_temp}°C
                </div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px' }}>
                  Sol Rhamna
                </div>
              </div>
            </div>

            {/* Target Daily Water & Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Besoin journalier cible : <strong>{parcel.target_water_daily_m3} m³</strong>
              </span>
              <button 
                className="action-btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => {
                  setLogParcelId(parcel.id);
                  setLogVolumeM3(parcel.target_water_daily_m3);
                  setShowLogModal(true);
                }}
              >
                <Droplets size={14} />
                <span>Arroser</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FAO-56 Penman-Monteith Calculation Formula Explanation */}
      <div className="card-section">
        <div className="section-title-wrap">
          <div className="section-title">
            <Calculator size={20} style={{ color: '#059669' }} />
            <span>Moteur d'Aide à la Décision : FAO-56 Penman-Monteith</span>
          </div>
          <span className="kpi-tag" style={{ background: '#ecfdf5', color: '#047857' }}>
            Calibré pour le climat aride des Rhamna
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', fontSize: '0.86rem' }}>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <h4 style={{ color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#10b981', fontWeight: 800 }}>1.</span> Évapotranspiration de référence (ETo)
            </h4>
            <p style={{ color: '#64748b' }}>
              Calculée en temps réel d'après la température, le vent de Chergui, l'humidité relative et le rayonnement solaire mesuré par les stations météo de Ben Guerir et Skhour.
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <h4 style={{ color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#10b981', fontWeight: 800 }}>2.</span> Coefficient cultural (Kc)
            </h4>
            <p style={{ color: '#64748b' }}>
              Ajusté selon le stade végétatif : Olivier (Kc: 0.65), Blé dur en épiaison (Kc: 1.05), Maraîchage oignon/tomate (Kc: 0.95), Grenadier (Kc: 0.70).
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <h4 style={{ color: '#0f172a', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#10b981', fontWeight: 800 }}>3.</span> Efficience du Goutte-à-Goutte
            </h4>
            <p style={{ color: '#64748b' }}>
              Rendement d'application de 92% pour le goutte-à-goutte contre 55% pour le gravitaire traditionnel, garantissant une réduction de 30% à 45% des volumes d'eau.
            </p>
          </div>
        </div>
      </div>

      {/* Add Parcel Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', color: '#064e3b' }}>{t.addParcel}</h3>
              <button onClick={() => setShowAddModal(false)} style={{ fontSize: '1.2rem', color: '#64748b' }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateParcel}>
              <div className="form-group">
                <label className="form-label">Nom de la parcelle / Verger</label>
                <input 
                  type="text" 
                  placeholder="Ex: Verger Picholine - Ain Diab" 
                  value={newParcelName} 
                  onChange={e => setNewParcelName(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Douar / Commune (Rhamna)</label>
                  <select value={newDouar} onChange={e => setNewDouar(e.target.value)}>
                    <option value="Ben Guerir">Ben Guerir</option>
                    <option value="Skhour Rhamna">Skhour Rhamna</option>
                    <option value="Sidi Bou Othmane">Sidi Bou Othmane</option>
                    <option value="Bouchane">Bouchane</option>
                    <option value="Labrikiyne">Labrikiyne</option>
                    <option value="Ras El Ain Rhamna">Ras El Ain Rhamna</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Type de Culture</label>
                  <select value={newCropType} onChange={e => setNewCropType(e.target.value)}>
                    <option value="Olivier (Picholine marocaine)">Olivier (Picholine marocaine)</option>
                    <option value="Olivier (Arbequina super-intensif)">Olivier (Arbequina super-intensif)</option>
                    <option value="Blé dur (Variété Karim)">Blé dur (Variété Karim)</option>
                    <option value="Blé tendre (Achtar)">Blé tendre (Achtar)</option>
                    <option value="Maraîchage (Oignon rouge / Piment)">Maraîchage (Oignon rouge / Piment)</option>
                    <option value="Grenadier (Variété Sefri)">Grenadier (Variété Sefri)</option>
                    <option value="Cumin Beldi">Cumin Beldi (Plante médicinale)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Superficie (hectares)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    value={newAreaHa} 
                    onChange={e => setNewAreaHa(Number(e.target.value))} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Type de Sol</label>
                  <select value={newSoilType} onChange={e => setNewSoilType(e.target.value)}>
                    <option value="Argilo-limoneux">Argilo-limoneux (Bonne rétention)</option>
                    <option value="Sablo-limoneux">Sablo-limoneux (Drainant)</option>
                    <option value="Calcaire-caillouteux">Calcaire-caillouteux (Léger)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Système d'Irrigation</label>
                  <select value={newIrrigationSystem} onChange={e => setNewIrrigationSystem(e.target.value)}>
                    <option value="Goutte-à-goutte (Netafim 4L/h)">Goutte-à-goutte (Netafim 4L/h)</option>
                    <option value="Goutte-à-goutte sous paillage">Goutte-à-goutte sous paillage plastique/paille</option>
                    <option value="Aspersion (Rampes mobiles)">Aspersion (Rampes mobiles)</option>
                    <option value="Gravitaire traditionnel">Gravitaire traditionnel (À moderniser)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Capteur IoT LoRaWAN</label>
                  <select value={newHasSensor ? 'yes' : 'no'} onChange={e => setNewHasSensor(e.target.value === 'yes')}>
                    <option value="yes">Oui, sonde capacitive connectée</option>
                    <option value="no">Non, calcul agrométéorologique seul</option>
                  </select>
                </div>
              </div>

              {newHasSensor && (
                <div className="form-group">
                  <label className="form-label">Identifiant / EUI Sonde LoRa</label>
                  <input 
                    type="text" 
                    value={newSensorId} 
                    onChange={e => setNewSensorId(e.target.value)} 
                    placeholder="RH-LORA-XXXX" 
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button 
                  type="button" 
                  className="action-btn-secondary" 
                  onClick={() => setShowAddModal(false)}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="action-btn-primary" 
                  style={{ width: 'auto' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement...' : 'Créer la parcelle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Irrigation Log Modal */}
      {showLogModal && (
        <div className="modal-overlay" onClick={() => setShowLogModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', color: '#064e3b' }}>Enregistrer une session d'arrosage</h3>
              <button onClick={() => setShowLogModal(false)} style={{ fontSize: '1.2rem', color: '#64748b' }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleLogIrrigation}>
              <div className="form-group">
                <label className="form-label">Sélectionner la parcelle</label>
                <select value={logParcelId} onChange={e => setLogParcelId(Number(e.target.value))}>
                  {parcels.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.douar} - {p.crop_type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Durée d'irrigation (min)</label>
                  <input 
                    type="number" 
                    value={logDurationMin} 
                    onChange={e => setLogDurationMin(Number(e.target.value))} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Volume d'eau injecté (m³)</label>
                  <input 
                    type="number" 
                    step="0.5" 
                    value={logVolumeM3} 
                    onChange={e => setLogVolumeM3(Number(e.target.value))} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Observations &amp; Fertigation (optionnel)</label>
                <textarea 
                  rows={2} 
                  placeholder="Ex: Arrosage nocturne avec apport de potassium..." 
                  value={logNotes} 
                  onChange={e => setLogNotes(e.target.value)} 
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button 
                  type="button" 
                  className="action-btn-secondary" 
                  onClick={() => setShowLogModal(false)}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="action-btn-primary" 
                  style={{ width: 'auto' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement...' : 'Valider la session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
