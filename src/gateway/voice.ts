/**
 * Gateway SDK - Voice Session
 * 
 * Real-time voice interaction using Gemini Live API.
 */

// Re-export types from types.js
export type { VoiceOptions, VoiceSessionState, VADConfig } from './types.js'

import type { VoiceOptions, VoiceSessionState, VADConfig } from './types.js'
import type { Partitura } from './client.js'
import { VoiceError } from './errors.js'

// AudioWorklet processor code for mic capture
const AUDIO_WORKLET_CODE = `
class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(4096);
    this.offset = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0][0];
    if (!input) return true;

    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      this.buffer[this.offset++] = s < 0 ? s * 0x8000 : s * 0x7FFF;

      if (this.offset >= this.buffer.length) {
        this.port.postMessage(this.buffer.slice());
        this.offset = 0;
      }
    }
    return true;
  }
}

registerProcessor('partitura-audio-processor', AudioProcessor);
`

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
export class VoiceSession {
  private readonly client: Partitura
  private readonly model: string
  private readonly voice?: string
  private readonly language: string
  private readonly vad: VADConfig

  private state: VoiceSessionState = 'idle'
  private ws?: WebSocket
  private audioContext?: AudioContext
  private micStream?: MediaStream
  private workletNode?: AudioWorkletNode
  private audioQueue: Int16Array[] = []
  private isPlaying = false
  private isListening = false
  private ephemeralToken?: string
  private sessionId?: string

  // Event listeners
  private listeners: {
    speech?: (text: string) => void
    'user-speech'?: (text: string) => void
    state?: (state: VoiceSessionState) => void
    error?: (error: Error) => void
  } = {}

  constructor(options: VoiceOptions & { client: Partitura }) {
    this.client = options.client
    this.model = options.model || 'gemini-3.1-flash-live'
    this.voice = options.voice
    this.language = options.language || 'en'

    // Normalize VAD config
    if (typeof options.vad === 'boolean') {
      this.vad = { enabled: options.vad }
    } else {
      this.vad = {
        enabled: options.vad?.enabled ?? true,
        interruptionThreshold: options.vad?.interruptionThreshold ?? 0.5,
        minSpeechDuration: options.vad?.minSpeechDuration ?? 300,
      }
    }

    // Register event handlers
    if (options.onSpeech) this.listeners.speech = options.onSpeech
    if (options.onUserSpeech) this.listeners['user-speech'] = options.onUserSpeech
    if (options.onError) this.listeners.error = options.onError
    if (options.onStateChange) this.listeners.state = options.onStateChange
  }

  /**
   * Current session state
   */
  get sessionState(): VoiceSessionState {
    return this.state
  }

  /**
   * Connect to the voice service
   */
  async connect(): Promise<void> {
    if (this.state === 'connected' || this.state === 'connecting') {
      return
    }

    this.setState('connecting')

    try {
      // 1. Get ephemeral token from our API
      const response = await this.client.request<{
        ephemeral_token: string
        max_duration_seconds: number
      }>('/api/voice/session', {
        method: 'POST',
        body: {
          model: this.model,
          voiceName: this.voice,
          language: this.language,
        },
      })

      this.ephemeralToken = response.ephemeral_token

      // 2. Setup WebSocket connection
      await this.setupWebSocket()

      this.setState('connected')
    } catch (error) {
      this.setState('error')
      this.emit('error', error instanceof Error ? error : new Error(String(error)))
      throw error
    }
  }

  /**
   * Send text to be spoken by the agent
   */
  async say(text: string): Promise<void> {
    if (this.state !== 'connected' || !this.ws) {
      throw new VoiceError('Not connected', this.state)
    }

    // Send text input to Gemini
    this.ws.send(JSON.stringify({
      clientContent: {
        turns: [{
          role: 'user',
          parts: [{ text }]
        }],
        turnComplete: true
      }
    }))
  }

  /**
   * Start listening for user speech
   */
  async listen(): Promise<void> {
    if (this.state !== 'connected') {
      throw new VoiceError('Not connected', this.state)
    }

    if (this.isListening) {
      return
    }

    try {
      // Request microphone access
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
        },
      })

      // Setup audio context and worklet
      this.audioContext = new AudioContext({ sampleRate: 16000 })
      const blob = new Blob([AUDIO_WORKLET_CODE], { type: 'application/javascript' })
      const workletUrl = URL.createObjectURL(blob)
      await this.audioContext.audioWorklet.addModule(workletUrl)
      URL.revokeObjectURL(workletUrl)

      // Create worklet node and connect
      this.workletNode = new AudioWorkletNode(this.audioContext, 'partitura-audio-processor')
      const source = this.audioContext.createMediaStreamSource(this.micStream)
      source.connect(this.workletNode)

      // Send audio chunks to server
      this.workletNode.port.onmessage = (event) => {
        if (this.ws?.readyState === WebSocket.OPEN && this.isListening) {
          const pcmData: Int16Array = event.data
          const base64 = this.arrayBufferToBase64(pcmData.buffer as ArrayBuffer)
          this.ws.send(JSON.stringify({
            realtimeInput: {
              mediaChunks: [{
                data: base64,
                mimeType: 'audio/pcm;rate=16000'
              }]
            }
          }))
        }
      }

      this.isListening = true
    } catch (error) {
      this.emit('error', error instanceof Error ? error : new Error(String(error)))
      throw error
    }
  }

  /**
   * Stop listening for user speech
   */
  stopListening(): void {
    this.isListening = false

    if (this.workletNode) {
      this.workletNode.port.onmessage = null
      this.workletNode.disconnect()
      this.workletNode = undefined
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop())
      this.micStream = undefined
    }

    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = undefined
    }

    // Send audio stream end signal
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ clientContent: { turns: [], turnComplete: false } }))
    }
  }

  /**
   * Disconnect and cleanup
   */
  disconnect(): void {
    this.stopListening()
    this.audioQueue = []
    this.isPlaying = false

    if (this.ws) {
      this.ws.close()
      this.ws = undefined
    }

    this.ephemeralToken = undefined
    this.sessionId = undefined
    this.setState('disconnected')
  }

  /**
   * Register an event listener
   */
  on(
    event: 'speech' | 'user-speech' | 'state' | 'error',
    handler: (data: string | Error | VoiceSessionState) => void
  ): void {
    if (event === 'speech') this.listeners.speech = handler as (text: string) => void
    else if (event === 'user-speech') this.listeners['user-speech'] = handler as (text: string) => void
    else if (event === 'state') this.listeners.state = handler as (state: VoiceSessionState) => void
    else if (event === 'error') this.listeners.error = handler as (error: Error) => void
  }

  /**
   * Remove an event listener
   */
  off(event: 'speech' | 'user-speech' | 'state' | 'error'): void {
    if (event === 'speech') this.listeners.speech = undefined
    else if (event === 'user-speech') this.listeners['user-speech'] = undefined
    else if (event === 'state') this.listeners.state = undefined
    else if (event === 'error') this.listeners.error = undefined
  }

  // ── Private Methods ───────────────────────────────────────────────────────

  private setState(state: VoiceSessionState): void {
    this.state = state
    this.emit('state', state)
  }

  private emit(event: 'speech' | 'user-speech' | 'state' | 'error', data: string | Error | VoiceSessionState): void {
    if (event === 'speech' && this.listeners.speech) {
      this.listeners.speech(data as string)
    } else if (event === 'user-speech' && this.listeners['user-speech']) {
      this.listeners['user-speech'](data as string)
    } else if (event === 'state' && this.listeners.state) {
      this.listeners.state(data as VoiceSessionState)
    } else if (event === 'error' && this.listeners.error) {
      this.listeners.error(data as Error)
    }
  }

  private async setupWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Gemini Live API WebSocket URL
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.LiveConnect?key=${this.ephemeralToken}`

      this.ws = new WebSocket(wsUrl)

      this.ws.onopen = () => {
        // Send initial config
        this.ws!.send(JSON.stringify({
          setup: {
            model: `models/${this.model}`,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: this.voice
                ? { prebuiltVoiceConfig: { voiceName: this.voice } }
                : undefined,
            },
          }
        }))
        resolve()
      }

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data)
      }

      this.ws.onerror = (error) => {
        this.emit('error', new VoiceError('WebSocket error', this.state))
        reject(error)
      }

      this.ws.onclose = () => {
        this.setState('disconnected')
      }
    })
  }

  private handleMessage(data: string): void {
    try {
      const message = JSON.parse(data)

      // Handle different message types
      if (message.serverContent?.modelTurn?.parts) {
        for (const part of message.serverContent.modelTurn.parts) {
          // Audio data
          if (part.inlineData) {
            this.playAudio(part.inlineData.data)
          }
          // Text transcription
          if (part.text) {
            this.emit('speech', part.text)
          }
        }
      }

      // User speech transcription
      if (message.serverContent?.inputTranscription?.text) {
        this.emit('user-speech', message.serverContent.inputTranscription.text)
      }

      // Interruption
      if (message.serverContent?.interrupted) {
        this.audioQueue = []
        this.isPlaying = false
      }

      // Setup complete
      if (message.setupComplete) {
        // Initial setup confirmed
      }
    } catch {
      // Ignore parse errors
    }
  }

  private async playAudio(base64Data: string): Promise<void> {
    if (!this.audioContext) return

    const binary = atob(base64Data)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const pcmData = new Int16Array(bytes.buffer)

    // Convert to Float32 and play
    const float32Data = new Float32Array(pcmData.length)
    for (let i = 0; i < pcmData.length; i++) {
      float32Data[i] = pcmData[i] / (pcmData[i] < 0 ? 0x8000 : 0x7FFF)
    }

    const audioBuffer = this.audioContext.createBuffer(1, float32Data.length, 24000)
    audioBuffer.getChannelData(0).set(float32Data)

    const source = this.audioContext.createBufferSource()
    source.buffer = audioBuffer
    source.connect(this.audioContext.destination)
    source.start()
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }
}

export {}
