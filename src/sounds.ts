// ── MISTER HOGS — Sound Effects ──
// Uses Web Audio API — no external files needed.

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  try {
    const ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
    setTimeout(() => ac.close(), duration * 1000 + 100);
  } catch {}
}

function playMulti(notes: [number, number][], type: OscillatorType = 'sine', volume = 0.12) {
  try {
    const ac = new (window.AudioContext || (window as any).webkitAudioContext)();
    let time = ac.currentTime;
    notes.forEach(([freq, dur]) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = volume;
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(time);
      osc.stop(time + dur);
      time += dur * 0.7;
    });
    setTimeout(() => ac.close(), 1500);
  } catch {}
}

export const soundClick = () => playTone(800, 0.06, 'square', 0.08);
export const soundTap = () => playTone(600, 0.04, 'sine', 0.06);
export const soundAdd = () => { playTone(880, 0.08, 'sine', 0.1); setTimeout(() => playTone(1100, 0.06, 'sine', 0.08), 60); };
export const soundRemove = () => playTone(300, 0.1, 'square', 0.06);
export const soundSuccess = () => playMulti([[523, 0.1], [659, 0.1], [784, 0.15], [1047, 0.2]], 'sine', 0.1);
export const soundError = () => playMulti([[300, 0.15], [200, 0.2]], 'square', 0.06);
export const soundKitchen = () => playMulti([[1200, 0.08], [1500, 0.12]], 'sine', 0.12);
export const soundOpen = () => playMulti([[440, 0.08], [660, 0.1]], 'sine', 0.08);
export const soundPaid = () => playMulti([[523, 0.08], [784, 0.08], [1047, 0.12], [1318, 0.15]], 'sine', 0.1);
export const soundPrint = () => { playTone(1000, 0.03, 'square', 0.05); setTimeout(() => playTone(1200, 0.03, 'square', 0.05), 40); setTimeout(() => playTone(1000, 0.03, 'square', 0.05), 80); };
export const soundScan = () => playTone(1800, 0.12, 'sine', 0.15);
export const soundNav = () => playTone(500, 0.03, 'sine', 0.05);
