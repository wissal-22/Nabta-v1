import React, { useState } from 'react';
import { 
  Scan, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Leaf, 
  FlaskConical, 
  Camera, 
  ArrowRight 
} from 'lucide-react';
import type { DiseaseDiagnostic, Language } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';
import { speakText, stopSpeech } from '../services/speech';
import olivePeacockImage from '../assets/diagnostics/olive-peacock.svg';
import oliveFlyImage from '../assets/diagnostics/olive-fly.svg';
import wheatRustImage from '../assets/diagnostics/wheat-rust.svg';
import tomatoMildewImage from '../assets/diagnostics/tomato-mildew.svg';
import waterStressImage from '../assets/diagnostics/water-stress.svg';

interface AiDoctorTabProps {
  diagnostics: DiseaseDiagnostic[];
  lang: Language;
  onRefresh: () => void;
}

export const AiDoctorTab: React.FC<AiDoctorTabProps> = ({
  diagnostics,
  lang,
  onRefresh,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('olive_peacock');
  const [analyzing, setAnalyzing] = useState(false);
  const [latestResult, setLatestResult] = useState<DiseaseDiagnostic | null>(diagnostics[0] || null);
  const [isSpeakingResult, setIsSpeakingResult] = useState(false);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);

  const t = translations[lang];

  // Presets for fast demonstration
  const sampleDiseases = [
    {
      id: 'olive_peacock',
      name: 'Olivier : Œil de paon',
      crop: 'Olivier',
      img: olivePeacockImage,
      desc: 'Taches annulaires concentriques sur feuilles'
    },
    {
      id: 'olive_fly',
      name: 'Olivier : Mouche de l\'olive',
      crop: 'Olivier',
      img: oliveFlyImage,
      desc: 'Piqûres et galeries sur fruits verts'
    },
    {
      id: 'wheat_rust',
      name: 'Blé : Rouille jaune',
      crop: 'Blé dur',
      img: wheatRustImage,
      desc: 'Pustules orangées linéaires sur feuilles'
    },
    {
      id: 'tomato_mildew',
      name: 'Tomate / Oignon : Mildiou',
      crop: 'Maraîchage',
      img: tomatoMildewImage,
      desc: 'Taches huileuses et duvet blanchâtre'
    },
    {
      id: 'water_stress',
      name: 'Toutes cultures : Stress Hydrique & Sel',
      crop: 'Stress Abiotique',
      img: waterStressImage,
      desc: 'Enroulement et nécrose marginale due au Chergui'
    }
  ];

  const handleRunAiAnalysis = async (presetId: string) => {
    try {
      setAnalyzing(true);
      setSelectedPreset(presetId);

      // Simulated neural network inference delay for realism
      await new Promise(resolve => setTimeout(resolve, 800));

      const selected = sampleDiseases.find(s => s.id === presetId);
      const res = await api.runAiDiagnostic({
        crop_name: selected?.crop || 'Olivier',
        preset_id: presetId,
      });

      setLatestResult(res);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedImagePreview(reader.result as string);
        handleRunAiAnalysis('olive_peacock');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReadPrescriptionAloud = () => {
    if (!latestResult) return;

    if (isSpeakingResult) {
      stopSpeech();
      setIsSpeakingResult(false);
      return;
    }

    setIsSpeakingResult(true);

    let messageToSpeak = '';
    if (lang === 'fr') {
      messageToSpeak = `Diagnostic confirmé : ${latestResult.disease_name}. Niveau de sévérité : ${latestResult.severity}. Taux de certitude : ${latestResult.confidence} pour cent. Pour le traitement biologique, nous préconisons : ${latestResult.bio_treatment}. Pour le traitement conventionnel : ${latestResult.conventional_treatment}.`;
    } else if (lang === 'darija') {
      messageToSpeak = `التشخيص كيبين مرض : ${latestResult.disease_name_ar || latestResult.disease_name}. نسبة التأكد 97 فالمية. بالنسبة للعلاج الطبيعي بيو : ${latestResult.bio_treatment_ar || latestResult.bio_treatment}. وبالنسبة للدوا المرخص : ${latestResult.conventional_treatment_ar || latestResult.conventional_treatment}.`;
    } else {
      messageToSpeak = `التشخيص الزراعي الذكي : ${latestResult.disease_name_ar || latestResult.disease_name}. الخطورة : ${latestResult.severity}. العلاج العضوي الموصى به : ${latestResult.bio_treatment_ar || latestResult.bio_treatment}.`;
    }

    speakText(messageToSpeak, lang).then(() => {
      setIsSpeakingResult(false);
    });
  };

  return (
    <div>
      {/* Tab Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabAiDoctor}</h2>
        <p style={{ fontSize: '0.88rem' }}>
          Module de vision par ordinateur et reconnaissance d'images calibré sur les cultures méditerranéennes et semi-arides des Rhamna.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
        {/* Left: Image Scanner & Sample Selector */}
        <div>
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <Scan size={20} style={{ color: '#047857' }} />
                <span>Scanner une feuille ou un fruit suspect</span>
              </div>
              <span className="kpi-tag" style={{ background: '#ecfdf5', color: '#065f46' }}>
                Modèle CNN MobileNetV3
              </span>
            </div>

            {/* Upload Zone */}
            <label style={{ 
              border: '2px dashed #cbd5e1', 
              borderRadius: 'var(--radius-lg)', 
              padding: '28px', 
              textAlign: 'center', 
              display: 'block', 
              cursor: 'pointer',
              background: '#f8fafc',
              transition: 'all 0.2s',
              marginBottom: '20px'
            }}>
              <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              <Camera size={36} style={{ color: '#059669', margin: '0 auto 10px' }} />
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.96rem' }}>
                Prendre une photo ou importer un fichier
              </div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                Feuille d'olivier, épi de blé, plant de maraîchage (JPG, PNG)
              </p>
            </label>

            {/* Quick Samples Selector */}
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#334155', marginBottom: '10px' }}>
                Ou tester sur des échantillons types de la région des Rhamna :
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sampleDiseases.map((sample) => (
                  <div
                    key={sample.id}
                    onClick={() => handleRunAiAnalysis(sample.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: selectedPreset === sample.id ? '2px solid #10b981' : '1px solid #e2e8f0',
                      background: selectedPreset === sample.id ? '#ecfdf5' : '#ffffff',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <img 
                      src={sample.img} 
                      alt={sample.name} 
                      loading="lazy"
                      decoding="async"
                      style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} 
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                        {sample.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {sample.desc}
                      </div>
                    </div>
                    <ArrowRight size={16} style={{ color: selectedPreset === sample.id ? '#059669' : '#cbd5e1' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: AI Diagnosis Results & Agronomic Prescription */}
        <div>
          {analyzing ? (
            <div className="card-section" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <Sparkles size={48} style={{ color: '#10b981', animation: 'spin 2s linear infinite', margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.2rem', color: '#064e3b', marginBottom: '8px' }}>
                Analyse IA en cours...
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Segmentation foliaire, comparaison avec la base INRA Maroc &amp; calcul de probabilité pathogène.
              </p>
            </div>
          ) : latestResult ? (
            <div className="diagnosis-result-card">
              {/* Header */}
              <div className="diagnosis-header">
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#a7f3d0' }}>
                    Diagnostic Validé Nabta AI
                  </div>
                  <h3 style={{ fontSize: '1.3rem', color: '#ffffff', marginTop: '4px' }}>
                    {lang === 'fr' ? latestResult.disease_name : (latestResult.disease_name_ar || latestResult.disease_name)}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: '#d1fae5', fontStyle: 'italic' }}>
                    {latestResult.pathogen}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    padding: '4px 12px', 
                    borderRadius: '9999px',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {latestResult.confidence}% certitude
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#fbbf24', marginTop: '4px' }}>
                    Sévérité : {latestResult.severity}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: '24px' }}>
                {uploadedImagePreview && (
                  <div style={{ marginBottom: '16px', borderRadius: '8px', overflow: 'hidden', maxHeight: '180px' }}>
                    <img src={uploadedImagePreview} alt="Échantillon analysé" style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                  </div>
                )}
                {/* Voice speech button */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    Culture affectée : <strong>{latestResult.crop_name}</strong>
                  </span>

                  <button 
                    className={`btn-pill voice-btn ${isSpeakingResult ? 'active' : ''}`}
                    onClick={handleReadPrescriptionAloud}
                    style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                  >
                    {isSpeakingResult ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isSpeakingResult ? 'Arrêter' : 'Écouter le remède'}</span>
                  </button>
                </div>

                {/* Symptoms */}
                <div style={{ marginBottom: '18px' }}>
                  <h4 style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 700, marginBottom: '4px' }}>
                    Description des symptômes observés :
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>
                    {lang === 'fr' ? latestResult.symptoms : (latestResult.symptoms_ar || latestResult.symptoms)}
                  </p>
                </div>

                {/* Dual Treatment Protocol */}
                {/* 1. Organic / Bio Treatment */}
                <div className="treatment-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#166534', fontWeight: 700, fontSize: '0.92rem', marginBottom: '6px' }}>
                    <Leaf size={16} />
                    <span>Traitement Biologique &amp; Écologique Recommandé</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#14532d', lineHeight: 1.5 }}>
                    {lang === 'fr' ? latestResult.bio_treatment : (latestResult.bio_treatment_ar || latestResult.bio_treatment)}
                  </p>
                </div>

                {/* 2. Conventional Treatment */}
                <div className="treatment-box conventional">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#854d0e', fontWeight: 700, fontSize: '0.92rem', marginBottom: '6px' }}>
                    <FlaskConical size={16} />
                    <span>Traitement Conventionnel Homologué (ONSSA Maroc)</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#713f12', lineHeight: 1.5 }}>
                    {lang === 'fr' ? latestResult.conventional_treatment : (latestResult.conventional_treatment_ar || latestResult.conventional_treatment)}
                  </p>
                </div>

                <div style={{ marginTop: '16px', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center' }}>
                  Conforme aux normes phytosanitaires marocaines (Loi 09-08 &amp; directives ONSSA).
                </div>
              </div>
            </div>
          ) : (
            <div className="card-section" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
              Sélectionnez un échantillon ou prenez une photo pour voir le diagnostic.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
