import { useState } from 'react';
import StartMenu from './components/StartMenu.jsx';
import GameScreen from './components/GameScreen.jsx';
import RulesModal from './components/RulesModal.jsx';
import { PLAYER } from './gameLogic.js';
import { prepareSound } from './sounds.js';

// Glavna komponenta: čuva podešavanja i rezultat sesije i bira koji se ekran prikazuje.
// ZAŠTO je to stanje ovde: početni meni i ekran igre koriste ista podešavanja,
// a rezultat sesije mora da ostane i kada se igrač vrati u meni.
// ZAŠTO bez rutera: dva ekrana su samo dve vrednosti jedne promenljive (screen).
// Rezultat se ne čuva nigde, pa se poništava kada se stranica osveži. Isto važi
// i za prekidač Analitika: posle osvežavanja je opet isključen.
export default function App() {
  const [screen, setScreen] = useState('menu');
  const [difficulty, setDifficulty] = useState('medium');
  const [firstPlayer, setFirstPlayer] = useState(PLAYER);
  const [soundOn, setSoundOn] = useState(true);
  // Prekidač Analitika: da li se na ekranu igre vide ocene iznad kolona i paneli
  // sa statistikom AI-ja. Podrazumevano je isključen, pa igrač vidi običnu igru.
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [score, setScore] = useState({ player: 0, ai: 0, draws: 0 });
  const [rulesOpen, setRulesOpen] = useState(false);

  // Upisuje ishod završene partije u rezultat sesije.
  // ZAŠTO setScore dobija funkciju: React joj predaje NAJNOVIJI rezultat. Ovo se
  // poziva i iz odgovora servera, koji stiže kasnije, pa bi obična promenljiva
  // "score" mogla da bude zastarela.
  function handleGameEnd(result) {
    setScore(function (previous) {
      return addResult(previous, result);
    });
  }

  // Uključuje ili isključuje zvuk. Pri uključivanju odmah pravi audio sistem
  // (vidi prepareSound u sounds.js), da prvi sledeći zvuk ne bi zakočio igru.
  function toggleSound() {
    if (!soundOn) {
      prepareSound();
    }
    setSoundOn(!soundOn);
  }

  // Uključuje ili isključuje analitiku na ekranu igre.
  // ZAŠTO je ovo stanje ovde, a ne u GameScreen: GameScreen se briše kada igrač
  // ode u meni, pa bi se prekidač posle svakog povratka iz menija sam isključio.
  function toggleAnalytics() {
    setShowAnalytics(!showAnalytics);
  }

  function openRules() {
    setRulesOpen(true);
  }

  function closeRules() {
    setRulesOpen(false);
  }

  // Prelazi na ekran igre. Ako je zvuk uključen, audio sistem se pravi već sada,
  // na tap "Igraj", a ne usred prvog poteza.
  function showGame() {
    if (soundOn) {
      prepareSound();
    }
    setScreen('game');
  }

  function showMenu() {
    setScreen('menu');
  }

  return (
    <div className="app">
      {screen === 'menu' ? (
        <StartMenu
          difficulty={difficulty}
          firstPlayer={firstPlayer}
          onDifficultyChange={setDifficulty}
          onFirstPlayerChange={setFirstPlayer}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onShowRules={openRules}
          onPlay={showGame}
        />
      ) : (
        <GameScreen
          difficulty={difficulty}
          firstPlayer={firstPlayer}
          onDifficultyChange={setDifficulty}
          onFirstPlayerChange={setFirstPlayer}
          score={score}
          onGameEnd={handleGameEnd}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          showAnalytics={showAnalytics}
          onToggleAnalytics={toggleAnalytics}
          onShowRules={openRules}
          onBackToMenu={showMenu}
        />
      )}
      {rulesOpen && <RulesModal onClose={closeRules} />}
    </div>
  );
}

// Vraća nov rezultat sesije sa dodatim ishodom ('won', 'lost' ili 'draw').
function addResult(score, result) {
  let player = score.player;
  let ai = score.ai;
  let draws = score.draws;

  if (result === 'won') {
    player = player + 1;
  } else if (result === 'lost') {
    ai = ai + 1;
  } else {
    draws = draws + 1;
  }

  return { player: player, ai: ai, draws: draws };
}
