import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Award 
} from 'lucide-react';
import type { Language } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';

interface ReportTabProps {
  lang: Language;
}

export const ReportTab: React.FC<ReportTabProps> = ({ lang }) => {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const t = translations[lang];

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      setLoading(true);
      const data = await api.getSustainabilityReport();
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !report) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
        Génération du rapport d'efficience hydrique en cours...
      </div>
    );
  }

  const { summary, parcels, recommendations_for_next_period } = report;

  return (
    <div>
      {/* Top Header with Print Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabReports}</h2>
          <p style={{ fontSize: '0.88rem' }}>
            Rapport officiel de performance hydrique et d'impact socio-économique dans la province des Rhamna.
          </p>
        </div>

        <button 
          className="action-btn-primary btn-print" 
          style={{ width: 'auto' }}
          onClick={handlePrint}
        >
          <Printer size={16} />
          <span>{t.downloadPdf}</span>
        </button>
      </div>

      {/* Official Printable Report Document */}
      <div className="card-section" style={{ border: '2px solid #e2e8f0', padding: '36px' }}>
        {/* Document Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #064e3b', paddingBottom: '20px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#064e3b', fontWeight: 800, fontSize: '1.4rem' }}>
              <span>نبتة &bull; NABTA</span>
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#334155' }}>
              {report.report_title}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {report.region} &bull; Bassin Hydraulique de Bahira
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ 
              background: '#dcfce7', 
              color: '#166534', 
              padding: '6px 14px', 
              borderRadius: '9999px',
              fontWeight: 800,
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Award size={16} /> {report.target_goal_status}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '6px' }}>
              Édité le : {report.generated_at}
            </div>
          </div>
        </div>

        {/* Executive Summary Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', background: '#f8fafc', padding: '20px', borderRadius: 'var(--radius-md)', marginBottom: '28px', border: '1px solid #cbd5e1' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
              Taux d'Économie d'Eau
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#059669', fontFamily: 'var(--font-mono)' }}>
              -{summary.savings_percent}%
            </div>
            <div style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 600 }}>
              Cible contractuelle : ≥ 30%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
              Volume Total Préservé
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0284c7', fontFamily: 'var(--font-mono)' }}>
              {summary.total_water_saved_m3} <span style={{ fontSize: '1rem' }}>m³</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#0369a1' }}>
              Nappe phréatique de Bahira
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
              Économie Énergie &amp; Pompage
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#d97706', fontFamily: 'var(--font-mono)' }}>
              {summary.money_saved_mad} <span style={{ fontSize: '1rem' }}>MAD</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#b45309' }}>
              Gasoil / Électricité économisés
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>
              Réduction Empreinte Carbone
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#475569', fontFamily: 'var(--font-mono)' }}>
              {summary.co2_saved_kg} <span style={{ fontSize: '1rem' }}>kg</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#475569' }}>
              Émissions CO2 évitées
            </div>
          </div>
        </div>

        {/* Detailed Parcel Performance Table */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.05rem', color: '#064e3b', marginBottom: '14px', fontWeight: 700 }}>
            Bilan par Parcelle Pilote &amp; Coopérative
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                  <th style={{ padding: '10px 12px' }}>Parcelle &amp; Douar</th>
                  <th style={{ padding: '10px 12px' }}>Culture &amp; Superficie</th>
                  <th style={{ padding: '10px 12px' }}>Système</th>
                  <th style={{ padding: '10px 12px' }}>Eau Utilisée</th>
                  <th style={{ padding: '10px 12px' }}>Eau Économisée</th>
                  <th style={{ padding: '10px 12px' }}>% Réduction</th>
                  <th style={{ padding: '10px 12px' }}>Rendement Prévisionnel</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((p: any) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: '#0f172a' }}>
                      {p.name}
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>{p.douar}</div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      {p.crop_type}
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.area_ha} ha</div>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#475569' }}>
                      {p.irrigation_system}
                    </td>
                    <td style={{ padding: '10px 12px', fontFamily: 'var(--font-mono)' }}>
                      {p.water_used_m3} m³
                    </td>
                    <td style={{ padding: '10px 12px', color: '#059669', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                      +{p.water_saved_m3} m³
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ 
                        background: '#dcfce7', 
                        color: '#166534', 
                        padding: '3px 8px', 
                        borderRadius: '9999px',
                        fontWeight: 700,
                        fontSize: '0.78rem'
                      }}>
                        -{p.savings_percent}%
                      </span>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#064e3b', fontWeight: 600 }}>
                      {p.yield_forecast}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Agronomic Recommendations for Next Period */}
        <div style={{ background: '#f0fdf4', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0' }}>
          <h4 style={{ color: '#065f46', fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>
            Recommandations Stratégiques pour la Prochaine Période :
          </h4>
          <ul style={{ paddingLeft: '20px', color: '#166534', fontSize: '0.85rem', lineHeight: 1.6 }}>
            {recommendations_for_next_period.map((rec: string, idx: number) => (
              <li key={idx} style={{ marginBottom: '4px' }}>{rec}</li>
            ))}
          </ul>
        </div>

        {/* Footer Signatures for Official Validation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', fontSize: '0.82rem', color: '#64748b' }}>
          <div>
            <div><strong>Programme :</strong> Génération Green 2020-2030</div>
            <div><strong>Validation scientifique :</strong> UM6P &amp; INRA Rhamna</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>Cachet &amp; Signature du Conseiller Agricole</div>
            <div style={{ height: '40px', marginTop: '6px', color: '#064e3b', fontWeight: 700 }}>
              Ing. Mehdi Alami (ONCA)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
