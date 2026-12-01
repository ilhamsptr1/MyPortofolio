import { useCallback, useEffect, useRef, useState } from 'react';
import { MUSIC_TRACKS } from '../../../data/musicTracks';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MediaPlayerApp({ sound, muted, reducedMotion, t }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(MUSIC_TRACKS[0].durationSec);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const connectedRef = useRef(false);
  const canvasRef = useRef(null);
  const loadedSrcRef = useRef('');

  const activeTrack = MUSIC_TRACKS[activeIdx] || MUSIC_TRACKS[0];
  const effectiveVolume = muted ? 0 : volume;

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

  // Load track & sync play/pause state
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || !activeTrack) return;

    if (loadedSrcRef.current !== activeTrack.src) {
      loadedSrcRef.current = activeTrack.src;
      audioEl.src = activeTrack.src;
      audioEl.load();
      setCurrentTime(0);
      setDuration(activeTrack.durationSec);
    }

    audioEl.volume = effectiveVolume;

    if (isPlaying) {
      ensureAnalyser(audioEl);
      audioEl.play().catch(() => setIsPlaying(false));
    } else {
      audioEl.pause();
    }
  }, [activeTrack, effectiveVolume, ensureAnalyser, isPlaying]);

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
      if (isPlaying && !muted && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        hasFFT = freqData.some((v) => v > 2);
      }

      const gap = 4;
      const barW = (w - gap * (bars + 1)) / bars;
      for (let i = 0; i < bars; i++) {
        let ratio = 0.08;
        if (isPlaying && !muted) {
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
  }, [isPlaying, muted, reducedMotion]);

  // Clean pause on unmount
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) audioEl.pause();
    };
  }, []);

  const stepTrack = (delta) => {
    sound.tap();
    setActiveIdx((prev) => (prev + delta + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  };

  return (
    <div className="pos-app pos-player">
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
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
              {isPlaying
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
            max={duration || activeTrack.durationSec}
            step={0.5}
            value={Math.min(currentTime, duration || activeTrack.durationSec)}
            onChange={(e) => {
              const next = Number(e.target.value);
              setCurrentTime(next);
              if (audioRef.current) audioRef.current.currentTime = next;
            }}
            aria-label="Seek track position"
            className="pos-player-range"
          />
          <span>{formatTime(duration || activeTrack.durationSec)}</span>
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
              className="pos-win-btn is-primary pos-player-play"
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
