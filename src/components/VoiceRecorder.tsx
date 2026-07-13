import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Trash2, Check } from 'lucide-react';

interface VoiceRecorderProps {
  onRecordingComplete: (audioDataUrl: string) => void;
  onCancel?: () => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Use webm format for better browser compatibility
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
        ? 'audio/webm' 
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : 'audio/webm'; // fallback
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Stop all tracks to release microphone first
        stream.getTracks().forEach(track => track.stop());
        
        // Check if we have any audio data
        if (audioChunksRef.current.length === 0) {
          console.warn('No audio data recorded');
          setError('Recording failed. Please try again.');
          return;
        }
        
        // Determine MIME type based on what was recorded
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        
        // Convert blob to data URL for persistent storage
        const reader = new FileReader();
        reader.onerror = () => {
          console.error('Error reading audio blob');
          setError('Failed to process recording. Please try again.');
        };
        reader.onload = () => {
          const dataUrl = reader.result as string;
          setAudioDataUrl(dataUrl);
          // Automatically notify parent component that recording is complete
          onRecordingComplete(dataUrl);
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const playRecording = () => {
    if (audioDataUrl && !isPlaying) {
      const audio = new Audio(audioDataUrl);
      audioRef.current = audio;
      
      audio.onended = () => {
        setIsPlaying(false);
        audioRef.current = null;
      };
      
      audio.play();
      setIsPlaying(true);
    }
  };

  const pausePlayback = () => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      audioRef.current = null;
    }
  };

  const deleteRecording = () => {
    setAudioDataUrl(null);
    setRecordingTime(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white border border-pearl-grey rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-cool-charcoal">Voice Recording</h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-dusty-slate hover:text-cool-charcoal"
          >
            ×
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-center">
        {!audioDataUrl ? (
          // Recording controls
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={!!error}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                  isRecording
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                    : 'bg-steel-blue hover:bg-dusty-slate text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isRecording ? (
                  <Square className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </button>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-mono text-cool-charcoal">
                {formatTime(recordingTime)}
              </div>
              <p className="text-sm text-dusty-slate mt-1">
                {isRecording ? 'Recording... Click to stop' : 'Click to start recording'}
              </p>
            </div>
          </div>
        ) : (
          // Playback controls
          <div className="w-full space-y-4">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={isPlaying ? pausePlayback : playRecording}
                className="w-12 h-12 bg-steel-blue hover:bg-dusty-slate text-white rounded-full flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>
              
              <div className="text-center">
                <div className="text-lg font-mono text-cool-charcoal">
                  {formatTime(recordingTime)}
                </div>
                <p className="text-sm text-dusty-slate">
                  {isPlaying ? 'Playing...' : 'Ready to use'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={deleteRecording}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete & Re-record</span>
              </button>
              
              <div className="flex items-center gap-2 px-4 py-2 bg-sage-green text-white rounded-lg pointer-events-none">
                <Check className="w-4 h-4" />
                <span>Recording Ready ✓</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceRecorder;