import { useCallback, useEffect, useRef, useState } from 'react';
import { MUSIC_TRACKS } from '../data/musicTracks';

// Cached Blob URLs ensure every MP3 supports instant random-access seeking
// even on static hosts without HTTP Range / 206 Partial Content headers.
const blobUrlCache = new Map();

export function useGlobalMusicPlayer(muted) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolumeState] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(MUSIC_TRACKS[0].durationSec);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const connectedRef = useRef(false);
  const loadedTrackIdRef = useRef('');
  const isScrubbingRef = useRef(false);
  const wantPlayRef = useRef(false);
  const effectiveVolumeRef = useRef(0.8);

  const activeTrack = MUSIC_TRACKS[activeIdx] || MUSIC_TRACKS[0];
  const effectiveVolume = muted ? 0 : volume;
  wantPlayRef.current = isPlaying;
  effectiveVolumeRef.current = effectiveVolume;

  // Create single persistent HTMLAudioElement once for the whole OS session
  if (!audioRef.current && typeof Audio !== 'undefined') {
    const el = new Audio();
    el.preload = 'auto';
    audioRef.current = el;
  }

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

  // Attach persistent audio listeners
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    const onTimeUpdate = () => {
      if (!isScrubbingRef.current) {
        setCurrentTime(audioEl.currentTime);
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        setDuration(audioEl.duration);
      }
    };

    const onEnded = () => {
      setActiveIdx((prev) => (prev + 1) % MUSIC_TRACKS.length);
      setIsPlaying(true);
    };

    audioEl.addEventListener('timeupdate', onTimeUpdate);
    audioEl.addEventListener('loadedmetadata', onLoadedMetadata);
    audioEl.addEventListener('ended', onEnded);

    return () => {
      audioEl.removeEventListener('timeupdate', onTimeUpdate);
      audioEl.removeEventListener('loadedmetadata', onLoadedMetadata);
      audioEl.removeEventListener('ended', onEnded);
    };
  }, []);

  // Fetch & load MP3 into seekable Blob URL on track change (lazy until play or track load)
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

      // Avoid downloading multi-MB MP3s on initial page load until user starts playing
      // or explicitly switches tracks while playing.
      if (!wantPlayRef.current && !blobUrlCache.has(activeTrack.src)) {
        return;
      }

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
  }, [activeTrack, ensureAnalyser, isPlaying]);

  // Sync play/pause once track is loaded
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

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const playTrack = useCallback((idx) => {
    setActiveIdx((curr) => {
      if (curr === idx) {
        setIsPlaying((p) => !p);
        return curr;
      }
      setIsPlaying(true);
      return idx;
    });
  }, []);

  const stepTrack = useCallback((delta) => {
    setActiveIdx((prev) => (prev + delta + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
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

  const skipSeconds = useCallback(
    (delta) => {
      const base =
        audioRef.current && loadedTrackIdRef.current === activeTrack.id
          ? audioRef.current.currentTime
          : currentTime;
      seekTo(base + delta);
    },
    [activeTrack.id, currentTime, seekTo]
  );

  const setScrubbing = useCallback((active) => {
    isScrubbingRef.current = active;
  }, []);

  return {
    tracks: MUSIC_TRACKS,
    activeIdx,
    activeTrack,
    isPlaying,
    isLoading,
    volume,
    setVolume: setVolumeState,
    currentTime,
    duration: duration || activeTrack.durationSec,
    analyserRef,
    togglePlay,
    playTrack,
    stepTrack,
    seekTo,
    skipSeconds,
    setScrubbing,
  };
}
