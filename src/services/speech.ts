// Web Speech API Voice Synthesizer for Nabta (French & Moroccan Arabic)
import type { Language } from '../types';

export const speakText = (text: string, lang: Language = 'fr'): Promise<void> => {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.');
      resolve();
      return;
    }

    window.speechSynthesis.cancel(); // Stop any previous speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly slower for clarity
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const targetLangCode = (lang === 'fr') ? 'fr' : 'ar';
    
    // Find matching voice
    const matchedVoice = voices.find(v => v.lang.startsWith(targetLangCode));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    utterance.lang = (lang === 'fr') ? 'fr-FR' : 'ar-SA';

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
};

export const stopSpeech = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
