import { PLAYER } from '../gameLogic.js';

// Poruka iznad table: ko je na potezu, da AI razmišlja, da se server budi,
// greška ili ishod partije.
// ZAŠTO je sve na jednom mestu: igrač uvek gleda u isto mesto da bi znao šta se dešava.
export default function StatusLine(props) {
  if (props.status !== 'playing') {
    return <ResultMessage status={props.status} onNewGame={props.onNewGame} />;
  }

  if (props.errorMessage !== '') {
    return (
      <div className="status status-error">
        <span>{props.errorMessage}</span>
        <button type="button" className="button button-small" onClick={props.onRetry}>
          Pokušaj ponovo
        </button>
      </div>
    );
  }

  if (props.currentPlayer === PLAYER) {
    return (
      <div className="status">
        <span className="mini-piece mini-piece-player" />
        Tvoj potez – izaberi kolonu
      </div>
    );
  }

  if (props.serverWaking) {
    return <div className="status status-waking">Server se budi, sačekaj par sekundi…</div>;
  }

  return (
    <div className="status">
      <span className="mini-piece mini-piece-ai" />
      AI razmišlja
      <span className="thinking-dots" aria-hidden="true">
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </span>
    </div>
  );
}

// Velika animirana poruka na kraju partije i dugme za novu igru.
function ResultMessage({ status, onNewGame }) {
  let title = 'Nerešeno';
  let text = 'Tabla je puna, niko nije spojio četiri.';
  if (status === 'won') {
    title = 'Pobeda!';
    text = 'Četiri crvena u nizu. AI je savladan!';
  } else if (status === 'lost') {
    title = 'Poraz';
    text = 'AI je spojio četiri žuta žetona.';
  }

  return (
    <div className={'result result-' + status}>
      <div className="result-text">
        <span className="result-title">{title}</span>
        <span className="result-detail">{text}</span>
      </div>
      <button type="button" className="button button-play" onClick={onNewGame}>
        Igraj ponovo
      </button>
    </div>
  );
}
