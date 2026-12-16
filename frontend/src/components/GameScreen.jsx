import { useEffect, useState } from 'react';
import GameHeader from './GameHeader.jsx';
import StatusLine from './StatusLine.jsx';
import ColumnScores from './ColumnScores.jsx';
import Board from './Board.jsx';
import GameSettings from './GameSettings.jsx';
import AiPanel from './AiPanel.jsx';
import ComparePanel from './ComparePanel.jsx';
import Confetti from './Confetti.jsx';
import { AI, PLAYER, createEmptyBoard, dropPiece, findWinningCells, isBoardFull, isValidMove } from '../gameLogic.js';
import { requestAiMove, wait } from '../api.js';
import { playDrawSound, playDropSound, playLossSound, playWinSound } from '../sounds.js';

// Najkraće trajanje poteza AI-ja na ekranu, u milisekundama.
// ZAŠTO: na nivou Lako server odgovori za par milisekundi, pa bi žeton AI-ja pao
// pre nego što se završi animacija igračevog žetona. Ovako igrač vidi svoj potez
// i poruku "AI razmišlja...".
const MIN_AI_TURN_MS = 700;

// Ekran sa igrom: tabla, poruke, podešavanja i paneli sa statistikom.
// ZAŠTO je stanje partije ovde: tabla, igrač na potezu i ishod trebaju skoro
// svim delovima ovog ekrana, pa ih čuva njihov zajednički "roditelj".
// Stanje "status" može biti 'playing' (igra traje), 'won' (igrač je pobedio),
// 'lost' (AI je pobedio) ili 'draw' (nerešeno).
// ZAŠTO su ocene i paneli AI-ja uvek nacrtani, i kada je Analitika isključena:
// prekidač ih samo sakriva preko CSS klase. Zato ništa drugo na ekranu ne menja
// mesto, panel za poređenje pamti svoj rezultat, a partija teče bez prekida.
export default function GameScreen(props) {
  // useState(createEmptyBoard): React poziva funkciju samo pri prvom crtanju.
  const [board, setBoard] = useState(createEmptyBoard);
  const [currentPlayer, setCurrentPlayer] = useState(props.firstPlayer);
  const [status, setStatus] = useState('playing');
  const [winningCells, setWinningCells] = useState(null);
  // Nivo tekuće partije. Promena u podešavanjima važi tek od nove igre.
  const [gameDifficulty, setGameDifficulty] = useState(props.difficulty);
  // Statistika poslednjeg poteza AI-ja i tabla na kojoj je AI tada birao potez.
  const [aiStats, setAiStats] = useState(null);
  const [lastAiBoard, setLastAiBoard] = useState(null);
  const [serverWaking, setServerWaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // Redni broj partije. Služi da konfete krenu iznova u svakoj novoj pobedi.
  const [gameNumber, setGameNumber] = useState(1);

  // POTEZ AI-ja. React pokreće ovaj efekat posle svake promene table, igrača na
  // potezu, ishoda, nivoa ili greške. Efekat šalje zahtev samo ako je AI na potezu.
  // ZAŠTO promenljiva "cancelled": ako igrač u međuvremenu klikne "Nova igra" ili
  // se vrati u meni, React prvo pozove funkciju za čišćenje (return na kraju).
  // Ona postavi cancelled = true, pa zakasneli odgovor ne menja novu partiju.
  useEffect(
    function () {
      if (status !== 'playing' || currentPlayer !== AI || errorMessage !== '') {
        return;
      }
      let cancelled = false;

      function handleWaiting(isWaiting) {
        if (!cancelled) {
          setServerWaking(isWaiting);
        }
      }

      async function playAiTurn() {
        const startTime = Date.now();
        const result = await requestAiMove(board, gameDifficulty, handleWaiting);
        await waitAtLeast(startTime, MIN_AI_TURN_MS);
        if (cancelled) {
          return;
        }
        if (!result.ok) {
          setErrorMessage(result.error);
          return;
        }
        applyAiMove(board, result.data);
      }

      playAiTurn();
      return function () {
        cancelled = true;
      };
    },
    [board, currentPlayer, status, gameDifficulty, errorMessage],
  );

  // Pušta zvuk samo ako je zvuk uključen.
  function playSound(soundFunction) {
    if (props.soundOn) {
      soundFunction();
    }
  }

  // Igrač može da igra samo kada partija traje i kada je on na potezu.
  function canPlayerMove() {
    return status === 'playing' && currentPlayer === PLAYER;
  }

  // Klik igrača na kolonu: ubacuje crveni žeton i predaje potez AI-ju.
  function handleColumnClick(column) {
    if (!canPlayerMove() || !isValidMove(board, column)) {
      return;
    }
    const newBoard = dropPiece(board, column, PLAYER);
    setBoard(newBoard);
    playSound(playDropSound);
    if (finishIfGameOver(newBoard, PLAYER)) {
      return;
    }
    setCurrentPlayer(AI);
  }

  // Primenjuje potez koji je server izabrao i čuva statistiku za panel.
  // boardBefore je tabla poslata serveru: na njoj se kasnije poredi Minimax sa alfa-beta.
  function applyAiMove(boardBefore, stats) {
    const newBoard = dropPiece(boardBefore, stats.bestColumn, AI);
    setLastAiBoard(boardBefore);
    setAiStats(stats);
    setBoard(newBoard);
    playSound(playDropSound);
    if (finishIfGameOver(newBoard, AI)) {
      return;
    }
    setCurrentPlayer(PLAYER);
  }

  // Proverava da li je poslednji potez završio partiju. Vraća true ako jeste.
  function finishIfGameOver(newBoard, piece) {
    const cells = findWinningCells(newBoard, piece);
    if (cells !== null) {
      setWinningCells(cells);
      endGame(piece === PLAYER ? 'won' : 'lost');
      return true;
    }
    if (isBoardFull(newBoard)) {
      endGame('draw');
      return true;
    }
    return false;
  }

  // Završava partiju: pamti ishod, javlja ga rezultatu sesije i pušta zvuk.
  function endGame(result) {
    setStatus(result);
    props.onGameEnd(result);
    if (result === 'won') {
      playSound(playWinSound);
    } else if (result === 'lost') {
      playSound(playLossSound);
    } else {
      playSound(playDrawSound);
    }
  }

  // Počinje novu partiju sa podešavanjima koja su trenutno izabrana.
  function startNewGame() {
    setBoard(createEmptyBoard());
    setCurrentPlayer(props.firstPlayer);
    setStatus('playing');
    setWinningCells(null);
    setGameDifficulty(props.difficulty);
    setAiStats(null);
    setLastAiBoard(null);
    setServerWaking(false);
    setErrorMessage('');
    setGameNumber(gameNumber + 1);
  }

  // Briše grešku. Efekat za potez AI-ja se zbog toga pokreće ponovo i šalje novi zahtev.
  function retryAiMove() {
    setErrorMessage('');
  }

  return (
    <div className="game-screen">
      <GameHeader
        score={props.score}
        soundOn={props.soundOn}
        onToggleSound={props.onToggleSound}
        showAnalytics={props.showAnalytics}
        onToggleAnalytics={props.onToggleAnalytics}
        onShowRules={props.onShowRules}
        onBackToMenu={props.onBackToMenu}
      />

      <main className="game-layout">
        <section className="board-area">
          <StatusLine
            status={status}
            currentPlayer={currentPlayer}
            serverWaking={serverWaking}
            errorMessage={errorMessage}
            onRetry={retryAiMove}
            onNewGame={startNewGame}
          />
          <ColumnScores stats={aiStats} scoredBoard={lastAiBoard} visible={props.showAnalytics} />
          <Board
            board={board}
            winningCells={winningCells}
            disabled={!canPlayerMove()}
            lost={status === 'lost'}
            onColumnClick={handleColumnClick}
          />
        </section>

        <aside className="side-panels">
          <section className="panel">
            <h2 className="panel-title">Nova igra</h2>
            <GameSettings
              difficulty={props.difficulty}
              firstPlayer={props.firstPlayer}
              onDifficultyChange={props.onDifficultyChange}
              onFirstPlayerChange={props.onFirstPlayerChange}
            />
            <button type="button" className="button button-play button-wide" onClick={startNewGame}>
              Nova igra
            </button>
            <p className="panel-note">Promene nivoa i prvog igrača važe od nove igre.</p>
          </section>

          {/* Paneli sa statistikom AI-ja. Stoje ispod panela "Nova igra", pa kada
              ih prekidač sakrije, ništa iznad njih se ne pomera. */}
          <div className={props.showAnalytics ? 'analytics-panels' : 'analytics-panels analytics-panels-hidden'}>
            <AiPanel stats={aiStats} difficulty={gameDifficulty} />
            <ComparePanel board={lastAiBoard} />
          </div>
        </aside>
      </main>

      {status === 'won' && <Confetti key={gameNumber} />}
    </div>
  );
}

// Čeka dok od trenutka startTime ne prođe najmanje minimumMs milisekundi.
async function waitAtLeast(startTime, minimumMs) {
  const remaining = minimumMs - (Date.now() - startTime);
  if (remaining > 0) {
    await wait(remaining);
  }
}
