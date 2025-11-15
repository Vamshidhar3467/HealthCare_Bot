import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender } from '../../types';
import { useSpeechToText } from '../../hooks/useSpeechToText';
import { MicrophoneIcon } from './icons';
import TypingIndicator from './TypingIndicator';

interface VoiceViewProps {
    messages: Message[];
    isLoading: boolean;
    voice: string;
    autoPlayMessageId: string | null;
    setAutoPlayMessageId: (id: string | null) => void;
    onSendMessage: (text: string) => void;
}

const VoiceView: React.FC<VoiceViewProps> = (props) => {
    const { onSendMessage, messages, isLoading, voice, autoPlayMessageId, setAutoPlayMessageId } = props;
    const [statusText, setStatusText] = useState('Tap the mic to start');
    
    // Enhanced avatar state management
    const [isTalking, setIsTalking] = useState(false);
    const [currentPhoneme, setCurrentPhoneme] = useState<string>('');
    const [mouthOpenness, setMouthOpenness] = useState<number>(0);
    
    // Debug state (remove in production)
    const [debugMode, setDebugMode] = useState(false);
    const debugLogRef = useRef<string[]>([]);
    
    const lastBotMessage = React.useMemo(() =>
        [...messages].reverse().find(m => m.sender === Sender.Bot),
    [messages]);

    const handleTranscriptFinalized = (transcript: string) => {
        if (transcript) {
            onSendMessage(transcript);
        }
    };
    
    const { isRecording, isTranscribing, toggleRecording, hasRecognitionSupport } = useSpeechToText({
        onTranscriptFinalized: handleTranscriptFinalized
    });

    // Enhanced avatar event listeners with debug logging
    useEffect(() => {
        const handleAvatarSpeakStart = () => {
            setIsTalking(true);
            if (debugMode) {
                debugLogRef.current.push(`${new Date().toLocaleTimeString()}: Avatar started speaking`);
                if (debugLogRef.current.length > 20) debugLogRef.current.shift();
            }
        };
        
        const handleAvatarSpeakEnd = () => {
            setIsTalking(false);
            setCurrentPhoneme('');
            setMouthOpenness(0);
            setAutoPlayMessageId(null);
            setStatusText('Tap the mic to start');
            if (debugMode) {
                debugLogRef.current.push(`${new Date().toLocaleTimeString()}: Avatar stopped speaking`);
                if (debugLogRef.current.length > 20) debugLogRef.current.shift();
            }
        };
        
        const handlePhoneme = (event: Event) => {
            const customEvent = event as CustomEvent<{ phoneme: string, strength: number }>;
            setCurrentPhoneme(customEvent.detail.phoneme);
            if (debugMode) {
                debugLogRef.current.push(`${new Date().toLocaleTimeString()}: Phoneme ${customEvent.detail.phoneme} (${customEvent.detail.strength.toFixed(2)})`);
                if (debugLogRef.current.length > 20) debugLogRef.current.shift();
            }
        };
        
        const handleVolumeChange = (event: Event) => {
            const customEvent = event as CustomEvent<{ mouthOpen: number }>;
            setMouthOpenness(customEvent.detail.mouthOpen);
        };
        
        window.addEventListener('avatarSpeakStart', handleAvatarSpeakStart);
        window.addEventListener('avatarSpeakEnd', handleAvatarSpeakEnd);
        window.addEventListener('avatarPhoneme', handlePhoneme);
        window.addEventListener('botAudioVolume', handleVolumeChange);
        
        return () => {
            window.removeEventListener('avatarSpeakStart', handleAvatarSpeakStart);
            window.removeEventListener('avatarSpeakEnd', handleAvatarSpeakEnd);
            window.removeEventListener('avatarPhoneme', handlePhoneme);
            window.removeEventListener('botAudioVolume', handleVolumeChange);
        };
    }, [setAutoPlayMessageId, debugMode]);

    useEffect(() => {
        if (isRecording) {
            setStatusText('Listening...');
        } else if (isTranscribing) {
            setStatusText('Transcribing...');
        } else if (isLoading) {
            setStatusText('Thinking...');
        } else if (isTalking) {
            setStatusText('Speaking...');
        } else if (hasRecognitionSupport) {
            setStatusText('Tap the mic to start');
        } else {
            setStatusText('Voice input not supported on this browser.');
        }
    }, [isRecording, isTranscribing, isLoading, isTalking, hasRecognitionSupport]);

    const lastUserMessage = React.useMemo(() =>
        [...messages].reverse().find(m => m.sender === Sender.User), [messages]);

    // Enhanced lip-sync state transmission
    useEffect(() => {
        window.dispatchEvent(new CustomEvent("avatarLipSync", { 
            detail: { 
                isTalking,
                currentPhoneme,
                mouthOpenness
            } 
        }));
        
        // Debug logging
        if (isTalking && currentPhoneme) {
            console.log(`🗣️ VoiceView dispatching: phoneme=${currentPhoneme}, openness=${mouthOpenness}`);
        }
    }, [isTalking, currentPhoneme, mouthOpenness]);

    // Keyboard shortcut for debug mode
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'D') {
                setDebugMode(!debugMode);
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [debugMode]);

    return (
        <div className="flex flex-col h-full w-full voice-view-bg text-white text-center p-8 justify-between">
            {/* Debug Panel (toggle with Ctrl+Shift+D) */}
            {debugMode && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-75 p-4 rounded-lg text-xs max-w-xs max-h-64 overflow-y-auto">
                    <div className="font-bold mb-2">Debug Info</div>
                    <div className="mb-2">
                        <div>Talking: {isTalking ? 'Yes' : 'No'}</div>
                        <div>Phoneme: {currentPhoneme || 'None'}</div>
                        <div>Mouth: {(mouthOpenness * 100).toFixed(1)}%</div>
                    </div>
                    <div className="text-gray-400">
                        <div className="font-semibold">Event Log:</div>
                        {debugLogRef.current.slice(-10).map((log, i) => (
                            <div key={i} className="text-xs">{log}</div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Top spacer */}
            <div></div>

            {/* Content Area */}
            <div className="flex flex-col items-center justify-center space-y-6">
                <div className="h-24">
                    {isLoading && <TypingIndicator />}
                    {lastBotMessage && !isLoading && (
                        <p className="text-3xl md:text-4xl font-light leading-tight">
                            {lastBotMessage.text}
                        </p>
                    )}
                </div>

                <p className="text-xl text-gray-400 italic">
                    {lastUserMessage?.text}
                </p>

                {/* Avatar Status Indicator */}
                {isTalking && (
                    <div className="flex items-center space-x-2 text-sm text-green-400">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span>Avatar is speaking</span>
                        {debugMode && currentPhoneme && (
                            <span className="text-xs bg-green-600 px-2 py-1 rounded">
                                {currentPhoneme}
                            </span>
                        )}
                    </div>
                )}
            </div>
            
            {/* Microphone Area */}
            <div className="flex flex-col items-center justify-center space-y-4">
                 <button 
                    onClick={toggleRecording} 
                    disabled={!hasRecognitionSupport || isTranscribing || isLoading || isTalking}
                    className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out disabled:opacity-50
                        ${isRecording ? 'bg-red-500 mic-button-pulse' : 'bg-blue-600 hover:bg-blue-700'}`}
                    aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
                    style={{
                        transform: isTalking ? 'scale(0.95)' : 'scale(1)',
                        transition: 'transform 0.3s ease'
                    }}
                >
                     <MicrophoneIcon className="w-10 h-10 stroke-current" />
                 </button>
                 
                 <p className="text-lg text-gray-300 h-6">{statusText}</p>
                 
                 {/* Visual feedback for mouth animation */}
                 {isTalking && (
                     <div className="flex items-center space-x-2">
                         <div className="text-xs text-gray-500">Mouth:</div>
                         <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                             <div 
                                 className="h-full bg-blue-400 transition-all duration-100 ease-out"
                                 style={{ width: `${mouthOpenness * 100}%` }}
                             ></div>
                         </div>
                     </div>
                 )}
                 
                 {debugMode && (
                     <div className="text-xs text-gray-500 mt-2">
                         Debug mode active (Ctrl+Shift+D to toggle)
                     </div>
                 )}
            </div>
        </div>
    );
};

export default VoiceView;