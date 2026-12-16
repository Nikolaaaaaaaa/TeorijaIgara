import SoundToggle from './SoundToggle.jsx';
import AnalyticsToggle from './AnalyticsToggle.jsx';

// Zaglavlje ekrana igre: naslov, rezultat sesije, dugmad Pravila, zvuk i Meni
// i prekidač Analitika.
// ZAŠTO je prekidač ovde: zaglavlje je na vrhu stranice, pa kada ga igrač klikne,
// stranica nije skrolovana nadole. Zato skraćivanje stranice pri isključivanju
// ne pomera ono što je na ekranu.
export default function GameHeader(props) {
  return (
    <header className="game-header">
      <h1 className="game-title">Četiri u nizu</h1>
      <ScoreBoard score={props.score} />
      <div className="header-buttons">
        <button type="button" className="button button-light" onClick={props.onShowRules}>
          Pravila
        </button>
        <SoundToggle soundOn={props.soundOn} onToggle={props.onToggleSound} />
        <button type="button" className="button button-light" onClick={props.onBackToMenu}>
          Meni
        </button>
        <AnalyticsToggle showAnalytics={props.showAnalytics} onToggle={props.onToggleAnalytics} />
      </div>
    </header>
  );
}

// Rezultat sesije, na primer "Ti 3 : 2 AI".
// ZAŠTO bez baze: rezultat važi samo dok je stranica otvorena, pa je dovoljno
// da ga čuva React (u komponenti App).
function ScoreBoard({ score }) {
  return (
    <div className="scoreboard" aria-label="Rezultat sesije">
      <span className="score-side">
        <span className="mini-piece mini-piece-player" />
        Ti
      </span>
      <span className="score-numbers">
        {score.player} : {score.ai}
      </span>
      <span className="score-side">
        AI
        <span className="mini-piece mini-piece-ai" />
      </span>
      <span className="score-draws">nerešeno: {score.draws}</span>
    </div>
  );
}
