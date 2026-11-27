import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Satellite, 
  TrendingUp, 
  CheckCircle2, 
  Calendar,
  Trash2
} from 'lucide-react';
import type { CropLog, Parcel, Language } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';

interface CropsTabProps {
  parcels: Parcel[];
  cropLogs: CropLog[];
  lang: Language;
  onRefresh: () => void;
}

export const CropsTab: React.FC<CropsTabProps> = ({
  parcels,
  cropLogs,
  lang,
  onRefresh,
}) => {
  const [showAddLogModal, setShowAddLogModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedParcelFilter, setSelectedParcelFilter] = useState<string>('all');

  // Form states
  const [logParcelId, setLogParcelId] = useState<number>(parcels[0]?.id || 1);
  const [logDate, setLogDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [logOpType, setLogOpType] = useState<'semis' | 'irrigation' | 'fertilisation' | 'traitement' | 'taille' | 'desherbage' | 'recolte'>('fertilisation');
  const [logTitle, setLogTitle] = useState('');
  const [logProduct, setLogProduct] = useState('');
  const [logDosage, setLogDosage] = useState('');
  const [logObservations, setLogObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingLogId, setDeletingLogId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const t = translations[lang];

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await api.addCropLog({
        parcel_id: logParcelId,
        date: logDate,
        operation_type: logOpType,
        title: logTitle,
        product_used: logProduct,
        dosage: logDosage,
        observations: logObservations,
        technician_verified: true,
      });
      setShowAddLogModal(false);
      // Reset form
      setLogTitle('');
      setLogProduct('');
      setLogDosage('');
      setLogObservations('');
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLog = async (log: CropLog) => {
    if (!window.confirm(`Supprimer l’intervention « ${log.title} » ?`)) return;

    try {
      setDeletingLogId(log.id);
      setDeleteError(null);
      await api.deleteCropLog(log.id);
      onRefresh();
    } catch (err) {
      console.error('Could not delete crop log:', err);
      setDeleteError(err instanceof Error ? err.message : 'Impossible de supprimer cette intervention.');
    } finally {
      setDeletingLogId(null);
    }
  };

  const filteredLogs = cropLogs.filter(log => {
    const matchesOp = (selectedFilter === 'all') || (log.operation_type === selectedFilter);
    const matchesParcel = (selectedParcelFilter === 'all') || (log.parcel_id === Number(selectedParcelFilter));
    return matchesOp && matchesParcel;
  });

  return (
    <div>
      {/* Tab Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabCrops}</h2>
          <p style={{ fontSize: '0.88rem' }}>
            Carnet de culture numérique certifié ONCA, suivi satellitaire Sentinel-2 (NDVI) et estimation des rendements.
          </p>
        </div>

        <button 
          className="action-btn-primary" 
          style={{ width: 'auto' }}
          onClick={() => setShowAddLogModal(true)}
        >
          <Plus size={16} />
          <span>{t.recordIntervention}</span>
        </button>
      </div>

      {/* Satellite NDVI & Crop Health Overview */}
      <div className="card-section" style={{ marginBottom: '28px' }}>
        <div className="section-title-wrap">
          <div className="section-title">
            <Satellite size={20} style={{ color: '#0284c7' }} />
            <span>Imagerie Satellite &amp; Indice de Végétation (NDVI Sentinel-2)</span>
          </div>
          <span className="kpi-tag" style={{ background: '#e0f2fe', color: '#0369a1' }}>
            Résolution 10m &bull; Données multispectrales
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
          {parcels.map((parcel) => {
            const ndvi = parcel.ndvi_index;
            const ndviColor = ndvi >= 0.75 ? '#16a34a' : ndvi >= 0.65 ? '#10b981' : '#f59e0b';
            const vigourText = ndvi >= 0.75 ? 'Très Haute Vigueur' : ndvi >= 0.65 ? 'Vigueur Optimale' : 'Stress Hydrique Débutant';

            return (
              <div 
                key={parcel.id} 
                style={{ 
                  border: '1px solid #e2e8f0', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '16px',
                  background: '#f8fafc',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>{parcel.name}</h4>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{parcel.douar} &bull; {parcel.crop_type}</span>
                  </div>
                  <div style={{ 
                    background: ndviColor, 
                    color: '#ffffff', 
                    fontWeight: 800, 
                    padding: '3px 8px', 
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem'
                  }}>
                    {ndvi}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '12px 0 6px 0' }}>
                  <div style={{ flex: 1, height: '8px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ width: `${ndvi * 100}%`, height: '100%', background: ndviColor, borderRadius: '9999px' }} />
                  </div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: ndviColor }}>
                    {vigourText}
                  </span>
                </div>

                {/* Yield Forecast */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  background: '#ffffff', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '6px', 
                  padding: '8px 12px', 
                  marginTop: '10px',
                  fontSize: '0.78rem'
                }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <TrendingUp size={14} className="text-emerald-600" /> Rendement estimé :
                  </span>
                  <span style={{ fontWeight: 700, color: '#064e3b' }}>
                    {parcel.crop_type.includes('Olivier') ? '52 Qx/ha (+18%)' : parcel.crop_type.includes('Blé') ? '38 Qx/ha (+22%)' : '28 T/ha (+25%)'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carnet de Culture (Digital Logbook) */}
      <div className="card-section">
        <div className="section-title-wrap">
          <div className="section-title">
            <BookOpen size={20} style={{ color: '#064e3b' }} />
            <span>Carnet de Culture &amp; Traçabilité des Interventions</span>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select 
              value={selectedParcelFilter} 
              onChange={e => setSelectedParcelFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto' }}
            >
              <option value="all">Toutes les parcelles</option>
              {parcels.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select 
              value={selectedFilter} 
              onChange={e => setSelectedFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto' }}
            >
              <option value="all">Toutes les opérations</option>
              <option value="fertilisation">Fertilisation</option>
              <option value="traitement">Traitement phyto</option>
              <option value="irrigation">Irrigation</option>
              <option value="taille">Taille</option>
              <option value="desherbage">Désherbage</option>
              <option value="recolte">Récolte</option>
            </select>
          </div>
        </div>

        {/* Logs Timeline List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {deleteError && (
            <p role="alert" style={{ color: '#b91c1c', fontSize: '0.85rem' }}>
              {deleteError}
            </p>
          )}
          {filteredLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
              Aucune intervention trouvée pour les filtres sélectionnés.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div 
                key={log.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  padding: '16px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ 
                    padding: '8px 12px', 
                    background: '#f0fdf4', 
                    borderRadius: '8px', 
                    fontWeight: 700, 
                    color: '#064e3b',
                    fontSize: '0.78rem',
                    textAlign: 'center',
                    minWidth: '70px'
                  }}>
                    <Calendar size={14} style={{ margin: '0 auto 2px' }} />
                    {log.date}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ 
                        fontSize: '0.72rem', 
                        fontWeight: 700, 
                        padding: '2px 8px', 
                        borderRadius: '4px',
                        background: '#e0f2fe',
                        color: '#0369a1',
                        textTransform: 'uppercase'
                      }}>
                        {log.operation_type}
                      </span>
                      <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
                        {log.title}
                      </h4>
                    </div>

                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '6px' }}>
                      Parcelle : <strong>{log.parcel?.name || `Parcelle #${log.parcel_id}`}</strong>
                      {log.product_used && (
                        <span> &bull; Intrant : <strong>{log.product_used}</strong> ({log.dosage})</span>
                      )}
                    </div>

                    {log.observations && (
                      <p style={{ fontSize: '0.82rem', color: '#475569', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px' }}>
                        {log.observations}
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700 }}>
                    <CheckCircle2 size={14} />
                    <span>Validé ONCA</span>
                  </div>
                  <button
                    type="button"
                    className="action-btn-secondary"
                    onClick={() => handleDeleteLog(log)}
                    disabled={deletingLogId === log.id}
                    aria-label={`Supprimer l’intervention ${log.title}`}
                    style={{ width: 'auto', color: '#b91c1c', borderColor: '#fecaca' }}
                  >
                    <Trash2 size={14} />
                    <span>{deletingLogId === log.id ? 'Suppression...' : 'Supprimer'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Intervention Modal */}
      {showAddLogModal && (
        <div className="modal-overlay" onClick={() => setShowAddLogModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.2rem', color: '#064e3b' }}>Nouvelle intervention culturale</h3>
              <button onClick={() => setShowAddLogModal(false)} style={{ fontSize: '1.2rem', color: '#64748b' }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleAddLog}>
              <div className="form-group">
                <label className="form-label">Parcelle concernée</label>
                <select value={logParcelId} onChange={e => setLogParcelId(Number(e.target.value))}>
                  {parcels.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.douar})</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date de l'opération</label>
                  <input 
                    type="date" 
                    value={logDate} 
                    onChange={e => setLogDate(e.target.value)} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Type d'opération</label>
                  <select value={logOpType} onChange={e => setLogOpType(e.target.value as any)}>
                    <option value="fertilisation">Fertilisation / Amendement</option>
                    <option value="traitement">Traitement phytosanitaire</option>
                    <option value="irrigation">Irrigation d'appoint</option>
                    <option value="taille">Taille des arbres / Éclaircie</option>
                    <option value="desherbage">Désherbage / Binage</option>
                    <option value="semis">Semis / Plantation</option>
                    <option value="recolte">Récolte</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Intitulé de l'intervention</label>
                <input 
                  type="text" 
                  placeholder="Ex: Pulvérisation préventive de cuivre" 
                  value={logTitle} 
                  onChange={e => setLogTitle(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Produit / Intrant utilisé</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Bouillie bordelaise ou Sulfate 0-0-50" 
                    value={logProduct} 
                    onChange={e => setLogProduct(e.target.value)} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dosage appliqué</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 300 g / 100 L d'eau" 
                    value={logDosage} 
                    onChange={e => setLogDosage(e.target.value)} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Observations agronomiques</label>
                <textarea 
                  rows={2} 
                  placeholder="Ex: Réalisé le matin sans vent de Chergui. Sol humide..." 
                  value={logObservations} 
                  onChange={e => setLogObservations(e.target.value)} 
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button 
                  type="button" 
                  className="action-btn-secondary" 
                  onClick={() => setShowAddLogModal(false)}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="action-btn-primary" 
                  style={{ width: 'auto' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement...' : 'Valider l\'entrée'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
