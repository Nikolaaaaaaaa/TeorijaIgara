import { useState } from 'react';

const CONFETTI_COUNT = 90;
const CONFETTI_COLORS = ['#ef233c', '#ffd60a', '#3b82f6', '#22c55e', '#f97316', '#a855f7'];

// Konfete pri pobedi igrača, napravljene samo od CSS-a.
// Svaka konfeta je mali obojeni pravougaonik koji pada sa vrha ekrana (animacija
// "confetti-fall" u styles.css). Razlikuju se po mestu, boji, veličini i brzini.
// ZAŠTO useState(createPieces): nasumične vrednosti se izračunaju SAMO JEDNOM.
// Da se računaju pri svakom crtanju, konfete bi skakale po ekranu.
export default function Confetti() {
  const [pieces] = useState(createPieces);

  const elements = [];
  for (let i = 0; i < pieces.length; i++) {
    elements.push(<span key={i} className="confetti-piece" style={pieces[i]} />);
  }

  return (
    <div className="confetti" aria-hidden="true">
      {elements}
    </div>
  );
}

// Pravi nasumičan izgled svake konfete, kao CSS stil.
function createPieces() {
  const pieces = [];
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    pieces.push({
      left: randomBetween(0, 100) + '%',
      width: randomBetween(7, 13) + 'px',
      height: randomBetween(10, 18) + 'px',
      backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      animationDelay: randomBetween(0, 0.9) + 's',
      animationDuration: randomBetween(2.6, 4.6) + 's',
    });
  }
  return pieces;
}

// Vraća nasumičan broj između min i max.
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}
