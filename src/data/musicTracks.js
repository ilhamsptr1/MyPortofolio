/**
 * Playlist configuration for the POS Media Player.
 *
 * Cara memakai musik kamu sendiri (MP3 / WAV / OGG / M4A):
 * 1. Letakkan file musik ke folder: public/music/
 * 2. Tambahkan entry ke CUSTOM_MUSIC_TRACKS di bawah ini, contoh:
 *    {
 *      id: 'lagu-1',
 *      title: 'Judul Lagu Kamu',
 *      artist: 'Ilham Saputra',
 *      src: '/music/lagu-kamu.mp3',
 *      duration: '03:24',
 *      type: 'audio',
 *    }
 *
 * Jika CUSTOM_MUSIC_TRACKS masih kosong, player otomatis menyediakan
 * 3 track synth Web Audio bawaan + tombol "Muat Lagu Sendiri" dari perangkat.
 */
export const CUSTOM_MUSIC_TRACKS = [];

export const BUILTIN_SYNTH_TRACKS = [
  {
    id: 'synth-late-night',
    title: 'Midnight Code Session',
    artist: 'ILHAM POS SYNTH · 86 BPM',
    duration: 'LOOP',
    type: 'synth',
    bpm: 86,
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 246.94, 293.66, 329.63],
    ],
    melody: [523.25, 0, 659.25, 587.33, 523.25, 0, 440.0, 493.88],
  },
  {
    id: 'synth-olive-desk',
    title: 'Olive Studio Lo-Fi',
    artist: 'ILHAM POS SYNTH · 78 BPM',
    duration: 'LOOP',
    type: 'synth',
    bpm: 78,
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 349.23],
    ],
    melody: [659.25, 587.33, 523.25, 0, 587.33, 659.25, 783.99, 0],
  },
  {
    id: 'synth-pixel-pulse',
    title: 'Retro Terminal Pulse',
    artist: 'ILHAM POS SYNTH · 108 BPM',
    duration: 'LOOP',
    type: 'synth',
    bpm: 108,
    chords: [
      [196.0, 246.94, 293.66],
      [164.81, 196.0, 246.94],
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
    ],
    melody: [392.0, 493.88, 587.33, 493.88, 659.25, 587.33, 493.88, 440.0],
  },
];
