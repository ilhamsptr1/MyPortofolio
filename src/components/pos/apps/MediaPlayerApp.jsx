import { useCallback, useEffect, useRef, useState } from 'react';
import { BUILTIN_SYNTH_TRACKS, CUSTOM_MUSIC_TRACKS } from '../../../data/musicTracks';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MediaPlayerApp({ sound, muted, reducedMotion, t }) {
  const initialTracks =
    CUSTOM_MUSIC_TRACKS.length > 0
      ? [...CUSTOM_MUSIC_TRACKS, ...BUILTIN_SYNTH_TRACKS]
      : BUILTIN_SYNTH_TRACKS;

  const [tracks, setTracks] = useState(initialTracks);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const synthTimerRef = useRef(null);
  const synthStepRef = useRef(0);
  const analyserRef = useRef(null);
  const sourceNodeMapRef = useRef(new WeakMap());
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const objectUrlsRef = useRef([]);

  const activeTrack = tracks[activeIdx] || tracks[0];
  const effectiveVolume = muted ? 0 : volume;

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const ensureAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const startSynth = useCallback(
    (track) => {
      stopSynth();
      const ctx = ensureAudioCtx();
      if (!ctx) return;

      const stepMs = Math.round((60 / (track.bpm || 86)) * 500);
      synthStepRef.current = 0;

      const playStep = () => {
        if (!audioCtxRef.current) return;
        const now = ctx.currentTime;
        const step = synthStepRef.current;
        const gainVal = muted ? 0 : volume * 0.14;

        // Warm chord every 4 steps
        if (step % 4 === 0 && gainVal > 0) {
          const chord = track.chords[Math.floor(step / 4) % track.chords.length];
          chord.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(gainVal * 0.42, now + 0.06);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (stepMs * 3.8) / 1000);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + (stepMs * 4) / 1000);
          });
        }

        // Soft melody note
        const note = track.melody[step % track.melody.length];
        if (note > 0 && gainVal > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(gainVal * 0.5, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.36);
        }

        synthStepRef.current += 1;
      };

      playStep();
      synthTimerRef.current = setInterval(playStep, stepMs);
    },
    [ensureAudioCtx, muted, stopSynth, volume]
  );

  // Sync playback whenever active track or isPlaying changes
  useEffect(() => {
    const audioEl = audioRef.current;
    stopSynth();

    if (!activeTrack) return;

    if (activeTrack.type === 'audio' && audioEl) {
      if (audioEl.src !== activeTrack.src && !audioEl.src.endsWith(activeTrack.src)) {
        audioEl.src = activeTrack.src;
      }
      audioEl.volume = effectiveVolume;
      if (isPlaying) {
        const ctx = ensureAudioCtx();
        if (ctx && !sourceNodeMapRef.current.has(audioEl)) {
          try {
            const srcNode = ctx.createMediaElementSource(audioEl);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            srcNode.connect(analyser);
            analyser.connect(ctx.destination);
            sourceNodeMapRef.current.set(audioEl, srcNode);
            analyserRef.current = analyser;
          } catch {
            // Fallback to plain HTMLAudioElement playback
          }
        }
        audioEl.play().catch(() => setIsPlaying(false));
      } else {
        audioEl.pause();
      }
    } else {
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
      setCurrentTime(0);
      setDuration(0);
      if (isPlaying) {
        startSynth(activeTrack);
      }
    }
  }, [activeTrack, effectiveVolume, ensureAudioCtx, isPlaying, startSynth, stopSynth]);

  // Keep HTML audio element volume synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = effectiveVolume;
    }
  }, [effectiveVolume]);

  // Visualizer loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let rafId = 0;
    const bars = 24;
    const freqData = new Uint8Array(32);

    const draw = (time) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.fillStyle = '#101214';
      ctx2d.fillRect(0, 0, w, h);

      let hasRealFFT = false;
      if (isPlaying && activeTrack?.type === 'audio' && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        hasRealFFT = true;
      }

      const gap = 4;
      const barW = (w - gap * (bars + 1)) / bars;
      for (let i = 0; i < bars; i++) {
        let ratio = 0.08;
        if (isPlaying && !muted) {
          if (hasRealFFT) {
            ratio = Math.max(0.08, freqData[i % freqData.length] / 255);
          } else if (!reducedMotion) {
            ratio =
              0.18 +
              0.68 *
                Math.abs(Math.sin(time * 0.0045 + i * 0.45) * Math.cos(time * 0.002 + i * 0.22));
          } else {
            ratio = 0.38;
          }
        }
        const barH = Math.max(4, ratio * (h - 14));
        const x = gap + i * (barW + gap);
        const y = h - barH - 6;
        ctx2d.fillStyle = ratio > 0.72 ? '#ef4444' : ratio > 0.45 ? '#eab308' : '#4ade80';
        ctx2d.fillRect(x, y, barW, barH);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [activeTrack?.type, isPlaying, muted, reducedMotion]);

  // Cleanup audio and object URLs on unmount
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      stopSynth();
      if (audioEl) audioEl.pause();
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [stopSynth]);

  const handleLoadFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    sound.select(true);

    const added = files.map((file, i) => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return {
        id: `local-${Date.now()}-${i}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        artist: 'My Music (Local File)',
        src: url,
        duration: 'AUDIO',
        type: 'audio',
      };
    });

    setTracks((prev) => [...added, ...prev]);
    setActiveIdx(0);
    setIsPlaying(true);
    e.target.value = '';
  };

  const stepTrack = (delta) => {
    sound.tap();
    setActiveIdx((prev) => (prev + delta + tracks.length) % tracks.length);
  };

  return (
    <div className="pos-app pos-player">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => stepTrack(1)}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="sr-only-seo"
        onChange={handleLoadFiles}
      />

      <div className="pos-player-deck">
        <div className="pos-player-top">
          <div>
            <span className="pos-player-badge">
              {isPlaying ? t.win.player.playing : currentTime > 0 ? t.win.player.paused : t.win.player.ready}
            </span>
            <h2 className="pos-player-title">{activeTrack?.title}</h2>
            <p className="pos-player-artist">{activeTrack?.artist}</p>
          </div>
          <button
            type="button"
            className="pos-win-btn is-primary"
            onClick={() => {
              sound.tap();
              fileInputRef.current?.click();
            }}
          >
            {t.win.player.addMusic}
          </button>
        </div>

        <canvas ref={canvasRef} width={480} height={92} className="pos-player-viz" />

        {activeTrack?.type === 'audio' && duration > 0 && (
          <div className="pos-player-seek-row">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration}
              step={0.5}
              value={currentTime}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (audioRef.current) audioRef.current.currentTime = next;
              }}
              aria-label="Seek track position"
              className="pos-player-range"
            />
            <span>{formatTime(duration)}</span>
          </div>
        )}

        <div className="pos-player-controls">
          <div className="pos-player-transport">
            <button type="button" className="pos-win-btn" onClick={() => stepTrack(-1)} aria-label="Previous track">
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
            <button type="button" className="pos-win-btn" onClick={() => stepTrack(1)} aria-label="Next track">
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
          <strong>{t.win.player.playlist} ({tracks.length})</strong>
          <span>{t.win.player.customTip}</span>
        </div>
        <div className="pos-player-list" role="listbox" aria-label={t.win.player.playlist}>
          {tracks.map((tr, idx) => {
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
                  setActiveIdx(idx);
                  setIsPlaying(true);
                }}
              >
                <span className="pos-player-idx">{String(idx + 1).padStart(2, '0')}</span>
                <span className="pos-player-row-meta">
                  <strong>{tr.title}</strong>
                  <span>{tr.artist}</span>
                </span>
                <span className="pos-player-dur">{tr.duration}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
