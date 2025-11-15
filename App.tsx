import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Message, Sender, MessageType, ViewMode } from './types';
import { getChatResponse, getVisionResponse, languageToVoicesMap } from './services/aiService';
import ChatHeader from './src/components/ChatHeader';
import ChatView from './src/components/ChatView';
import VoiceView from './src/components/VoiceView';
import Avatar3D from './src/components/Avatar3D';

// Enhanced Lip Sync Integration
import {
  lipSyncIntegration,
  initializeEnhancedLipSync,
  testLipSync,
  testEmotions,
  runDiagnostics,
  setQuality,
  setVoice
} from './src/lib/lipSyncIntegration';

const initialMessage: Message = {
  id: 'initial-message',
  text: 'Hello! I am your AI Medical Assistant. You can ask me health-related questions or upload a medical report for a simple summary.',
  sender: Sender.Bot,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  type: MessageType.Text,
  read: true,
};

const languageChangeMessages: { [key: string]: string } = {
  English: 'Language has been changed to English.',
  Hindi: 'भाषा हिंदी में बदल दी गई है।',
  Spanish: 'El idioma ha sido cambiado a Español.',
  Telugu: 'భాష తెలుగుకి మార్చబడింది.',
  Marathi: 'भाषा मराठी मध्ये बदलली आहे.',
  Tamil: 'மொழி தமிழாக மாற்றப்பட்டது.',
  Kannada: 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.',
  Bengali: 'ভাষা বাংলায় পরিবর্তন করা হয়েছে।',
  Gujarati: 'ભાષા ગુજરાતીમાં બદલાઈ ગઈ છે.',
};

// Voice profile mapping for enhanced lip sync
const getVoiceProfile = (voiceName: string, language: string): 'male' | 'female' | 'child' => {
  const lowerVoice = voiceName.toLowerCase();
  
  // Detect gender from voice name patterns
  if (lowerVoice.includes('female') || lowerVoice.includes('woman') || 
      lowerVoice.includes('samantha') || lowerVoice.includes('zira') ||
      lowerVoice.includes('susan') || lowerVoice.includes('hazel')) {
    return 'female';
  }
  
  if (lowerVoice.includes('child') || lowerVoice.includes('kid')) {
    return 'child';
  }
  
  // Default to male for most TTS voices
  return 'male';
};

// Device capability detection for optimal quality settings
const detectOptimalQuality = (): 'high' | 'medium' | 'low' | 'auto' => {
  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isLowEndDevice = navigator.hardwareConcurrency < 4;
  const hasLimitedMemory = (navigator as any).deviceMemory && (navigator as any).deviceMemory < 4;
  
  if (isMobile || isLowEndDevice || hasLimitedMemory) {
    return 'medium'; // Conservative for mobile/low-end devices
  }
  
  return 'auto'; // Let system choose optimal settings
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const savedMessages = localStorage.getItem('chatHistory');
      return savedMessages ? JSON.parse(savedMessages) : [initialMessage];
    } catch {
      return [initialMessage];
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState('English');
  const [voice, setVoice] = useState<string>(languageToVoicesMap['English'][0].name);
  const [autoPlayMessageId, setAutoPlayMessageId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('chat');

  // Enhanced lip sync state
  const [lipSyncInitialized, setLipSyncInitialized] = useState(false);
  const [lipSyncError, setLipSyncError] = useState<string | null>(null);
  const [showDebugMode, setShowDebugMode] = useState(false);

  const availableLanguages = ['English', 'Hindi', 'Spanish', 'Telugu', 'Marathi', 'Tamil', 'Kannada', 'Bengali', 'Gujarati'];
  const langRef = useRef(language);
  const voiceRef = useRef(voice);

  // Initialize Enhanced Lip Sync System
  useEffect(() => {
    const initializeLipSync = async () => {
      try {
        console.log('🎭 Initializing Enhanced Lip Sync for Medical AI Assistant...');
        
        const optimalQuality = detectOptimalQuality();
        const voiceProfile = getVoiceProfile(voice, language);
        
        await initializeEnhancedLipSync({
          qualityProfile: optimalQuality,
          voiceProfile: voiceProfile,
          enableDebug: process.env.NODE_ENV === 'development'
        });
        
        setLipSyncInitialized(true);
        console.log('✅ Enhanced Lip Sync initialized successfully');
        
        // Run diagnostics in development mode
        if (process.env.NODE_ENV === 'development') {
          runDiagnostics().then(diagnostics => {
            console.log('📊 Enhanced Lip Sync Diagnostics:', diagnostics);
            
            // Show recommendations if any
            if (diagnostics.recommendations.length > 0) {
              console.log('💡 Recommendations:', diagnostics.recommendations);
            }
          });
        }
        
      } catch (error) {
        console.error('❌ Failed to initialize Enhanced Lip Sync:', error);
        setLipSyncError(error instanceof Error ? error.message : 'Failed to initialize lip sync');
      }
    };

    initializeLipSync();
    
    // Cleanup on unmount
    return () => {
      if (lipSyncInitialized) {
        lipSyncIntegration.cleanup();
      }
    };
  }, []); // Run once on mount

  // Update voice profile when voice changes
  useEffect(() => {
    if (lipSyncInitialized && voiceRef.current !== voice) {
      voiceRef.current = voice;
      const voiceProfile = getVoiceProfile(voice, language);
      setLipSyncVoice(voiceProfile);
      console.log(`🗣️ Updated lip sync voice profile to: ${voiceProfile} for voice: ${voice}`);
    }
  }, [voice, lipSyncInitialized]);

  // Save messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  const addMessage = useCallback((message: Omit<Message, 'id' | 'timestamp' | 'read'>) => {
    const newMessage: Message = {
      ...message,
      id: `msg-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: message.sender === Sender.Bot,
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  }, []);

  // Handle language changes with enhanced lip sync support
  useEffect(() => {
    if (langRef.current !== language) {
      langRef.current = language;
      const newVoices = languageToVoicesMap[language as keyof typeof languageToVoicesMap];
      if (newVoices?.length) {
        setVoice(newVoices[0].name);
      }

      const msg = languageChangeMessages[language] || `Language has been changed to ${language}.`;
      const langMsg = addMessage({ text: msg, sender: Sender.Bot, type: MessageType.Text });
      setAutoPlayMessageId(langMsg.id);

      // Update voice profile for new language
      if (lipSyncInitialized && newVoices?.length) {
        const voiceProfile = getVoiceProfile(newVoices[0].name, language);
        setLipSyncVoice(voiceProfile);
      }
    }
  }, [language, addMessage, lipSyncInitialized]);

  const processAndRespond = useCallback(async (userMessage: Message) => {
    setIsLoading(true);
    setError(null);
    const history = [...messages, userMessage];

    try {
      let botResponseText: string;
      if (userMessage.type === MessageType.File && userMessage.fileInfo) {
        const prompt = "Analyze the provided medical document and provide a clear, concise summary of the key findings, recommendations, and any important health information. Focus on making the information understandable for the patient.";
        botResponseText = await getVisionResponse(prompt, userMessage.fileInfo.file, language);
      } else {
        botResponseText = await getChatResponse(history, language);
      }

      const botMessage = addMessage({ text: botResponseText, sender: Sender.Bot, type: MessageType.Text });
      setAutoPlayMessageId(botMessage.id);

      // Set appropriate emotion based on response content (optional enhancement)
      if (lipSyncInitialized) {
        // Analyze response sentiment for emotional context
        const lowerText = botResponseText.toLowerCase();
        if (lowerText.includes('sorry') || lowerText.includes('unfortunately')) {
          window.dispatchEvent(new CustomEvent('avatarEmotion', {
            detail: { emotion: 'sad', intensity: 0.6, duration: 3000 }
          }));
        } else if (lowerText.includes('great') || lowerText.includes('excellent') || lowerText.includes('good news')) {
          window.dispatchEvent(new CustomEvent('avatarEmotion', {
            detail: { emotion: 'happy', intensity: 0.7, duration: 3000 }
          }));
        } else if (lowerText.includes('important') || lowerText.includes('urgent') || lowerText.includes('serious')) {
          window.dispatchEvent(new CustomEvent('avatarEmotion', {
            detail: { emotion: 'surprised', intensity: 0.5, duration: 2000 }
          }));
        } else {
          // Return to neutral after a brief moment
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('avatarEmotion', {
              detail: { emotion: 'neutral', intensity: 1.0, duration: 1000 }
            }));
          }, 500);
        }
      }

    } catch (err) {
      const errMsg = "I'm sorry, I'm having trouble connecting right now. Please try again later.";
      setError(errMsg);
      addMessage({ text: errMsg, sender: Sender.Bot, type: MessageType.Text });
      
      // Set sad emotion for error responses
      if (lipSyncInitialized) {
        window.dispatchEvent(new CustomEvent('avatarEmotion', {
          detail: { emotion: 'sad', intensity: 0.5, duration: 2000 }
        }));
      }
    } finally {
      setIsLoading(false);
    }
  }, [messages, language, addMessage, lipSyncInitialized]);

  const handleSendMessage = (text: string) => {
    if (isLoading || !text.trim()) return;
    window.dispatchEvent(new CustomEvent('stop-all-audio'));
    const userMessage = addMessage({ text, sender: Sender.User, type: MessageType.Text });
    processAndRespond(userMessage);
  };

  const handleSendFile = async (file: File) => {
    if (isLoading) return;
    window.dispatchEvent(new CustomEvent('stop-all-audio'));
    if (file.size > 4 * 1024 * 1024) {
      setError("File too large. Please upload a file smaller than 4MB.");
      return;
    }
    const fileUrl = URL.createObjectURL(file);
    const userMessage = addMessage({
      text: `File: ${file.name}`,
      sender: Sender.User,
      type: MessageType.File,
      fileInfo: { name: file.name, url: fileUrl, file },
    });
    processAndRespond(userMessage);
  };

  // Debug mode toggle (development only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      const handleKeyPress = (e: KeyboardEvent) => {
        // Ctrl+Shift+L for lip sync debug
        if (e.ctrlKey && e.shiftKey && e.key === 'L') {
          setShowDebugMode(!showDebugMode);
        }
        // Ctrl+Shift+T for test lip sync
        if (e.ctrlKey && e.shiftKey && e.key === 'T') {
          testLipSync();
        }
        // Ctrl+Shift+E for test emotions
        if (e.ctrlKey && e.shiftKey && e.key === 'E') {
          testEmotions();
        }
        // Ctrl+Shift+Q for quality adjustment
        if (e.ctrlKey && e.shiftKey && e.key === 'Q') {
          const qualities: Array<'high' | 'medium' | 'low' | 'auto'> = ['high', 'medium', 'low', 'auto'];
          const currentQuality = lipSyncIntegration.getCurrentQuality();
          const currentIndex = qualities.indexOf(currentQuality.name);
          const nextQuality = qualities[(currentIndex + 1) % qualities.length];
          setQuality(nextQuality);
          console.log(`🎛️ Switched quality to: ${nextQuality}`);
        }
      };

      window.addEventListener('keydown', handleKeyPress);
      return () => window.removeEventListener('keydown', handleKeyPress);
    }
  }, [showDebugMode]);

  return (
    <div className="bg-[#0d1418] h-screen w-screen flex items-center justify-center text-white">
      <div className="flex flex-col md:flex-row h-full w-full max-w-6xl lg:h-[95vh] lg:max-h-[1024px] lg:rounded-2xl shadow-2xl bg-[#0d1418] overflow-hidden">
        
        {/* Chat Side */}
        <div className="flex flex-col flex-1 md:w-2/3">
          <ChatHeader
            language={language}
            setLanguage={setLanguage}
            availableLanguages={availableLanguages}
            voice={voice}
            setVoice={setVoice}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />
          {viewMode === 'chat' ? (
            <ChatView
              messages={messages}
              isLoading={isLoading}
              error={error}
              voice={voice}
              autoPlayMessageId={autoPlayMessageId}
              setAutoPlayMessageId={setAutoPlayMessageId}
              onSendMessage={handleSendMessage}
              onSendFile={handleSendFile}
              viewMode={viewMode}
            />
          ) : (
            <VoiceView
              messages={messages}
              isLoading={isLoading}
              voice={voice}
              autoPlayMessageId={autoPlayMessageId}
              setAutoPlayMessageId={setAutoPlayMessageId}
              onSendMessage={handleSendMessage}
            />
          )}
        </div>

        {/* Avatar Side with Enhanced Lip Sync */}
        <div className="flex w-full md:w-1/3 bg-black p-2 relative">
          <Avatar3D />
          
          {/* Lip Sync Status Indicator */}
          {lipSyncInitialized && (
            <div className="absolute top-4 left-4 z-10">
              <div className="flex items-center space-x-2 bg-green-600 bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-1 border border-green-500 border-opacity-30">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-400 font-medium">Enhanced Lip Sync</span>
              </div>
            </div>
          )}
          
          {/* Lip Sync Error Indicator */}
          {lipSyncError && (
            <div className="absolute top-4 left-4 z-10">
              <div className="flex items-center space-x-2 bg-red-600 bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-1 border border-red-500 border-opacity-30">
                <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                <span className="text-xs text-red-400 font-medium">Lip Sync Error</span>
              </div>
            </div>
          )}

          {/* Development Debug Panel */}
          {process.env.NODE_ENV === 'development' && showDebugMode && (
            <div className="absolute bottom-4 right-4 z-10 bg-black bg-opacity-80 backdrop-blur-sm rounded-lg p-3 text-xs max-w-xs">
              <div className="text-blue-400 font-bold mb-2">Lip Sync Debug</div>
              <div className="space-y-1 text-gray-300">
                <div>Status: {lipSyncInitialized ? '✅ Active' : '❌ Inactive'}</div>
                <div>Voice: {getVoiceProfile(voice, language)}</div>
                <div>Language: {language}</div>
                {lipSyncInitialized && (
                  <div>Quality: {lipSyncIntegration.getCurrentQuality().name}</div>
                )}
              </div>
              <div className="mt-2 pt-2 border-t border-gray-600 text-gray-400">
                <div>Shortcuts:</div>
                <div>Ctrl+Shift+T - Test Phonemes</div>
                <div>Ctrl+Shift+E - Test Emotions</div>
                <div>Ctrl+Shift+Q - Cycle Quality</div>
                <div>Ctrl+Shift+L - Toggle Debug</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;