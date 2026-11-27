import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  MessageSquare, 
  Send, 
  UserCheck, 
  Volume2, 
  VolumeX, 
  CheckCircle2 
} from 'lucide-react';
import type { AgriculturalAdvice, TechnicianMessage, Language } from '../types';
import { translations } from '../locales/translations';
import { api } from '../services/api';
import { speakText, stopSpeech } from '../services/speech';

interface AdviceTabProps {
  lang: Language;
}

export const AdviceTab: React.FC<AdviceTabProps> = ({ lang }) => {
  const [advices, setAdvices] = useState<AgriculturalAdvice[]>([]);
  const [messages, setMessages] = useState<TechnicianMessage[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isSpeakingId, setIsSpeakingId] = useState<number | null>(null);

  // Form for sending question
  const [farmerName, setFarmerName] = useState('');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [douar, setDouar] = useState('Ben Guerir');
  const [questionText, setQuestionText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const adv = await api.getAdvices();
    const msg = await api.getTechnicianMessages();
    setAdvices(adv);
    setMessages(msg);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSending(true);
      await api.sendTechnicianMessage({
        farmer_name: farmerName,
        farmer_phone: farmerPhone,
        douar: douar,
        message: questionText,
      });
      setSendSuccess(true);
      setQuestionText('');
      loadData();
      setTimeout(() => setSendSuccess(false), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleSpeakAdvice = (advice: AgriculturalAdvice) => {
    if (isSpeakingId === advice.id) {
      stopSpeech();
      setIsSpeakingId(null);
      return;
    }

    setIsSpeakingId(advice.id);
    const content = (lang === 'fr') 
      ? `${advice.title_fr}. ${advice.content_fr}`
      : (advice.content_darija || advice.content_ar);

    speakText(content, lang).then(() => {
      setIsSpeakingId(null);
    });
  };

  const filteredAdvices = advices.filter(a => {
    if (selectedCategory === 'all') return true;
    return a.category === selectedCategory;
  });

  return (
    <div>
      {/* Tab Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.4rem', color: '#064e3b' }}>{t.tabAdvice}</h2>
        <p style={{ fontSize: '0.88rem' }}>
          Conseils techniques de l'ONCA Rhamna et de l'UM6P adaptés aux conditions semi-arides, et assistance directe des conseillers agricoles.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.2fr', gap: '24px' }}>
        {/* Left: Seasonal Agricultural Guidelines */}
        <div>
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <Compass size={20} style={{ color: '#047857' }} />
                <span>Conseils Agronomiques Saisonniers (Rhamna)</span>
              </div>

              {/* Category selector */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {['all', 'irrigation', 'sol', 'fertilisation'].map(cat => (
                  <button
                    key={cat}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '9999px',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      background: selectedCategory === cat ? '#064e3b' : '#f1f5f9',
                      color: selectedCategory === cat ? '#ffffff' : '#475569',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat === 'all' ? 'Tous' : cat.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredAdvices.map((advice) => (
                <div 
                  key={advice.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    background: '#ffffff',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ 
                        fontSize: '0.72rem', 
                        fontWeight: 700, 
                        padding: '2px 8px', 
                        borderRadius: '4px',
                        background: '#ecfdf5',
                        color: '#065f46',
                        textTransform: 'uppercase'
                      }}>
                        {advice.season} &bull; {advice.category}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        Source : {advice.source}
                      </span>
                    </div>

                    <button 
                      className={`btn-pill voice-btn ${isSpeakingId === advice.id ? 'active' : ''}`}
                      onClick={() => handleSpeakAdvice(advice)}
                      style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                    >
                      {isSpeakingId === advice.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      <span>{isSpeakingId === advice.id ? 'Stop' : 'Écouter'}</span>
                    </button>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', color: '#064e3b', marginBottom: '8px', fontWeight: 700 }}>
                    {lang === 'fr' ? advice.title_fr : advice.title_ar}
                  </h3>

                  <p style={{ fontSize: '0.86rem', color: '#334155', lineHeight: 1.6 }}>
                    {lang === 'fr' 
                      ? advice.content_fr 
                      : (lang === 'darija' ? (advice.content_darija || advice.content_ar) : advice.content_ar)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Technician & Messaging with ONCA */}
        <div>
          <div className="card-section">
            <div className="section-title-wrap">
              <div className="section-title">
                <MessageSquare size={20} style={{ color: '#0284c7' }} />
                <span>Poser une question à un Ingénieur ONCA</span>
              </div>
            </div>

            {sendSuccess && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} />
                <span>Votre message a été transmis à la permanence de l'ONCA Ben Guerir. Vous recevrez une réponse ici et par WhatsApp.</span>
              </div>
            )}

            <form onSubmit={handleSendMessage} style={{ marginBottom: '24px' }}>
              <div className="form-group">
                <label className="form-label">Nom de l'agriculteur ou Coopérative</label>
                <input 
                  type="text" 
                  placeholder="Ex: Mohamed Benali" 
                  value={farmerName} 
                  onChange={e => setFarmerName(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Numéro WhatsApp / Téléphone</label>
                  <input 
                    type="tel" 
                    placeholder="+212 6 XX XX XX XX" 
                    value={farmerPhone} 
                    onChange={e => setFarmerPhone(e.target.value)} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Douar / Commune</label>
                  <select value={douar} onChange={e => setDouar(e.target.value)}>
                    <option value="Ben Guerir">Ben Guerir</option>
                    <option value="Skhour Rhamna">Skhour Rhamna</option>
                    <option value="Sidi Bou Othmane">Sidi Bou Othmane</option>
                    <option value="Bouchane">Bouchane</option>
                    <option value="Labrikiyne">Labrikiyne</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Votre question (arrosage, maladie, sol...)</label>
                <textarea 
                  rows={3} 
                  placeholder="Ex: J'ai remarqué que mes oliviers flétrissent avec le vent de Chergui. Combien d'heures dois-je ouvrir le goutte-à-goutte ?" 
                  value={questionText} 
                  onChange={e => setQuestionText(e.target.value)} 
                  required 
                />
              </div>

              <button 
                type="submit" 
                className="action-btn-primary"
                disabled={isSending}
              >
                <Send size={16} />
                <span>{isSending ? 'Envoi...' : 'Envoyer ma question'}</span>
              </button>
            </form>

            {/* Questions & Answers Thread */}
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                Échanges récents avec les agriculteurs ({messages.length})
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.map((msg) => (
                  <div 
                    key={msg.id}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e293b' }}>
                        {msg.farmer_name}
                      </span>
                      <span style={{ 
                        fontSize: '0.72rem', 
                        fontWeight: 600, 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        background: msg.status === 'answered' ? '#dcfce7' : '#fef3c7',
                        color: msg.status === 'answered' ? '#166534' : '#92400e'
                      }}>
                        {msg.status === 'answered' ? 'Répondu' : 'En attente'}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '6px' }}>
                      {msg.douar}
                    </div>

                    <p style={{ fontSize: '0.82rem', color: '#334155', fontStyle: 'italic', marginBottom: '8px' }}>
                      "{msg.message}"
                    </p>

                    {msg.reply && (
                      <div style={{ background: '#ecfdf5', padding: '10px', borderRadius: '6px', fontSize: '0.8rem', color: '#065f46', borderLeft: '3px solid #10b981' }}>
                        <div style={{ fontWeight: 700, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <UserCheck size={14} /> {msg.technician_name || 'Conseiller ONCA'} :
                        </div>
                        {msg.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
