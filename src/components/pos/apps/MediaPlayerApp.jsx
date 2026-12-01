import { useEffect, useRef } from 'react';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MediaPlayerApp({ music, sound, muted, reducedMotion, t }) {
  const canvasRef = useRef(null);

  const {
    tracks,
    activeIdx,
    activeTrack,
    isPlaying,
    isLoading,
    volume,
    setVolume,
    currentTime,
    duration,
    analyserRef,
    togglePlay,
    playTrack,
    stepTrack,
    seekTo,
    skipSeconds,
    setScrubbing,
  } = music;

  // Real-time FFT spectrum bar visualizer attached to persistent OS audio analyser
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
  }, [analyserRef, isLoading, isPlaying, muted, reducedMotion]);

  const maxDuration = duration || activeTrack.durationSec;

  return (
    <div className="pos-app pos-player">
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
            {String(activeIdx + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}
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
            onPointerDown={() => setScrubbing(true)}
            onPointerUp={() => setScrubbing(false)}
            onPointerCancel={() => setScrubbing(false)}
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
              onClick={() => {
                sound.tap();
                stepTrack(-1);
              }}
              aria-label="Previous track"
            >
              ⏮
            </button>
            <button
              type="button"
              className="pos-win-btn pos-player-skip"
              disabled={isLoading}
              onClick={() => {
                sound.tap();
                skipSeconds(-10);
              }}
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
                togglePlay();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              className="pos-win-btn pos-player-skip"
              disabled={isLoading}
              onClick={() => {
                sound.tap();
                skipSeconds(10);
              }}
              aria-label="Forward 10 seconds"
            >
              +10s
            </button>
            <button
              type="button"
              className="pos-win-btn"
              onClick={() => {
                sound.tap();
                stepTrack(1);
              }}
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
            {t.win.player.playlist} ({tracks.length})
          </strong>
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
                  playTrack(idx);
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
