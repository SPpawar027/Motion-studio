import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { validateAudioFile } from '../../services/audio/audioProcessing';
import { Button } from '../ui/Button';

export interface AudioUploaderProps {
  label: string;
  acceptNote?: string;
  onUploadFile: (file: File) => Promise<void>;
}

export function AudioUploader({
  label,
  acceptNote = 'MP3, WAV, M4A, WebM',
  onUploadFile,
}: AudioUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const validationError = validateAudioFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await onUploadFile(file);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load audio file.',
      );
    } finally {
      setIsLoading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="audio-uploader">
      <input
        ref={inputRef}
        type="file"
        accept=".mp3,.wav,.m4a,.webm,audio/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFileChange(e.target.files?.[0])}
      />

      <Button
        variant="secondary"
        size="sm"
        disabled={isLoading}
        onClick={() => inputRef.current?.click()}
        style={{ width: '100%' }}
      >
        <Upload size={13} />
        <span>{isLoading ? 'Decoding audio...' : label}</span>
      </Button>

      <span className="audio-upload-hint">{acceptNote}</span>
      {error && <p className="audio-error-banner">{error}</p>}
    </div>
  );
}
