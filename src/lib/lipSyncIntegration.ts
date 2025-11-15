// Enhanced Lip Sync Integration Utilities
import { 
  LipSyncConfigManager, 
  PerformanceMonitor, 
  AudioAnalysisUtils,
  BrowserCompatibilityUtils 
} from './enhanced-config';
import { 
  LipSyncEvent, 
  DebugInfo, 
  QualityProfile 
} from './enhanced-types';

export class LipSyncIntegrationManager {
  private static instance: LipSyncIntegrationManager;
  private configManager: LipSyncConfigManager;
  private performanceMonitor: PerformanceMonitor;
  private isInitialized: boolean = false;
  private eventListeners: Map<string, EventListener[]> = new Map();

  private constructor() {
    this.configManager = LipSyncConfigManager.getInstance();
    this.performanceMonitor = new PerformanceMonitor();
  }

  static getInstance(): LipSyncIntegrationManager {
    if (!LipSyncIntegrationManager.instance) {
      LipSyncIntegrationManager.instance = new LipSyncIntegrationManager();
    }
    return LipSyncIntegrationManager.instance;
  }

  // Initialize the enhanced lip sync system
  async initialize(options: {
    qualityProfile?: 'high' | 'medium' | 'low' | 'auto';
    voiceProfile?: 'male' | 'female' | 'child';
    enableDebug?: boolean;
  } = {}) {
    if (this.isInitialized) {
      console.warn('Enhanced Lip Sync already initialized');
      return;
    }

    console.log('🎭 Initializing Enhanced Lip Sync System...');

    // Check browser compatibility
    this.checkCompatibility();

    // Set up configuration
    if (options.qualityProfile) {
      this.configManager.setQualityProfile(options.qualityProfile);
    }
    if (options.voiceProfile) {
      this.configManager.setVoiceProfile(options.voiceProfile);
    }

    // Measure audio latency for sync compensation
    const latency = await BrowserCompatibilityUtils.measureAudioLatency();
    console.log(`📊 Measured audio latency: ${latency.toFixed(1)}ms`);

    // Set up performance monitoring
    this.setupPerformanceMonitoring();

    // Set up global event handlers
    this.setupGlobalEventHandlers();

    this.isInitialized = true;
    console.log('✅ Enhanced Lip Sync System initialized successfully');

    // Dispatch initialization event
    window.dispatchEvent(new CustomEvent('enhancedLipSyncInitialized', {
      detail: {
        qualityProfile: this.configManager.getCurrentProfile(),
        voiceProfile: this.configManager.getVoiceProfile(),
        latency
      }
    }));
  }

  private checkCompatibility() {
    const issues: string[] = [];

    if (!BrowserCompatibilityUtils.checkWebAudioSupport()) {
      issues.push('Web Audio API not supported');
    }

    if (!BrowserCompatibilityUtils.checkSpeechSynthesisSupport()) {
      issues.push('Speech Synthesis API not supported');
    }

    if (issues.length > 0) {
      console.warn('⚠️ Compatibility issues detected:', issues);
      // Fallback to basic mode
      this.configManager.setQualityProfile('low');
    }
  }

  private setupPerformanceMonitoring() {
    // Monitor performance every 5 seconds
    setInterval(() => {
      if (this.performanceMonitor.shouldReportMetrics()) {
        const metrics = this.performanceMonitor.getMetrics();
        
        // Auto-adjust quality based on performance
        this.configManager.adjustQualityBasedOnPerformance(metrics);
        
        // Dispatch performance event
        window.dispatchEvent(new CustomEvent('lipSyncPerformanceUpdate', {
          detail: metrics
        }));
      }
    }, 5000);
  }

  private setupGlobalEventHandlers() {
    // Listen for window focus/blur to pause/resume analysis
    window.addEventListener('blur', () => {
      this.pauseAnalysis();
    });

    window.addEventListener('focus', () => {
      this.resumeAnalysis();
    });

    // Handle page unload
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });
  }

  // Event management utilities
  addEventListener(eventType: string, listener: EventListener) {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)!.push(listener);
    window.addEventListener(eventType, listener);
  }

  removeEventListener(eventType: string, listener: EventListener) {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
        window.removeEventListener(eventType, listener);
      }
    }
  }

  // Testing utilities
  runDiagnostics(): Promise<{
    compatibility: boolean;
    performance: number;
    latency: number;
    recommendations: string[];
  }> {
    return new Promise(async (resolve) => {
      console.log('🔧 Running Enhanced Lip Sync diagnostics...');

      const results = {
        compatibility: true,
        performance: 0,
        latency: 0,
        recommendations: [] as string[]
      };

      // Check compatibility
      if (!BrowserCompatibilityUtils.checkWebAudioSupport()) {
        results.compatibility = false;
        results.recommendations.push('Update to a modern browser with Web Audio API support');
      }

      // Measure performance
      const perfStart = performance.now();
      const testArray = new Array(50000).fill(0).map(() => Math.random());
      testArray.forEach(x => Math.sin(x * Math.PI));
      const perfTime = performance.now() - perfStart;
      results.performance = Math.max(0, 100 - perfTime); // Higher is better

      if (results.performance < 50) {
        results.recommendations.push('Consider using "low" quality profile for better performance');
      }

      // Measure latency
      results.latency = await BrowserCompatibilityUtils.measureAudioLatency();

      if (results.latency > 100) {
        results.recommendations.push('High audio latency detected - sync compensation enabled');
      }

      console.log('📊 Diagnostics completed:', results);
      resolve(results);
    });
  }

  // Test phoneme sequence
  testPhonemeSequence(phonemes: string[] = ['AA', 'E', 'I', 'O', 'U', 'B', 'F', 'S', 'T', 'R']) {
    console.log('🧪 Testing phoneme sequence...');
    
    phonemes.forEach((phoneme, index) => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('avatarPhoneme', {
          detail: {
            phoneme,
            strength: 0.8,
            confidence: 0.9,
            realTimeAnalysis: false
          }
        }));
        
        console.log(`Testing phoneme: ${phoneme}`);
      }, index * 600);
    });

    // Close mouth at the end
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('avatarPhoneme', {
        detail: {
          phoneme: 'CLOSED',
          strength: 0,
          confidence: 1.0
        }
      }));
      console.log('✅ Phoneme test sequence completed');
    }, phonemes.length * 600);
  }

  // Test emotional expressions
  testEmotionalExpressions() {
    const emotions = ['happy', 'sad', 'surprised', 'angry', 'excited', 'neutral'];
    
    console.log('😊 Testing emotional expressions...');
    
    emotions.forEach((emotion, index) => {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('avatarEmotion', {
          detail: {
            emotion,
            intensity: 0.8,
            duration: 2000
          }
        }));
        
        console.log(`Testing emotion: ${emotion}`);
      }, index * 2500);
    });
  }

  // Get current debug information
  getDebugInfo(): DebugInfo {
    const metrics = this.performanceMonitor.getMetrics();
    
    return {
      currentPhoneme: '',
      confidence: 0,
      intensity: 0,
      emotion: 'neutral',
      isRealTimeAnalysis: false,
      performanceMetrics: metrics,
      syncOffset: 0,
      phonemeHistory: [],
      eventLog: []
    };
  }

  // Quality profile management
  setQualityProfile(profile: 'high' | 'medium' | 'low' | 'auto') {
    this.configManager.setQualityProfile(profile);
    console.log(`🎛️ Quality profile changed to: ${profile}`);
    
    window.dispatchEvent(new CustomEvent('lipSyncQualityChanged', {
      detail: { profile: this.configManager.getCurrentProfile() }
    }));
  }

  getCurrentQuality(): QualityProfile {
    return this.configManager.getCurrentProfile();
  }

  // Voice profile management
  setVoiceProfile(gender: 'male' | 'female' | 'child') {
    this.configManager.setVoiceProfile(gender);
    console.log(`🗣️ Voice profile changed to: ${gender}`);
  }

  // Pause/resume analysis
  pauseAnalysis() {
    window.dispatchEvent(new CustomEvent('lipSyncPause'));
  }

  resumeAnalysis() {
    window.dispatchEvent(new CustomEvent('lipSyncResume'));
  }

  // Cleanup
  cleanup() {
    console.log('🧹 Cleaning up Enhanced Lip Sync System...');
    
    // Remove all event listeners
    this.eventListeners.forEach((listeners, eventType) => {
      listeners.forEach(listener => {
        window.removeEventListener(eventType, listener);
      });
    });
    this.eventListeners.clear();

    // Reset performance monitor
    this.performanceMonitor.reset();
    
    this.isInitialized = false;
  }
}

// Export singleton instance
export const lipSyncIntegration = LipSyncIntegrationManager.getInstance();

// Convenience functions for easy integration
export function initializeEnhancedLipSync(options?: {
  qualityProfile?: 'high' | 'medium' | 'low' | 'auto';
  voiceProfile?: 'male' | 'female' | 'child';
  enableDebug?: boolean;
}) {
  return lipSyncIntegration.initialize(options);
}

export function testLipSync() {
  lipSyncIntegration.testPhonemeSequence();
}

export function testEmotions() {
  lipSyncIntegration.testEmotionalExpressions();
}

export function runDiagnostics() {
  return lipSyncIntegration.runDiagnostics();
}

export function setQuality(profile: 'high' | 'medium' | 'low' | 'auto') {
  lipSyncIntegration.setQualityProfile(profile);
}

export function setVoice(gender: 'male' | 'female' | 'child') {
  lipSyncIntegration.setVoiceProfile(gender);
}