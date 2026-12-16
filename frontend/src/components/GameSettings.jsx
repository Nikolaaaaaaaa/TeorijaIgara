import { DIFFICULTIES } from '../difficulties.js';
import { AI, PLAYER } from '../gameLogic.js';

// Izbor nivoa težine i ko igra prvi. Koristi se i u meniju i na ekranu igre.
// ZAŠTO dugmad umesto padajuće liste: svi izbori se vide odjednom, a izabrani
// je istaknut, pa se jednim pogledom vidi kako je igra podešena.
// ZAŠTO su ovde lambde (() => ...): svako dugme mora da prijavi SVOJ izbor, pa
// mu dajemo malu funkciju koja pamti koji je to izbor.
export default function GameSettings(props) {
  return (
    <div className="settings">
      <div className="settings-group">
        <span className="settings-label">Nivo težine</span>
        <div className="choices">{createDifficultyButtons(props.difficulty, props.onDifficultyChange)}</div>
      </div>
      <div className="settings-group">
        <span className="settings-label">Prvi igra</span>
        <div className="choices">
          <ChoiceButton
            label="Ja"
            detail="crveni žeton"
            selected={props.firstPlayer === PLAYER}
            onClick={() => props.onFirstPlayerChange(PLAYER)}
          />
          <ChoiceButton
            label="AI"
            detail="žuti žeton"
            selected={props.firstPlayer === AI}
            onClick={() => props.onFirstPlayerChange(AI)}
          />
        </div>
      </div>
    </div>
  );
}

// Pravi po jedno dugme za svaki nivo težine.
// ZAŠTO "key": React po njemu prepoznaje koje je dugme koje kada ponovo crta listu.
function createDifficultyButtons(selectedValue, onChange) {
  const buttons = [];
  for (let i = 0; i < DIFFICULTIES.length; i++) {
    const option = DIFFICULTIES[i];
    buttons.push(
      <ChoiceButton
        key={option.value}
        label={option.label}
        detail={option.description}
        selected={option.value === selectedValue}
        onClick={() => onChange(option.value)}
      />,
    );
  }
  return buttons;
}

// Jedno dugme izbora: naziv, kratak opis i oznaka da li je izabrano.
// aria-pressed govori čitačima ekrana da je dugme "uključeno".
function ChoiceButton({ label, detail, selected, onClick }) {
  return (
    <button
      type="button"
      className={selected ? 'choice choice-selected' : 'choice'}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="choice-label">{label}</span>
      <span className="choice-detail">{detail}</span>
    </button>
  );
}
