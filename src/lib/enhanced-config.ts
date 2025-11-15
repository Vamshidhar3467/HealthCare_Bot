// Enhanced Configuration and Utility Functions

import {
  LipSyncConfiguration,
  QualityProfile,
  VoiceProfile,
  PhonemeClassificationModel,
  PerformanceMetrics,
  QUALITY_PRESETS,
  DEFAULT_VOICE_PROFILES
} from './enhanced-types';

// Enhanced Lip Sync Configuration Manager
export class LipSyncConfigManager {
  private static instance: LipSyncConfigManager;
  private config: LipSyncConfiguration;
  private currentProfile: QualityProfile;
  private voiceProfile: VoiceProfile;

  private constructor() {
    this.config = this.getDefaultConfig();
    this.currentProfile = QUALITY_PRESETS.auto;
    this.voiceProfile = DEFAULT_VOICE_PROFILES.male;
    this.detectOptimalSettings();
  }

  static getInstance(): LipSyncConfigManager {
    if (!LipSyncConfigManager.instance) {
      LipSyncConfigManager.instance = new LipSyncConfigManager();
    }
    return LipSyncConfigManager.instance;
  }

  private getDefaultConfig(): LipSyncConfiguration {
    return {
      // Analysis settings
      fftSize: 1024,
      smoothingConstant: 0.4,
      confidenceThreshold: 0.3,
      energyThreshold: 0.1,
      
      // Animation settings
      springPhysics: {
        mouth: { stiffness: 120, damping: 0.7, mass: 1.0 },
        jaw: { stiffness: 80, damping: 0.8, mass: 1.2 },
        lips: { stiffness: 150, damping: 0.6, mass: 0.8 },
        tongue: { stiffness: 200, damping: 0.5, mass: 0.6 },
        cheeks: { stiffness: 60, damping: 0.9, mass: 1.5 },
        eyes: { stiffness: 300, damping: 0.4, mass: 0.4 },
        brows: { stiffness: 100, damping: 0.7, mass: 0.7 }
      },
      adaptiveFrameRate: true,
      maxFrameRate: 60,
      minFrameRate: 15,
      
      // Phoneme settings
      phonemeSmoothing: true,
      coarticulationEnabled: true,
      emotionalContextEnabled: true,
      
      // Performance settings
      performanceMonitoring: true,
      autoQualityAdjustment: true,
      syncCompensation: true
    };
  }

  private detectOptimalSettings() {
    // Detect device capabilities and adjust settings
    const isHighPerformanceDevice = this.detectDeviceCapabilities();
    
    if (isHighPerformanceDevice) {
      this.setQualityProfile('high');
    } else if (this.isLowEndDevice()) {
      this.setQualityProfile('low');
    } else {
      this.setQualityProfile('medium');
    }
    
    console.log(`Enhanced Lip Sync - Detected optimal profile: ${this.currentProfile.name}`);
  }

  private detectDeviceCapabilities(): boolean {
    // Check for high-performance indicators
    const isDesktop = !/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const hasWebGL2 = !!document.createElement('canvas').getContext('webgl2');
    const hasConcurrency = navigator.hardwareConcurrency >= 4;
    
    // Performance test
    const performanceScore = this.runPerformanceTest();
    
    return isDesktop && hasWebGL2 && hasConcurrency && performanceScore > 0.8;
  }

  private isLowEndDevice(): boolean {
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const lowConcurrency = navigator.hardwareConcurrency < 2;
    const performanceScore = this.runPerformanceTest();
    
    return isMobile && (lowConcurrency || performanceScore < 0.4);
  }

  private runPerformanceTest(): number {
    const start = performance.now();
    
    // Simple performance test: array operations
    const testArray = new Array(10000).fill(0).map(() => Math.random());
    const processed = testArray
      .map(x => Math.sin(x * Math.PI))
      .filter(x => x > 0)
      .reduce((sum, x) => sum + x, 0);
    
    const duration = performance.now() - start;
    
    // Score based on execution time (lower is better)
    // Good performance: <5ms, Poor performance: >20ms
    return Math.max(0, Math.min(1, (25 - duration) / 20));
  }

  setQualityProfile(profileName: keyof typeof QUALITY_PRESETS) {
    this.currentProfile = QUALITY_PRESETS[profileName];
    this.updateConfigFromProfile();
  }

  setVoiceProfile(gender: keyof typeof DEFAULT_VOICE_PROFILES) {
    this.voiceProfile = DEFAULT_VOICE_PROFILES[gender];
  }

  private updateConfigFromProfile() {
    this.config.fftSize = this.currentProfile.fftSize;
    this.config.smoothingConstant = this.currentProfile.smoothingConstant;
    this.config.confidenceThreshold = this.currentProfile.confidenceThreshold;
    this.config.maxFrameRate = this.currentProfile.updateRate;
    
    // Update enabled features
    this.config.coarticulationEnabled = this.currentProfile.enabledFeatures.coarticulation;
    this.config.emotionalContextEnabled = this.currentProfile.enabledFeatures.emotionalContext;
    this.config.autoQualityAdjustment = this.currentProfile.enabledFeatures.performanceMonitoring;
    this.config.syncCompensation = this.currentProfile.enabledFeatures.adaptiveSync;
  }

  getConfig(): LipSyncConfiguration {
    return { ...this.config };
  }

  getCurrentProfile(): QualityProfile {
    return { ...this.currentProfile };
  }

  getVoiceProfile(): VoiceProfile {
    return { ...this.voiceProfile };
  }

  updateConfig(updates: Partial<LipSyncConfiguration>) {
    this.config = { ...this.config, ...updates };
  }

  // Auto-adjust quality based on performance metrics
  adjustQualityBasedOnPerformance(metrics: PerformanceMetrics) {
    if (!this.config.autoQualityAdjustment) return;

    const avgFrameTime = metrics.avgProcessingTime;
    const frameDropRatio = metrics.frameDrops / Math.max(metrics.totalFrames, 1);

    // If performance is poor, reduce quality
    if (avgFrameTime > 20 || frameDropRatio > 0.1) {
      if (this.currentProfile.name === 'high') {
        this.setQualityProfile('medium');
        console.log('Enhanced Lip Sync - Auto-reduced quality to medium due to performance');
      } else if (this.currentProfile.name === 'medium') {
        this.setQualityProfile('low');
        console.log('Enhanced Lip Sync - Auto-reduced quality to low due to performance');
      }
    }
    // If performance is excellent, increase quality
    else if (avgFrameTime < 8 && frameDropRatio < 0.02) {
      if (this.currentProfile.name === 'low') {
        this.setQualityProfile('medium');
        console.log('Enhanced Lip Sync - Auto-increased quality to medium due to good performance');
      } else if (this.currentProfile.name === 'medium') {
        this.setQualityProfile('high');
        console.log('Enhanced Lip Sync - Auto-increased quality to high due to excellent performance');
      }
    }
  }
}

// Phoneme Classification Models with Enhanced Acoustic Data
export const ENHANCED_PHONEME_MODELS: Record<string, PhonemeClassificationModel> = {
  // Vowels with precise formant data
  'AA': {
    phoneme: 'AA',
    acousticSignature: {
      f1: [650, 750],
      f2: [1080, 1200],
      energy: [0.7, 0.9],
      spectralTilt: [-12, -8]
    },
    features: { voicing: true }
  },
  'AE': {
    phoneme: 'AE',
    acousticSignature: {
      f1: [550, 700],
      f2: [1600, 1900],
      energy: [0.6, 0.8],
      spectralTilt: [-10, -6]
    },
    features: { voicing: true }
  },
  'AH': {
    phoneme: 'AH',
    acousticSignature: {
      f1: [450, 650],
      f2: [1100, 1400],
      energy: [0.5, 0.7],
      spectralTilt: [-15, -10]
    },
    features: { voicing: true }
  },
  'AO': {
    phoneme: 'AO',
    acousticSignature: {
      f1: [450, 650],
      f2: [700, 1000],
      energy: [0.7, 0.9],
      spectralTilt: [-12, -8]
    },
    features: { voicing: true }
  },
  'E': {
    phoneme: 'E',
    acousticSignature: {
      f1: [400, 650],
      f2: [1700, 2100],
      energy: [0.6, 0.8],
      spectralTilt: [-8, -4]
    },
    features: { voicing: true }
  },
  'I': {
    phoneme: 'I',
    acousticSignature: {
      f1: [280, 400],
      f2: [1900, 2300],
      energy: [0.5, 0.7],
      spectralTilt: [-6, -2]
    },
    features: { voicing: true }
  },
  'O': {
    phoneme: 'O',
    acousticSignature: {
      f1: [450, 650],
      f2: [700, 1000],
      energy: [0.7, 0.9],
      spectralTilt: [-12, -8]
    },
    features: { voicing: true }
  },
  'U': {
    phoneme: 'U',
    acousticSignature: {
      f1: [250, 350],
      f2: [700, 1000],
      energy: [0.6, 0.8],
      spectralTilt: [-15, -10]
    },
    features: { voicing: true }
  },

  // Consonants with detailed spectral characteristics
  'B': {
    phoneme: 'B',
    acousticSignature: {
      energy: [0.2, 0.4],
      burstFreq: [500, 1500]
    },
    features: { closure: true, voicing: true }
  },
  'F': {
    phoneme: 'F',
    acousticSignature: {
      energy: [0.3, 0.5],
      fricativeFreq: [6000, 9000]
    },
    features: { fricative: true, voicing: false }
  },
  'S': {
    phoneme: 'S',
    acousticSignature: {
      energy: [0.4, 0.6],
      fricativeFreq: [7000, 10000]
    },
    features: { fricative: true, sibilant: true, voicing: false }
  },
  'T': {
    phoneme: 'T',
    acousticSignature: {
      energy: [0.1, 0.3],
      burstFreq: [3000, 6000]
    },
    features: { closure: true, voicing: false }
  },
  'R': {
    phoneme: 'R',
    acousticSignature: {
      f1: [350, 500],
      f2: [1200, 1600],
      f3: [1300, 1800],
      energy: [0.5, 0.7]
    },
    features: { approximant: true, voicing: true }
  },
  'W': {
    phoneme: 'W',
    acousticSignature: {
      f1: [250, 350],
      f2: [700, 1000],
      energy: [0.5, 0.7]
    },
    features: { approximant: true, voicing: true }
  },
  'CLOSED': {
    phoneme: 'CLOSED',
    acousticSignature: {
      energy: [0.0, 0.1]
    },
    features: { silence: true }
  }
};

// Performance Monitoring Utilities
export class PerformanceMonitor {
  private frameStartTime: number = 0;
  private frameCount: number = 0;
  private totalProcessingTime: number = 0;
  private frameDrops: number = 0;
  private lastMetricsReport: number = 0;
  private targetFrameTime: number = 16.67; // 60fps

  startFrame() {
    this.frameStartTime = performance.now();
  }

  endFrame() {
    const frameTime = performance.now() - this.frameStartTime;
    this.totalProcessingTime += frameTime;
    this.frameCount++;

    if (frameTime > this.targetFrameTime) {
      this.frameDrops++;
    }
  }

  getMetrics(): PerformanceMetrics {
    const avgProcessingTime = this.frameCount > 0 ? this.totalProcessingTime / this.frameCount : 0;
    
    return {
      avgProcessingTime,
      frameDrops: this.frameDrops,
      lastFrameTime: performance.now() - this.frameStartTime,
      totalFrames: this.frameCount,
      syncOffset: 0 // Will be set by sync manager
    };
  }

  reset() {
    this.frameStartTime = 0;
    this.frameCount = 0;
    this.totalProcessingTime = 0;
    this.frameDrops = 0;
  }

  shouldReportMetrics(): boolean {
    const now = performance.now();
    if (now - this.lastMetricsReport > 5000) { // Report every 5 seconds
      this.lastMetricsReport = now;
      return true;
    }
    return false;
  }
}

// Audio Analysis Utilities
export class AudioAnalysisUtils {
  // Calculate MFCC (Mel-frequency cepstral coefficients) for better phoneme classification
  static calculateMFCC(frequencyData: Uint8Array, sampleRate: number): Float32Array {
    const numMelFilters = 26;
    const numCoefficients = 13;
    const mfcc = new Float32Array(numCoefficients);
    
    // Convert to mel scale
    const melFilters = this.createMelFilterBank(frequencyData.length, sampleRate, numMelFilters);
    
    // Apply mel filters
    const melEnergies = new Float32Array(numMelFilters);
    for (let i = 0; i < numMelFilters; i++) {
      let energy = 0;
      for (let j = 0; j < frequencyData.length; j++) {
        energy += frequencyData[j] * melFilters[i][j];
      }
      melEnergies[i] = Math.log(Math.max(energy, 1e-10));
    }
    
    // DCT to get cepstral coefficients
    for (let i = 0; i < numCoefficients; i++) {
      let sum = 0;
      for (let j = 0; j < numMelFilters; j++) {
        sum += melEnergies[j] * Math.cos(i * (j + 0.5) * Math.PI / numMelFilters);
      }
      mfcc[i] = sum;
    }
    
    return mfcc;
  }

  private static createMelFilterBank(fftSize: number, sampleRate: number, numFilters: number): Float32Array[] {
    const melFilters: Float32Array[] = [];
    const nyquist = sampleRate / 2;
    
    // Convert to mel scale
    const melMin = this.hzToMel(0);
    const melMax = this.hzToMel(nyquist);
    const melPoints = new Array(numFilters + 2);
    
    for (let i = 0; i < numFilters + 2; i++) {
      melPoints[i] = this.melToHz(melMin + (melMax - melMin) * i / (numFilters + 1));
    }
    
    // Create triangular filters
    for (let i = 0; i < numFilters; i++) {
      const filter = new Float32Array(fftSize);
      const startFreq = melPoints[i];
      const centerFreq = melPoints[i + 1];
      const endFreq = melPoints[i + 2];
      
      for (let j = 0; j < fftSize; j++) {
        const freq = j * nyquist / fftSize;
        
        if (freq >= startFreq && freq <= centerFreq) {
          filter[j] = (freq - startFreq) / (centerFreq - startFreq);
        } else if (freq > centerFreq && freq <= endFreq) {
          filter[j] = (endFreq - freq) / (endFreq - centerFreq);
        }
      }
      
      melFilters.push(filter);
    }
    
    return melFilters;
  }

  private static hzToMel(hz: number): number {
    return 2595 * Math.log10(1 + hz / 700);
  }

  private static melToHz(mel: number): number {
    return 700 * (Math.pow(10, mel / 2595) - 1);
  }

  // Enhanced formant detection using LPC (Linear Predictive Coding)
  static detectFormantsLPC(audioData: Float32Array, sampleRate: number): { f1: number, f2: number, f3: number } {
    const order = 10; // LPC order
    const lpcCoeffs = this.calculateLPC(audioData, order);
    const roots = this.findLPCRoots(lpcCoeffs);
    
    // Convert roots to formant frequencies
    const formants = roots
      .filter(root => root.imaginary > 0 && Math.abs(root.real) < 1)
      .map(root => {
        const angle = Math.atan2(root.imaginary, root.real);
        const frequency = angle * sampleRate / (2 * Math.PI);
        const bandwidth = -Math.log(Math.sqrt(root.real * root.real + root.imaginary * root.imaginary)) * sampleRate / Math.PI;
        return { frequency: Math.abs(frequency), bandwidth };
      })
      .filter(formant => formant.frequency > 100 && formant.frequency < 4000 && formant.bandwidth < 500)
      .sort((a, b) => a.frequency - b.frequency);
    
    return {
      f1: formants[0]?.frequency || 0,
      f2: formants[1]?.frequency || 0,
      f3: formants[2]?.frequency || 0
    };
  }

  private static calculateLPC(audioData: Float32Array, order: number): Float32Array {
    // Simplified LPC calculation using autocorrelation method
    const autocorr = new Float32Array(order + 1);
    
    // Calculate autocorrelation
    for (let i = 0; i <= order; i++) {
      let sum = 0;
      for (let j = 0; j < audioData.length - i; j++) {
        sum += audioData[j] * audioData[j + i];
      }
      autocorr[i] = sum;
    }
    
    // Levinson-Durbin algorithm
    const lpc = new Float32Array(order + 1);
    lpc[0] = 1;
    
    let error = autocorr[0];
    
    for (let i = 1; i <= order; i++) {
      let sum = 0;
      for (let j = 1; j < i; j++) {
        sum += lpc[j] * autocorr[i - j];
      }
      
      const k = -(autocorr[i] + sum) / error;
      lpc[i] = k;
      
      for (let j = 1; j < i; j++) {
        lpc[j] += k * lpc[i - j];
      }
      
      error *= (1 - k * k);
    }
    
    return lpc;
  }

  private static findLPCRoots(lpcCoeffs: Float32Array): Array<{real: number, imaginary: number}> {
    // Simplified root finding - in practice would use more sophisticated methods
    const roots: Array<{real: number, imaginary: number}> = [];
    
    // For now, return placeholder roots
    // In a full implementation, you'd use polynomial root finding algorithms
    for (let i = 0; i < 5; i++) {
      const angle = (i + 1) * Math.PI / 6;
      const radius = 0.8;
      roots.push({
        real: radius * Math.cos(angle),
        imaginary: radius * Math.sin(angle)
      });
    }
    
    return roots;
  }
}

// Utility functions for browser compatibility and feature detection
export class BrowserCompatibilityUtils {
  static checkWebAudioSupport(): boolean {
    return !!(window.AudioContext || (window as any).webkitAudioContext);
  }

  static checkSpeechSynthesisSupport(): boolean {
    return 'speechSynthesis' in window;
  }

  static getOptimalAudioContextSettings(): AudioContextOptions {
    const sampleRate = this.getOptimalSampleRate();
    
    return {
      sampleRate,
      latencyHint: 'interactive'
    };
  }

  private static getOptimalSampleRate(): number {
    // Test different sample rates for optimal performance
    try {
      const testContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const nativeSampleRate = testContext.sampleRate;
      testContext.close();
      
      // Prefer 44.1kHz or 48kHz
      if (nativeSampleRate >= 44100) {
        return Math.min(nativeSampleRate, 48000);
      }
      
      return nativeSampleRate;
    } catch (error) {
      return 44100; // Fallback
    }
  }

  static isMobileDevice(): boolean {
    return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  static supportsOffscreenCanvas(): boolean {
    return typeof OffscreenCanvas !== 'undefined';
  }

  static measureAudioLatency(): Promise<number> {
    return new Promise((resolve) => {
      if (!this.checkWebAudioSupport()) {
        resolve(50); // Default estimate
        return;
      }

      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      
      oscillator.connect(gain);
      gain.connect(context.destination);
      
      oscillator.frequency.value = 440;
      gain.gain.value = 0.01; // Very quiet
      
      const startTime = performance.now();
      oscillator.start();
      
      setTimeout(() => {
        const latency = performance.now() - startTime;
        oscillator.stop();
        context.close();
        resolve(latency);
      }, 100);
    });
  }
}

// Export singleton instance
export const lipSyncConfig = LipSyncConfigManager.getInstance();