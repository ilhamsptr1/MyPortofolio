import { useCallback, useEffect, useRef, useState } from 'react';
import { MUSIC_TRACKS } from '../../../data/musicTracks';

// Module-level Blob URL cache so every MP3 is fully seekable (random-access)
// even when static edge hosts omit HTTP Range / 206 Partial Content headers.
const blobUrlCache = new Map();

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MediaPlayerApp({ sound, muted, reducedMotion, t }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(MUSIC_TRACKS[0].durationSec);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const connectedRef = useRef(false);
  const canvasRef = useRef(null);
  const loadedTrackIdRef = useRef('');
  const isScrubbingRef = useRef(false);
  const wantPlayRef = useRef(false);
  const effectiveVolumeRef = useRef(0.8);
  wantPlayRef.current = isPlaying;

  const activeTrack = MUSIC_TRACKS[activeIdx] || MUSIC_TRACKS[0];
  const effectiveVolume = muted ? 0 : volume;
  effectiveVolumeRef.current = effectiveVolume;

  const ensureAnalyser = useCallback((audioEl) => {
    try {
      if (!audioCtxRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtxRef.current = new AC();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (audioCtxRef.current && audioEl && !connectedRef.current) {
        const srcNode = audioCtxRef.current.createMediaElementSource(audioEl);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.78;
        srcNode.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        connectedRef.current = true;
      }
    } catch {
      // Fallback to direct HTMLAudioElement playback
    }
  }, []);

  // Fetch track into a local seekable Blob URL whenever active track changes
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || !activeTrack) return;

    let cancelled = false;
    const controller = new AbortController();

    const loadTrack = async () => {
      if (loadedTrackIdRef.current === activeTrack.id) return;

      audioEl.pause();
      setCurrentTime(0);
      setDuration(activeTrack.durationSec);

      let playableUrl = blobUrlCache.get(activeTrack.src);
      if (!playableUrl) {
        setIsLoading(true);
        try {
          const res = await fetch(activeTrack.src, { signal: controller.signal });
          if (!res.ok) throw new Error('Audio fetch failed');
          const blob = await res.blob();
          if (cancelled) return;
          playableUrl = URL.createObjectURL(blob);
          blobUrlCache.set(activeTrack.src, playableUrl);
        } catch (err) {
          if (cancelled || err?.name === 'AbortError') return;
          playableUrl = activeTrack.src;
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      }

      if (cancelled) return;
      loadedTrackIdRef.current = activeTrack.id;
      audioEl.src = playableUrl;
      audioEl.volume = effectiveVolumeRef.current;
      audioEl.load();

      if (wantPlayRef.current) {
        ensureAnalyser(audioEl);
        audioEl.play().catch(() => setIsPlaying(false));
      }
    };

    loadTrack();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTrack, ensureAnalyser]);

  // Play/pause toggle for already-loaded track
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || isLoading || loadedTrackIdRef.current !== activeTrack.id) return;

    audioEl.volume = effectiveVolume;
    if (isPlaying) {
      ensureAnalyser(audioEl);
      audioEl.play().catch(() => setIsPlaying(false));
    } else {
      audioEl.pause();
    }
  }, [activeTrack.id, effectiveVolume, ensureAnalyser, isLoading, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = effectiveVolume;
    }
  }, [effectiveVolume]);

  // Real-time FFT spectrum bar visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let rafId = 0;
    const bars = 28;
    const freqData = new Uint8Array(32);

    const draw = (time) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.fillStyle = '#101214';
      ctx2d.fillRect(0, 0, w, h);

      let hasFFT = false;
      if (isPlaying && !isLoading && !muted && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        hasFFT = freqData.some((v) => v > 2);
      }

      const gap = 4;
      const barW = (w - gap * (bars + 1)) / bars;
      for (let i = 0; i < bars; i++) {
        let ratio = 0.08;
        if (isPlaying && !isLoading && !muted) {
          if (hasFFT) {
            ratio = Math.max(0.08, freqData[i % freqData.length] / 255);
          } else if (!reducedMotion) {
            ratio = 0.18 + 0.56 * Math.abs(Math.sin(time * 0.005 + i * 0.42));
          } else {
            ratio = 0.35;
          }
        }
        const barH = Math.max(4, ratio * (h - 12));
        const x = gap + i * (barW + gap);
        const y = h - barH - 5;
        ctx2d.fillStyle = ratio > 0.72 ? '#ef4444' : ratio > 0.44 ? '#eab308' : '#4ade80';
        ctx2d.fillRect(x, y, barW, barH);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isLoading, isPlaying, muted, reducedMotion]);

  // Clean pause on unmount
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) audioEl.pause();
    };
  }, []);

  const seekTo = useCallback(
    (targetSeconds) => {
      const audioEl = audioRef.current;
      const maxDur =
        (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0
          ? audioEl.duration
          : duration) || activeTrack.durationSec;
      const clamped = Math.max(0, Math.min(maxDur, targetSeconds));
      setCurrentTime(clamped);
      if (audioEl && loadedTrackIdRef.current === activeTrack.id) {
        try {
          audioEl.currentTime = clamped;
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }
    },
    [activeTrack.durationSec, activeTrack.id, duration]
  );

  const stepTrack = (delta) => {
    sound.tap();
    setActiveIdx((prev) => (prev + delta + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  };

  const skipSeconds = (delta) => {
    sound.tap();
    const base = audioRef.current ? audioRef.current.currentTime : currentTime;
    seekTo(base + delta);
  };

  const maxDuration = duration || activeTrack.durationSec;

  return (
    <div className="pos-app pos-player">
      <audio
        ref={audioRef}
        preload="auto"
        onTimeUpdate={(e) => {
          if (!isScrubbingRef.current) {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => {
          setActiveIdx((prev) => (prev + 1) % MUSIC_TRACKS.length);
          setIsPlaying(true);
        }}
      />

      <div className="pos-player-deck">
        <div className="pos-player-top">
          <div>
            <span className="pos-player-badge">
              {isLoading
                ? t.win.player.loading || 'Loading...'
                : isPlaying
                  ? t.win.player.playing
                  : currentTime > 0
                    ? t.win.player.paused
                    : t.win.player.ready}
            </span>
            <h2 className="pos-player-title">{activeTrack.title}</h2>
            <p className="pos-player-artist">{activeTrack.artist}</p>
          </div>
          <span className="pos-player-track-num">
            {String(activeIdx + 1).padStart(2, '0')} / {String(MUSIC_TRACKS.length).padStart(2, '0')}
          </span>
        </div>

        <canvas ref={canvasRef} width={520} height={74} className="pos-player-viz" />

        <div className="pos-player-seek-row">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={maxDuration}
            step={0.25}
            value={Math.min(currentTime, maxDuration)}
            disabled={isLoading}
            onPointerDown={() => {
              isScrubbingRef.current = true;
            }}
            onPointerUp={() => {
              isScrubbingRef.current = false;
            }}
            onPointerCancel={() => {
              isScrubbingRef.current = false;
            }}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Seek track position"
            className="pos-player-range"
          />
          <span>{formatTime(maxDuration)}</span>
        </div>

        <div className="pos-player-controls">
          <div className="pos-player-transport">
            <button
              type="button"
              className="pos-win-btn"
              onClick={() => stepTrack(-1)}
              aria-label="Previous track"
            >
              ⏮
            </button>
            <button
              type="button"
              className="pos-win-btn pos-player-skip"
              disabled={isLoading}
              onClick={() => skipSeconds(-10)}
              aria-label="Rewind 10 seconds"
            >
              -10s
            </button>
            <button
              type="button"
              className="pos-win-btn is-primary pos-player-play"
              disabled={isLoading}
              onClick={() => {
                sound.tap();
                setIsPlaying((p) => !p);
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              className="pos-win-btn pos-player-skip"
              disabled={isLoading}
              onClick={() => skipSeconds(10)}
              aria-label="Forward 10 seconds"
            >
              +10s
            </button>
            <button
              type="button"
              className="pos-win-btn"
              onClick={() => stepTrack(1)}
              aria-label="Next track"
            >
              ⏭
            </button>
          </div>

          <label className="pos-player-vol">
            <span>{t.win.player.volume}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="pos-player-range"
            />
          </label>
        </div>
      </div>

      <div className="pos-player-list-wrap">
        <div className="pos-player-list-head">
          <strong>
            {t.win.player.playlist} ({MUSIC_TRACKS.length})
          </strong>
          <span>{t.win.player.customTip}</span>
        </div>
        <div className="pos-player-list" role="listbox" aria-label={t.win.player.playlist}>
          {MUSIC_TRACKS.map((tr, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={tr.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`pos-player-row ${active ? 'is-active' : ''}`}
                onClick={() => {
                  sound.tap();
                  if (active) {
                    setIsPlaying((p) => !p);
                  } else {
                    setActiveIdx(idx);
                    setIsPlaying(true);
                  }
                }}
              >
                <span className="pos-player-idx">{String(idx + 1).padStart(2, '0')}</span>
                <span className="pos-player-row-meta">
                  <strong>{tr.title}</strong>
                  <span>{tr.artist}</span>
                </span>
                <span className="pos-player-dur">
                  {active && isPlaying ? '▶ ' : ''}
                  {tr.duration}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
