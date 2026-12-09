// Speech synthesis and recognition utilities for ClinIQ Accessibility

export function speakText(text: string, langCode: string = 'en', onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported in this browser.');
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel(); // Stop any ongoing utterance
    const utterance = new SpeechSynthesisUtterance(text);

    // Map language code to standard speech synthesis BCP-47 tag
    const langMap: Record<string, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      ml: 'ml-IN',
      kn: 'kn-IN',
      bn: 'bn-IN',
      mr: 'mr-IN',
    };

    utterance.lang = langMap[langCode] || 'en-IN';
    utterance.rate = 0.95; // Slightly slower for clarity
    utterance.pitch = 1.0;

    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.error('TTS execution error:', err);
    if (onEnd) onEnd();
    return false;
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Browser Web Speech Recognition with simulated fallback
export interface SpeechRecognitionController {
  start: (onResult: (transcript: string) => void, onError: (err: string) => void) => void;
  stop: () => void;
  isSupported: boolean;
}

export function createSpeechRecognizer(langCode: string = 'en'): SpeechRecognitionController {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      isSupported: false,
      start: (onResult, onError) => {
        onError('Voice recognition not natively supported on this browser. Voice simulation will be used.');
      },
      stop: () => {},
    };
  }

  let recognitionInstance: any = null;

  return {
    isSupported: true,
    start: (onResult, onError) => {
      try {
        recognitionInstance = new SpeechRecognition();
        const langMap: Record<string, string> = {
          en: 'en-IN',
          hi: 'hi-IN',
          ta: 'ta-IN',
          te: 'te-IN',
          ml: 'ml-IN',
          kn: 'kn-IN',
          bn: 'bn-IN',
          mr: 'mr-IN',
        };
        recognitionInstance.lang = langMap[langCode] || 'en-IN';
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;

        recognitionInstance.onresult = (event: any) => {
          if (event.results && event.results[0] && event.results[0][0]) {
            const transcript = event.results[0][0].transcript;
            onResult(transcript);
          }
        };

        recognitionInstance.onerror = (event: any) => {
          console.warn('Speech recognition error event:', event);
          onError(event.error || 'Microphone input error');
        };

        recognitionInstance.start();
      } catch (err: any) {
        onError(err.message || 'Could not access microphone');
      }
    },
    stop: () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (e) {
          // Ignore
        }
      }
    },
  };
}
