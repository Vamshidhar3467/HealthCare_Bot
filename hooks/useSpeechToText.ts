
import { useState, useRef, useCallback } from 'react';
import { getTranscription } from '../services/aiService';

interface SpeechToTextOptions {
  onTranscriptFinalized: (transcript: string) => void;
}

const SILENCE_THRESHOLD = 10; // Tune this value based on microphone sensitivity
const SILENCE_DURATION_MS = 3000;

export const useSpeechToText = (options: SpeechToTextOptions) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Refs for silence detection
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const hasSupport = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.AudioContext);

  const cleanup = useCallback(() => {
    if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
    }
    if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const stopRecordingAndTranscribe = useCallback(async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.onstop = async () => {
            setIsRecording(false);
            setIsTranscribing(true);

            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const audioFile = new File([audioBlob], "recording.webm", { type: "audio/webm" });

            try {
                const transcript = await getTranscription(audioFile);
                if (transcript) {
                    options.onTranscriptFinalized(transcript);
                }
            } catch (error) {
                console.error("Transcription failed", error);
            } finally {
                setIsTranscribing(false);
            }
        };
        cleanup();
    }
  }, [cleanup, options]);


  const startRecording = useCallback(async () => {
    if (isRecording || !hasSupport) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      // --- Silence Detection Setup ---
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;
      source.connect(analyser);

      const checkSilence = () => {
          if (!analyserRef.current) return;
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          const averageVolume = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

          if (averageVolume > SILENCE_THRESHOLD) {
              if (silenceTimerRef.current) {
                  clearTimeout(silenceTimerRef.current);
                  silenceTimerRef.current = null;
              }
          } else {
              if (!silenceTimerRef.current) {
                  silenceTimerRef.current = window.setTimeout(() => {
                      stopRecordingAndTranscribe();
                  }, SILENCE_DURATION_MS);
              }
          }
          animationFrameIdRef.current = requestAnimationFrame(checkSilence);
      };
      animationFrameIdRef.current = requestAnimationFrame(checkSilence);
      // --- End Silence Detection ---

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  }, [hasSupport, isRecording, stopRecordingAndTranscribe]);
  
  const toggleRecording = () => {
      if(isRecording) {
          stopRecordingAndTranscribe();
      } else {
          window.dispatchEvent(new CustomEvent('stop-all-audio'));
          startRecording();
      }
  }

  return { 
    isRecording, 
    isTranscribing, 
    toggleRecording,
    hasRecognitionSupport: hasSupport 
  };
};