import { useMemo, useState } from 'react';
import { Play, Plus, RotateCcw, Square } from 'lucide-react';
import { SOUND_EFFECTS_LIBRARY } from '../../services/audio/sfxCatalog';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';

export interface SoundEffectsLibraryProps {
  playingId: string | null;
  onPreview: (id: string, src: string) => void;
  onAddAtPlayhead: (sfxId: string) => void;
  onResetPresets?: () => void;
}

type FilterCategory = 'All' | 'UI' | 'Motion' | 'Status' | 'Security';

export function SoundEffectsLibrary({
  playingId,
  onPreview,
  onAddAtPlayhead,
  onResetPresets,
}: SoundEffectsLibraryProps) {
  const [category, setCategory] = useState<FilterCategory>('All');

  const items = useMemo(() => {
    if (category === 'All') return SOUND_EFFECTS_LIBRARY;
    return SOUND_EFFECTS_LIBRARY.filter((i) => i.category === category);
  }, [category]);

  return (
    <div className="audio-sfx-library">
      <SegmentedControl<FilterCategory>
        ariaLabel="Filter sound effects"
        value={category}
        options={[
          { value: 'All', label: 'All' },
          { value: 'UI', label: 'UI' },
          { value: 'Motion', label: 'Motion' },
          { value: 'Status', label: 'Status' },
          { value: 'Security', label: 'Lock' },
        ]}
        onChange={setCategory}
      />

      <div className="audio-sfx-list">
        {items.map((sfx) => {
          const isPreviewing = playingId === `lib-${sfx.id}`;
          return (
            <div key={sfx.id} className="audio-sfx-item">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Preview ${sfx.name}`}
                onClick={() => onPreview(`lib-${sfx.id}`, sfx.src)}
              >
                {isPreviewing ? <Square size={11} /> : <Play size={11} />}
              </Button>

              <div className="audio-sfx-meta">
                <span className="audio-sfx-name">{sfx.name}</span>
                <span className="audio-mono">
                  {sfx.durationSeconds.toFixed(2)}s
                </span>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => onAddAtPlayhead(sfx.id)}
              >
                <Plus size={12} />
                <span>Add</span>
              </Button>
            </div>
          );
        })}
      </div>

      {onResetPresets && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onResetPresets}
          style={{ width: '100%' }}
        >
          <RotateCcw size={12} />
          <span>Reset Video Event Presets</span>
        </Button>
      )}
    </div>
  );
}
