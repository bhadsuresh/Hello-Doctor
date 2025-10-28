
import { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, Modality, Blob } from '@google/genai';
import { encode } from '../utils/audio';

const MODEL_NAME = 'gemini-2.5-flash-native-audio-preview-09-2025';

export const useTranscription = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [finalTranscription, setFinalTranscription] = useState('');
    const [interimTranscription, setInterimTranscription] = useState('');
    const [error, setError] = useState<string | null>(null);

    const sessionRef = useRef<LiveSession | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const finalTranscriptionRef = useRef('');

    const clearTranscription = useCallback(() => {
        setFinalTranscription('');
        setInterimTranscription('');
        finalTranscriptionRef.current = '';
    }, []);
    
    const stopRecording = useCallback(() => {
        if (!isRecording) return;
        
        setIsRecording(false);
        setError(null);

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
        if (sessionRef.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }
    }, [isRecording]);


    const startRecording = useCallback(async () => {
        if (isRecording) return;
        
        clearTranscription();
        setError(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const sessionPromise = ai.live.connect({
                model: MODEL_NAME,
                config: {
                    inputAudioTranscription: {},
                    responseModalities: [Modality.AUDIO], // Required but we ignore audio output
                },
                callbacks: {
                    onopen: () => {
                        console.log('Gemini Live session opened.');
                    },
                    onmessage: (message) => {
                        if (message.serverContent?.inputTranscription) {
                            const text = message.serverContent.inputTranscription.text;
                            if (message.serverContent.inputTranscription.isFinal) {
                                finalTranscriptionRef.current += text + ' ';
                                setFinalTranscription(finalTranscriptionRef.current);
                                setInterimTranscription('');
                            } else {
                                setInterimTranscription(text);
                            }
                        }
                    },
                    onclose: () => {
                        console.log('Gemini Live session closed.');
                    },
                    onerror: (err) => {
                        console.error('Gemini Live error:', err);
                        setError('An error occurred with the transcription service. Please try again.');
                        stopRecording();
                    },
                },
            });
            
            sessionRef.current = await sessionPromise;
            
            // Fix: The 'webkitAudioContext' property is not standard and may not exist on the Window type.
            // We cast `window` to `any` to bypass the TypeScript type check for this browser-specific property.
            const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = context;
            
            const source = context.createMediaStreamSource(stream);
            const processor = context.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                const pcmBlob: Blob = {
                    data: encode(new Uint8Array(new Int16Array(inputData.map(x => x * 32767)).buffer)),
                    mimeType: 'audio/pcm;rate=16000',
                };
                sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(processor);
            processor.connect(context.destination);

            setIsRecording(true);

        } catch (err) {
            console.error('Failed to start recording:', err);
            setError('Could not access microphone. Please ensure permission is granted and try again.');
        }

    }, [isRecording, clearTranscription, stopRecording]);

    return { isRecording, finalTranscription, interimTranscription, startRecording, stopRecording, clearTranscription, error };
};
