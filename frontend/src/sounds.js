// Zvučni efekti, napravljeni u kodu pomoću Web Audio API-ja.
// ZAŠTO bez audio fajlova: Web Audio je ugrađen u svaki browser, pa ne trebaju
// ni spoljne biblioteke ni fajlovi sa zvukom. Svaki zvuk je niz kratkih tonova.

// Jedan audio sistem za celu stranicu. Pravi se tek kada zatreba.
// ZAŠTO tek tada: browser dozvoljava zvuk tek pošto korisnik klikne na stranicu.
let audioContext = null;

// Vraća audio sistem i budi ga ako ga je browser uspavao.
function getAudioContext() {
  if (audioContext === null) {
    audioContext = new AudioContext();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

// Pravi audio sistem unapred, pre prvog zvuka.
// ZAŠTO: pravljenje audio sistema traje. Kada se pravio tek pri prvom zvuku,
// prvi tap na tablu je na telefonu zastajao baš kada žeton treba da krene.
// Merenje sa procesorom usporenim kao na telefonu: prvi tap je trajao 145 ms
// sa zvukom, a 21 ms bez zvuka.
// Poziva se na tap "Igraj" ili pri uključivanju zvuka. Browser dozvoljava zvuk
// tek posle dodira korisnika, a to su upravo takvi trenuci.
export function prepareSound() {
  getAudioContext();
}

// Pušta jedan ton.
// frequency - visina tona u hercima (440 je ton A)
// delay     - posle koliko sekundi ton počinje
// duration  - koliko sekundi traje
// wave      - oblik talasa, koji menja boju zvuka ('sine', 'triangle', 'square'...)
// volume    - jačina, od 0 do 1
// ZAŠTO jačina pada do skoro nule: nagli prekid tona zvuči kao "klik", a ovako
// ton prirodno utihne.
function playTone(frequency, delay, duration, wave, volume) {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;

  oscillator.type = wave;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

// Zvuk žetona koji udari u dno. Kasni malo, da bi se poklopio sa krajem animacije pada.
export function playDropSound() {
  playTone(170, 0.32, 0.12, 'triangle', 0.4);
  playTone(110, 0.32, 0.18, 'sine', 0.3);
}

// Fanfare za pobedu: rastući akord (do, mi, sol, do), pa dugačak završni ton.
export function playWinSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < notes.length; i++) {
    playTone(notes[i], 0.35 + i * 0.12, 0.3, 'square', 0.12);
  }
  playTone(1046.5, 0.35 + notes.length * 0.12, 0.8, 'triangle', 0.25);
  playTone(1318.5, 0.35 + notes.length * 0.12, 0.8, 'triangle', 0.15);
}

// Zvuk poraza: tonovi koji padaju, kao "tužna truba".
export function playLossSound() {
  const notes = [392, 370, 349.23, 329.63];
  for (let i = 0; i < notes.length; i++) {
    playTone(notes[i], 0.35 + i * 0.3, i === notes.length - 1 ? 0.9 : 0.32, 'sawtooth', 0.08);
  }
}

// Zvuk nerešenog ishoda: dva neutralna tona iste visine.
export function playDrawSound() {
  playTone(440, 0.35, 0.25, 'triangle', 0.25);
  playTone(440, 0.7, 0.4, 'triangle', 0.25);
}
