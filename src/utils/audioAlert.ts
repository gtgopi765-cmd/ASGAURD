// Synthesize tactical sound using Web Audio API

let audioCtx: AudioContext | null = null;
let sirenInterval: any = null;

export function playSirenTone(start: boolean) {
  if (!start) {
    if (sirenInterval) {
      clearInterval(sirenInterval);
      sirenInterval = null;
    }
    return;
  }

  if (sirenInterval) return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const beep = (freq: number, duration: number) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    };

    // Initial alert burst
    beep(880, 0.2);
    setTimeout(() => beep(660, 0.3), 250);

    // Periodic tactical ping every 4 seconds
    sirenInterval = setInterval(() => {
      beep(880, 0.15);
      setTimeout(() => beep(660, 0.25), 200);
    }, 4000);
  } catch (err) {
    console.warn('Audio siren warning not supported or prevented by user gesture policy:', err);
  }
}
