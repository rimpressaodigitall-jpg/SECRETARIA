export function playAlertChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Play a sequence of 3 loud persistent chimes (alarm style)
    [0, 0.25, 0.5].forEach((delay, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = index % 2 === 0 ? 'square' : 'sine';
      osc.frequency.setValueAtTime(index === 2 ? 1046.50 : 880, audioCtx.currentTime + delay); // A5 or C6

      gain.gain.setValueAtTime(0.4, audioCtx.currentTime + delay); // High volume
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + delay + 0.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(audioCtx.currentTime + delay);
      osc.stop(audioCtx.currentTime + delay + 0.22);
    });
  } catch (e) {
    console.warn('Audio playback prevented or not supported:', e);
  }
}

