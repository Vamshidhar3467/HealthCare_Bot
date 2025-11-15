// Enhanced Types and Interfaces for Lip Sync System

export interface PhonemeData {
  phoneme: string;
  intensity: number;
  confidence: number;
  timestamp: number;
  duration: number;
  blendIn?: CoarticulationData;
  blendOut?: CoarticulationData;
  acousticFeatures?: AcousticFeatures;
}

export interface CoarticulationData {
  fromPhoneme?: string;
  toPhoneme?: string;
  blend: number;
  duration: number;
}

export interface AcousticFeatures {
  energy: number;
  spectralCentroid: number;
  spectralRolloff: number;
  zcr: number; // Zero crossing rate
  highFreqRatio: number;
  formants: {
    f1: number;
    f2: number;
    f3: number;
  };
  voicing: boolean;
}

export interface MorphTargetAnimation {
  targetName: string;
  currentValue: number;
  targetValue: number;
  velocity: number;
  category: MorphTargetCategory;
}

export type MorphTargetCategory = 'mouth' | 'jaw' | 'lips' | 'tongue' | 'cheeks' | 'eyes' | 'brows';

export interface SpringPhysicsConfig {
  stiffness: number;
  damping: number;
  mass?: number;
}

export interface EmotionalContext {
  emotion: EmotionType;
  intensity: number;
  duration?: number;
  transitionDuration?: number;
}

export type EmotionType = 'neutral' | 'happy' | 'sad' | 'surprised' | 'angry' | 'excited' | 'confused' | 'disgusted';

export interface EmotionalModifiers {
  eyeModifier: number;
  browModifier: number;
  cheekModifier: number;
  jawModifier: number;
  mouthCornerModifier: number;
  noseModifier?: number;
}

export interface PerformanceMetrics {
  avgProcessingTime: number;
  frameDrops: number;
  lastFrameTime: number;
  totalFrames: number;
  phonemeAccuracy?: number;
  syncOffset: number;
}

export interface LipSyncConfiguration {
  // Analysis settings
  fftSize: number;
  smoothingConstant: number;
  confidenceThreshold: number;
  energyThreshold: number;
  
  // Animation settings
  springPhysics: Record<MorphTargetCategory, SpringPhysicsConfig>;
  adaptiveFrameRate: boolean;
  maxFrameRate: number;
  minFrameRate: number;
  
  // Phoneme settings
  phonemeSmoothing: boolean;
  coarticulationEnabled: boolean;
  emotionalContextEnabled: boolean;
  
  // Performance settings
  performanceMonitoring: boolean;
  autoQualityAdjustment: boolean;
  syncCompensation: boolean;
}

export interface VoiceProfile {
  name: string;
  gender: 'male' | 'female' | 'child';
  formantOffsets: {
    f1: number;
    f2: number;
    f3: number;
  };
  energyProfile: {
    vowelBoost: number;
    consonantReduction: number;
  };
  timingProfile: {
    speechRate: number;
    pauseDuration: number;
    phonemeDuration: number;
  };
}

export interface PhonemeClassificationModel {
  phoneme: string;
  acousticSignature: {
    f1?: [number, number];
    f2?: [number, number];
    f3?: [number, number];
    energy: [number, number];
    spectralTilt?: [number, number];
    fricativeFreq?: [number, number];
    burstFreq?: [number, number];
  };
  features: {
    closure?: boolean;
    fricative?: boolean;
    sibilant?: boolean;
    nasal?: boolean;
    lateral?: boolean;
    approximant?: boolean;
    voicing?: boolean;
    aspiration?: boolean;
    silence?: boolean;
  };
}

export interface LipSyncEvent {
  type: 'phoneme' | 'phonemeAnalysis' | 'phonemeBlend' | 'emotion' | 'volume' | 'speakStart' | 'speakEnd';
  detail: {
    phoneme?: string;
    strength?: number;
    confidence?: number;
    intensity?: number;
    emotion?: EmotionType;
    mouthOpen?: number;
    timestamp?: number;
    syncCompensated?: boolean;
    realTimeAnalysis?: boolean;
    acousticFeatures?: AcousticFeatures;
    blendIn?: CoarticulationData;
    blendOut?: CoarticulationData;
  };
}

export interface AudioAnalysisResult {
  phoneme: string;
  confidence: number;
  intensity: number;
  features: AcousticFeatures;
  timestamp: number;
}

export interface SyncCompensationData {
  measuredOffset: number;
  adaptiveOffset: number;
  lastCalibration: number;
  calibrationAccuracy: number;
}

export interface QualityProfile {
  name: 'high' | 'medium' | 'low' | 'auto';
  fftSize: number;
  updateRate: number;
  smoothingConstant: number;
  confidenceThreshold: number;
  enabledFeatures: {
    realTimeAnalysis: boolean;
    coarticulation: boolean;
    emotionalContext: boolean;
    adaptiveSync: boolean;
    performanceMonitoring: boolean;
  };
}

export interface DebugInfo {
  currentPhoneme: string;
  confidence: number;
  intensity: number;
  emotion: EmotionType;
  isRealTimeAnalysis: boolean;
  performanceMetrics: PerformanceMetrics;
  syncOffset: number;
  phonemeHistory: Array<{
    phoneme: string;
    confidence: number;
    timestamp: number;
  }>;
  eventLog: string[];
}

// Event type definitions for better type safety
export interface AvatarPhonemeEvent extends CustomEvent {
  detail: {
    phoneme: string;
    strength: number;
    confidence?: number;
    realTimeAnalysis?: boolean;
    blendIn?: CoarticulationData;
    blendOut?: CoarticulationData;
  };
}

export interface AvatarPhonemeAnalysisEvent extends CustomEvent {
  detail: {
    phoneme: string;
    confidence: number;
    intensity: number;
    timestamp: number;
    syncCompensated: boolean;
    acousticFeatures?: AcousticFeatures;
  };
}

export interface AvatarEmotionEvent extends CustomEvent {
  detail: {
    emotion: EmotionType;
    intensity?: number;
    duration?: number;
  };
}

export interface BotAudioVolumeEvent extends CustomEvent {
  detail: {
    mouthOpen: number;
  };
}

// Configuration presets
export const QUALITY_PRESETS: Record<string, QualityProfile> = {
  high: {
    name: 'high',
    fftSize: 2048,
    updateRate: 60,
    smoothingConstant: 0.3,
    confidenceThreshold: 0.2,
    enabledFeatures: {
      realTimeAnalysis: true,
      coarticulation: true,
      emotionalContext: true,
      adaptiveSync: true,
      performanceMonitoring: true
    }
  },
  medium: {
    name: 'medium',
    fftSize: 1024,
    updateRate: 30,
    smoothingConstant: 0.5,
    confidenceThreshold: 0.3,
    enabledFeatures: {
      realTimeAnalysis: true,
      coarticulation: true,
      emotionalContext: false,
      adaptiveSync: true,
      performanceMonitoring: false
    }
  },
  low: {
    name: 'low',
    fftSize: 512,
    updateRate: 15,
    smoothingConstant: 0.7,
    confidenceThreshold: 0.4,
    enabledFeatures: {
      realTimeAnalysis: false,
      coarticulation: false,
      emotionalContext: false,
      adaptiveSync: false,
      performanceMonitoring: false
    }
  },
  auto: {
    name: 'auto',
    fftSize: 1024,
    updateRate: 30,
    smoothingConstant: 0.4,
    confidenceThreshold: 0.3,
    enabledFeatures: {
      realTimeAnalysis: true,
      coarticulation: true,
      emotionalContext: false,
      adaptiveSync: true,
      performanceMonitoring: true
    }
  }
};

export const DEFAULT_VOICE_PROFILES: Record<string, VoiceProfile> = {
  male: {
    name: 'Male Adult',
    gender: 'male',
    formantOffsets: { f1: -50, f2: -100, f3: -150 },
    energyProfile: { vowelBoost: 1.0, consonantReduction: 0.9 },
    timingProfile: { speechRate: 1.0, pauseDuration: 1.0, phonemeDuration: 1.0 }
  },
  female: {
    name: 'Female Adult',
    gender: 'female',
    formantOffsets: { f1: 50, f2: 150, f3: 200 },
    energyProfile: { vowelBoost: 1.1, consonantReduction: 0.85 },
    timingProfile: { speechRate: 1.1, pauseDuration: 0.9, phonemeDuration: 0.95 }
  },
  child: {
    name: 'Child',
    gender: 'child',
    formantOffsets: { f1: 100, f2: 300, f3: 400 },
    energyProfile: { vowelBoost: 1.2, consonantReduction: 0.8 },
    timingProfile: { speechRate: 1.2, pauseDuration: 0.8, phonemeDuration: 0.9 }
  }
};

// Utility type guards
export function isPhonemeEvent(event: Event): event is AvatarPhonemeEvent {
  return event.type === 'avatarPhoneme';
}

export function isPhonemeAnalysisEvent(event: Event): event is AvatarPhonemeAnalysisEvent {
  return event.type === 'avatarPhonemeAnalysis';
}

export function isEmotionEvent(event: Event): event is AvatarEmotionEvent {
  return event.type === 'avatarEmotion';
}

export function isVolumeEvent(event: Event): event is BotAudioVolumeEvent {
  return event.type === 'botAudioVolume';
}