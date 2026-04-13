/**
 * Gateway SDK - Voice Session
 *
 * Real-time voice interaction using Gemini Live API.
 */
export type { VoiceOptions, VoiceSessionState, VADConfig } from './types.js';
import type { VoiceOptions, VoiceSessionState } from './types.js';
import type { Partitura } from './client.js';
/**
 * Voice session for real-time audio conversation.
 *
 * @example
 * ```typescript
 * const voice = partitura.voice({
 *   model: 'gemini-3.1-flash-live',
 *   voice: 'Charon',
 *   vad: true
 * })
 *
 * voice.on('speech', (text) => console.log('Agent:', text))
 * voice.on('user-speech', (text) => console.log('User:', text))
 *
 * await voice.connect()
 * await voice.say('Hello!')
 * await voice.listen()
 * ```
 */
export declare class VoiceSession {
    private readonly client;
    private readonly model;
    private readonly voice?;
    private readonly language;
    private readonly vad;
    private state;
    private ws?;
    private audioContext?;
    private micStream?;
    private workletNode?;
    private audioQueue;
    private isPlaying;
    private isListening;
    private ephemeralToken?;
    private sessionId?;
    private listeners;
    constructor(options: VoiceOptions & {
        client: Partitura;
    });
    /**
     * Current session state
     */
    get sessionState(): VoiceSessionState;
    /**
     * Connect to the voice service
     */
    connect(): Promise<void>;
    /**
     * Send text to be spoken by the agent
     */
    say(text: string): Promise<void>;
    /**
     * Start listening for user speech
     */
    listen(): Promise<void>;
    /**
     * Stop listening for user speech
     */
    stopListening(): void;
    /**
     * Disconnect and cleanup
     */
    disconnect(): void;
    /**
     * Register an event listener
     */
    on(event: 'speech' | 'user-speech' | 'state' | 'error', handler: (data: string | Error | VoiceSessionState) => void): void;
    /**
     * Remove an event listener
     */
    off(event: 'speech' | 'user-speech' | 'state' | 'error'): void;
    private setState;
    private emit;
    private setupWebSocket;
    private handleMessage;
    private playAudio;
    private arrayBufferToBase64;
}
export {};
//# sourceMappingURL=voice.d.ts.map