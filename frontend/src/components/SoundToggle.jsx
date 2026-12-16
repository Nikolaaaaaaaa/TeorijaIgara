// Dugme za uključivanje i isključivanje zvuka.
// ZAŠTO postoji: zvuk na prezentaciji može da smeta, pa mora lako da se isključi.
export default function SoundToggle({ soundOn, onToggle }) {
  return (
    <button
      type="button"
      className="button button-light button-icon"
      onClick={onToggle}
      aria-label={soundOn ? 'Isključi zvuk' : 'Uključi zvuk'}
      title={soundOn ? 'Isključi zvuk' : 'Uključi zvuk'}
    >
      {soundOn ? '🔊' : '🔇'}
    </button>
  );
}
