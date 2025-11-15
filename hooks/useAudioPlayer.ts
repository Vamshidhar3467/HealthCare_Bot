import { useState, useEffect, useRef, useCallback } from 'react';

let uniqueId = 0;
const getUniqueId = () => uniqueId++;
let isSpeechSynthesisActive = false;

// Simple and accurate phoneme generation for your viseme targets
function generateVisemeSequence(text: string): Array<{phoneme: string, duration: number, timestamp: number}> {
  const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
  const phonemes: Array<{phoneme: string, duration: number, timestamp: number}> = [];
  let currentTime = 0;
  
  const baseWPM = 140; // Slightly slower for better sync
  const msPerWord = (60 * 1000) / baseWPM;
  
  words.forEach((word, wordIndex) => {
    if (wordIndex > 0) {
      // Brief pause between words
      phonemes.push({phoneme: "CLOSED", duration: 120, timestamp: currentTime});
      currentTime += 120;
    }
    
    const wordDuration = (word.length / 4.5) * msPerWord;
    const wordPhonemes = wordToVisemePhonemes(word);
    const phonemeDuration = wordDuration / Math.max(wordPhonemes.length, 1);
    
    wordPhonemes.forEach(phoneme => {
      phonemes.push({phoneme, duration: phonemeDuration, timestamp: currentTime});
      currentTime += phonemeDuration;
    });
  });
  
  return phonemes;
}

// Convert words to phonemes that match your viseme targets
function wordToVisemePhonemes(word: string): string[] {
  const phonemes: string[] = [];
  
  for (let i = 0; i < word.length; i++) {
    const char = word[i];
    const nextChar = word[i + 1];
    
    // Handle digraphs first
    if (char === 't' && nextChar === 'h') {
      phonemes.push('TH');
      i++; // Skip next character
      continue;
    }
    if (char === 'c' && nextChar === 'h') {
      phonemes.push('CH');
      i++;
      continue;
    }
    if (char === 's' && nextChar === 'h') {
      phonemes.push('SH');
      i++;
      continue;
    }
    
    // Vowels - map to your available visemes
    if (['a', 'á', 'à', 'â'].includes(char)) {
      phonemes.push('AA');
    }
    else if (['e', 'é', 'è', 'ê'].includes(char)) {
      phonemes.push('E');
    }
    else if (['i', 'í', 'ì', 'î'].includes(char)) {
      phonemes.push('I');
    }
    else if (['o', 'ó', 'ò', 'ô'].includes(char)) {
      phonemes.push('O');
    }
    else if (['u', 'ú', 'ù', 'û'].includes(char)) {
      phonemes.push('U');
    }
    
    // Consonants - map to your available visemes
    else if (['b', 'p'].includes(char)) phonemes.push('B');
    else if (['m'].includes(char)) phonemes.push('M');
    else if (['f', 'v'].includes(char)) phonemes.push('F');
    else if (['w'].includes(char)) phonemes.push('W');
    else if (['s', 'z'].includes(char)) phonemes.push('S');
    else if (['t', 'd'].includes(char)) phonemes.push('T');
    else if (['n'].includes(char)) phonemes.push('N');
    else if (['l'].includes(char)) phonemes.push('L');
    else if (['r'].includes(char)) phonemes.push('R');
    else if (['k', 'c', 'g', 'q'].includes(char)) phonemes.push('K');
    else if (['j'].includes(char)) phonemes.push('CH');
    else if (['h'].includes(char)) phonemes.push('AA'); // Soft vowel for h
    else if (['y'].includes(char)) phonemes.push('I');
    else {
      // For unknown characters, use a neutral vowel
      phonemes.push('AA');
    }
  }
  
  return phonemes;
}

export const useAudioPlayer = (text: string, voice: string, options?: { onEnd?: () => void }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const textRef = useRef(text);
    const voiceRef = useRef(voice);
    const hookId = useRef(getUniqueId()).current;
    
    const phonemeTimeoutRefs = useRef<NodeJS.Timeout[]>([]);

    // Handle play requests from other instances
    useEffect(() => {
        const handlePlayRequest = (event: Event) => {
            const customEvent = event as CustomEvent<{ id: number }>;
            if (customEvent.detail.id !== hookId) {
                if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                    window.speechSynthesis.cancel();
                    setIsPlaying(false);
                    setIsPaused(false);
                }
            }
        };
        window.addEventListener('audio-play-request', handlePlayRequest);
        return () => window.removeEventListener('audio-play-request', handlePlayRequest);
    }, [hookId]);

    // Update refs when props change
    useEffect(() => {
        textRef.current = text;
        voiceRef.current = voice;

        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            setIsPaused(false);
            isSpeechSynthesisActive = false;
        }
        
        phonemeTimeoutRefs.current.forEach(timeout => clearTimeout(timeout));
        phonemeTimeoutRefs.current = [];
        
        setError(null);

        return () => {
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                window.speechSynthesis.cancel();
                isSpeechSynthesisActive = false;
            }
            phonemeTimeoutRefs.current.forEach(timeout => clearTimeout(timeout));
        };
    }, [text, voice]);

    const startVisemeAnimation = useCallback((textToSpeak: string) => {
        console.log("🎬 Starting viseme animation for:", textToSpeak.substring(0, 50) + "...");
        
        const phonemes = generateVisemeSequence(textToSpeak);
        
        // Clear existing timeouts
        phonemeTimeoutRefs.current.forEach(timeout => clearTimeout(timeout));
        phonemeTimeoutRefs.current = [];
        
        // Schedule phoneme events - NO intensity parameter, let Avatar3D handle it
        phonemes.forEach((phonemeData, index) => {
            const timeout = setTimeout(() => {
                console.log(`📢 Phoneme: ${phonemeData.phoneme}`);
                
                // Send phoneme without strength - Avatar3D will use its own intensity mapping
                window.dispatchEvent(new CustomEvent("avatarPhoneme", {
                    detail: {
                        phoneme: phonemeData.phoneme,
                        // Don't send strength - let Avatar3D use predefined intensities
                        confidence: 0.9
                    }
                }));
                
            }, phonemeData.timestamp);
            
            phonemeTimeoutRefs.current.push(timeout);
        });
        
        console.log(`📊 Scheduled ${phonemes.length} phonemes`);
        
    }, []);
    
    const stopVisemeAnimation = useCallback(() => {
        console.log("🛑 Stopping viseme animation");
        
        phonemeTimeoutRefs.current.forEach(timeout => clearTimeout(timeout));
        phonemeTimeoutRefs.current = [];
        
        // Close mouth
        window.dispatchEvent(new CustomEvent("avatarPhoneme", { 
            detail: { phoneme: "CLOSED" } 
        }));
    }, []);

    const play = useCallback(async () => {
        window.dispatchEvent(new CustomEvent('audio-play-request', { detail: { id: hookId } }));

        if (isPaused && window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsPlaying(true);
            setIsPaused(false);
            return;
        }
        
        if (isPlaying || isSpeechSynthesisActive || window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            return;
        }
        
        isSpeechSynthesisActive = true;
        setError(null);
        setIsLoading(true);
        setIsPaused(false);

        try {
            if (!window.speechSynthesis) {
                throw new Error('Web Speech API not supported in this browser');
            }
            
            if (!textRef.current || textRef.current.trim().length === 0) {
                console.warn('No text provided for speech synthesis');
                setIsLoading(false);
                setError('No text to speak');
                return;
            }
            
            console.log('🎤 Starting speech synthesis with viseme animation');
            window.speechSynthesis.cancel();

            if (textRef.current !== text || voiceRef.current !== voice) {
                setIsLoading(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(textRef.current.trim());
            
            const setVoiceForUtterance = () => {
                const voices = window.speechSynthesis.getVoices();
                if (voices.length > 0) {
                    let selectedVoice = null;
                    
                    if (voiceRef.current) {
                        selectedVoice = voices.find(v => v.name === voiceRef.current || v.lang === voiceRef.current);
                    }
                    
                    if (!selectedVoice) {
                        selectedVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
                    }
                    
                    if (selectedVoice) {
                        utterance.voice = selectedVoice;
                        console.log(`🗣️ Selected voice: ${selectedVoice.name} (${selectedVoice.lang})`);
                    }
                }
            };
            
            setVoiceForUtterance();
            
            if (window.speechSynthesis.getVoices().length === 0) {
                const handleVoicesChanged = () => {
                    setVoiceForUtterance();
                    window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
                };
                window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
            }

            // Optimize speech rate for better lip sync
            utterance.rate = 0.85;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            utterance.onstart = () => {
                console.log('🎤 Speech synthesis started');
                setIsPlaying(true);
                setIsLoading(false);
                setIsPaused(false);
                window.dispatchEvent(new Event("avatarSpeakStart"));
                startVisemeAnimation(textRef.current);
            };

            utterance.onpause = () => {
                setIsPlaying(false);
                setIsPaused(true);
            };

            utterance.onresume = () => {
                setIsPlaying(true);
                setIsPaused(false);
            };

            utterance.onend = () => {
                console.log('🎤 Speech synthesis ended');
                setIsPlaying(false);
                setIsPaused(false);
                isSpeechSynthesisActive = false;
                stopVisemeAnimation();
                window.dispatchEvent(new Event("avatarSpeakEnd"));
                options?.onEnd?.();
            };

            utterance.onerror = (e) => {
                console.error("Speech synthesis failed:", e);
                setError(`Speech synthesis failed: ${e.error || 'Unknown error'}`);
                setIsLoading(false);
                setIsPlaying(false);
                setIsPaused(false);
                isSpeechSynthesisActive = false;
                stopVisemeAnimation();
            };

            const startSpeech = () => {
                try {
                    if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending && isSpeechSynthesisActive) {
                        console.log('🚀 Starting speech synthesis...');
                        window.speechSynthesis.speak(utterance);
                        
                        setTimeout(() => {
                            if (isSpeechSynthesisActive && !window.speechSynthesis.speaking && !isPlaying) {
                                console.warn('Speech synthesis may have failed to start');
                                setError('Speech synthesis failed to start. Please try again.');
                                setIsLoading(false);
                                isSpeechSynthesisActive = false;
                            }
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Error starting speech synthesis:', error);
                    setError('Failed to start speech synthesis');
                    setIsLoading(false);
                    isSpeechSynthesisActive = false;
                }
            };
            
            setTimeout(startSpeech, 100);

        } catch (error) {
            console.error('Failed to start speech synthesis:', error);
            setError('Audio generation failed. Please try again.');
            setIsLoading(false);
            setIsPlaying(false);
            setIsPaused(false);
            isSpeechSynthesisActive = false;
        }
    }, [isPaused, isPlaying, text, voice, options, hookId, startVisemeAnimation, stopVisemeAnimation]);

    const pause = useCallback(() => {
        if (isPlaying && window.speechSynthesis.speaking) {
            window.speechSynthesis.pause();
        }
    }, [isPlaying]);

    const stop = useCallback(() => {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            setIsPaused(false);
            isSpeechSynthesisActive = false;
            stopVisemeAnimation();
            window.dispatchEvent(new Event("avatarSpeakEnd"));
            options?.onEnd?.();
        }
    }, [options, stopVisemeAnimation]);

    // Handle global stop events
    useEffect(() => {
        const handleStopAllAudio = () => {
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                window.speechSynthesis.cancel();
                setIsPlaying(false);
                setIsPaused(false);
                isSpeechSynthesisActive = false;
                stopVisemeAnimation();
                window.dispatchEvent(new Event("avatarSpeakEnd"));
            }
        };
        window.addEventListener('stop-all-audio', handleStopAllAudio);
        return () => window.removeEventListener('stop-all-audio', handleStopAllAudio);
    }, [stopVisemeAnimation]);

    return { isLoading, isPlaying, isPaused, error, play, pause, stop };
};