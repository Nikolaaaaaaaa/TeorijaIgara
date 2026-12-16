import { useEffect, useState } from 'react';
import GameSettings from './GameSettings.jsx';
import SoundToggle from './SoundToggle.jsx';
import { checkHealth } from '../api.js';

// Početni meni: naslov, izbor nivoa i ko igra prvi, dugme "Igraj" i stanje servera.
// ZAŠTO meni odmah proverava server: besplatni server na Renderu spava kada ga
// niko ne koristi. Dok igrač bira podešavanja, server stigne da se probudi.
export default function StartMenu(props) {
  const [serverStatus, setServerStatus] = useState('checking');

  // Proverava server samo jednom, kada se meni prvi put prikaže (prazan niz []).
  // ZAŠTO promenljiva "cancelled": ako igrač napusti meni pre odgovora, odgovor
  // više ne sme da menja stanje menija koji se ne vidi.
  useEffect(function () {
    let cancelled = false;

    function handleWaiting(isWaiting) {
      if (!cancelled && isWaiting) {
        setServerStatus('waking');
      }
    }

    async function wakeServer() {
      const result = await checkHealth(handleWaiting);
      if (!cancelled) {
        setServerStatus(result.ok ? 'ready' : 'error');
      }
    }

    wakeServer();
    return function () {
      cancelled = true;
    };
  }, []);

  return (
    <main className="menu-screen">
      <div className="menu-card">
        <MenuLogo />
        <h1 className="menu-title">Četiri u nizu</h1>
        <p className="menu-subtitle">Igraj protiv računara koji razmišlja alfa-beta algoritmom.</p>

        <GameSettings
          difficulty={props.difficulty}
          firstPlayer={props.firstPlayer}
          onDifficultyChange={props.onDifficultyChange}
          onFirstPlayerChange={props.onFirstPlayerChange}
        />

        <button type="button" className="button button-play" onClick={props.onPlay}>
          Igraj
        </button>

        <div className="menu-links">
          <button type="button" className="button button-light" onClick={props.onShowRules}>
            Pravila igre
          </button>
          <SoundToggle soundOn={props.soundOn} onToggle={props.onToggleSound} />
        </div>

        <ServerStatus status={serverStatus} />
      </div>
    </main>
  );
}

// Ukrasni red od četiri žetona iznad naslova, kao pobednička četvorka.
function MenuLogo() {
  return (
    <div className="menu-logo" aria-hidden="true">
      <span className="piece piece-static piece-player" />
      <span className="piece piece-static piece-ai" />
      <span className="piece piece-static piece-player" />
      <span className="piece piece-static piece-ai" />
    </div>
  );
}

// Prikazuje stanje servera ispod menija, u jednoj rečenici.
function ServerStatus({ status }) {
  let text = 'Proveravam server…';
  if (status === 'waking') {
    text = 'Server se budi, sačekaj par sekundi…';
  } else if (status === 'ready') {
    text = 'Server je spreman.';
  } else if (status === 'error') {
    text = 'Server ne odgovara. Igra će pokušati ponovo kada AI bude na potezu.';
  }

  return <p className={'server-status server-status-' + status}>{text}</p>;
}
