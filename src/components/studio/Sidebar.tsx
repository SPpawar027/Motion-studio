import { useMemo, useState } from 'react';
import type { RefObject } from 'react';
import { PanelLeftClose, Play, RotateCcw, Search, X } from 'lucide-react';
import type { VideoDefinition } from '../../types/video';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export interface SidebarProps {
  videos: VideoDefinition[];
  activeVideo: VideoDefinition;
  effectiveScenes: VideoDefinition['scenes'];
  activeSceneIndex: number;
  isPlaying: boolean;
  isCollapsed: boolean;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  onToggleCollapse: () => void;
  onSelectVideo: (videoId: string) => void;
  onSelectScene: (index: number) => void;
  onReplayScene: (index: number) => void;
}

export function Sidebar({
  videos,
  activeVideo,
  effectiveScenes,
  activeSceneIndex,
  isPlaying,
  isCollapsed,
  searchInputRef,
  onToggleCollapse,
  onSelectVideo,
  onSelectScene,
  onReplayScene,
}: SidebarProps) {
  const [query, setQuery] = useState('');

  const filteredVideos = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return videos;
    return videos.filter((video) => {
      return (
        video.title.toLowerCase().includes(trimmed) ||
        video.number.toLowerCase().includes(trimmed) ||
        video.tags.some((tag) => tag.toLowerCase().includes(trimmed))
      );
    });
  }, [videos, query]);

  return (
    <aside
      className={`studio-sidebar ${isCollapsed ? 'is-collapsed' : ''}`}
      aria-hidden={isCollapsed}
    >
      <div className="studio-sidebar-inner">
        {/* Header & Search */}
        <div className="studio-sidebar-head">
          <div className="studio-panel-title-row">
            <span className="studio-panel-title">Video Library</span>
            <Tooltip label="Collapse Sidebar" placement="bottom">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Collapse Sidebar"
                onClick={onToggleCollapse}
              >
                <PanelLeftClose size={15} />
              </Button>
            </Tooltip>
          </div>

          <div className="studio-search-box">
            <Search size={13} className="studio-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos..."
              aria-label="Search videos"
              className="studio-search-input"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                className="studio-search-clear"
                onClick={() => setQuery('')}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Video List */}
        <div className="studio-sidebar-section">
          {filteredVideos.length === 0 ? (
            <div className="studio-empty-search">
              No videos match &ldquo;{query}&rdquo;
            </div>
          ) : (
            filteredVideos.map((video) => {
              const selected = video.id === activeVideo.id;
              const scenesForVideo = selected ? effectiveScenes : video.scenes;
              const totalSeconds = scenesForVideo.reduce(
                (sum, s) => sum + s.duration,
                0,
              );
              return (
                <button
                  key={video.id}
                  type="button"
                  className={`studio-video-row ${selected ? 'is-active' : ''}`}
                  onClick={() => onSelectVideo(video.id)}
                >
                  <div className="studio-video-row-title">{video.title}</div>
                  <div className="studio-video-row-meta">
                    <span className="mono">{Number(totalSeconds.toFixed(1))}s</span>
                    <span>·</span>
                    <span>{scenesForVideo.length} scenes</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Scenes List */}
        <div className="studio-sidebar-section studio-sidebar-section--scenes">
          <div className="studio-sublabel">
            <span>Scenes</span>
            <span className="studio-sublabel-mono">
              {activeSceneIndex + 1}/{effectiveScenes.length}
            </span>
          </div>

          {effectiveScenes.map((scene, idx) => {
            const isActive = idx === activeSceneIndex;
            return (
              <div
                key={scene.id}
                className={`studio-scene-row ${isActive ? 'is-active' : ''}`}
              >
                <button
                  type="button"
                  className="studio-scene-btn"
                  onClick={() => onSelectScene(idx)}
                >
                  <div className="studio-scene-top">
                    <span className="studio-scene-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="studio-scene-name">{scene.title}</span>
                    <span className="studio-scene-dur">{scene.duration}s</span>
                  </div>
                </button>

                <Tooltip label={`Play ${scene.title}`}>
                  <button
                    type="button"
                    className="studio-scene-play"
                    aria-label={`Play ${scene.title}`}
                    onClick={() => onReplayScene(idx)}
                  >
                    {isActive && isPlaying ? (
                      <RotateCcw size={12} />
                    ) : (
                      <Play size={12} />
                    )}
                  </button>
                </Tooltip>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
