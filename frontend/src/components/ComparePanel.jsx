import { useState } from 'react';
import { requestComparison } from '../api.js';
import { formatColumn, formatMs, formatNumber, formatSavings } from '../format.js';

// Najveća dubina za poređenje. Mora da se slaže sa ApiValidation.MaxCompareDepth na serveru.
const MAX_COMPARE_DEPTH = 6;
const DEFAULT_COMPARE_DEPTH = 5;

// Panel "Uporedi Minimax i Alfa-beta".
// Oba algoritma se pokreću na ISTOJ poziciji i ISTOJ dubini, pa se vidi da biraju
// isti potez, a da alfa-beta pregleda mnogo manje čvorova.
// ZAŠTO baš pozicija pre poslednjeg poteza AI-ja: to je pozicija u kojoj je AI
// stvarno birao potez, pa poređenje objašnjava upravo taj potez.
export default function ComparePanel({ board }) {
  const [depth, setDepth] = useState(DEFAULT_COMPARE_DEPTH);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [waking, setWaking] = useState(false);
  const [error, setError] = useState('');

  // Šalje zahtev za poređenje i pamti rezultat zajedno sa tablom za koju važi.
  async function handleCompare() {
    const comparedBoard = board;
    setLoading(true);
    setError('');
    const response = await requestComparison(comparedBoard, depth, setWaking);
    setLoading(false);
    if (response.ok) {
      setResult({ board: comparedBoard, data: response.data });
    } else {
      setError(response.error);
    }
  }

  function handleDepthChange(event) {
    setDepth(Number(event.target.value));
  }

  // Rezultat se prikazuje samo dok važi za trenutnu poziciju. Kada AI odigra
  // novi potez, staro poređenje više ne opisuje ono što se vidi na tabli.
  const visibleResult = result !== null && result.board === board ? result.data : null;

  return (
    <section className="panel">
      <h2 className="panel-title">Minimax ili alfa-beta?</h2>
      {board === null ? (
        <p className="panel-empty">Poređenje je dostupno kada AI odigra prvi potez.</p>
      ) : (
        <div>
          <p className="panel-note">Pozicija u kojoj je AI poslednji put birao potez.</p>
          <div className="compare-controls">
            <label className="compare-depth">
              Dubina
              <select value={depth} onChange={handleDepthChange} disabled={loading}>
                {createDepthOptions()}
              </select>
            </label>
            <button type="button" className="button" onClick={handleCompare} disabled={loading}>
              {loading ? 'Računam…' : 'Uporedi Minimax i Alfa-beta'}
            </button>
          </div>
          {waking && <p className="panel-note">Server se budi, sačekaj par sekundi…</p>}
          {error !== '' && <p className="panel-error">{error}</p>}
          {visibleResult !== null && <CompareTable result={visibleResult} />}
        </div>
      )}
    </section>
  );
}

// Pravi izbor dubine od 1 do MAX_COMPARE_DEPTH.
function createDepthOptions() {
  const options = [];
  for (let depth = 1; depth <= MAX_COMPARE_DEPTH; depth++) {
    options.push(
      <option key={depth} value={depth}>
        {depth}
      </option>,
    );
  }
  return options;
}

// Tabela sa rezultatima oba algoritma i procentom uštede.
function CompareTable({ result }) {
  const minimax = result.minimax;
  const alphaBeta = result.alphaBeta;
  const sameMove = minimax.column === alphaBeta.column;

  return (
    <div>
      <table className="compare-table">
        <thead>
          <tr>
            <th>Algoritam</th>
            <th>Kolona</th>
            <th>Čvorovi</th>
            <th>Vreme</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Minimax</td>
            <td>{formatColumn(minimax.column)}</td>
            <td>{formatNumber(minimax.nodes)}</td>
            <td>{formatMs(minimax.timeMs)}</td>
          </tr>
          <tr>
            <td>Alfa-beta</td>
            <td>{formatColumn(alphaBeta.column)}</td>
            <td>{formatNumber(alphaBeta.nodes)}</td>
            <td>{formatMs(alphaBeta.timeMs)}</td>
          </tr>
          <tr className="savings-row">
            <td>Ušteda</td>
            <td></td>
            <td>{formatSavings(minimax.nodes, alphaBeta.nodes)}</td>
            <td>{formatSavings(minimax.timeMs, alphaBeta.timeMs)}</td>
          </tr>
        </tbody>
      </table>
      <p className={sameMove ? 'compare-verdict' : 'compare-verdict compare-verdict-different'}>
        {sameMove
          ? 'Oba algoritma biraju kolonu ' + formatColumn(alphaBeta.column) + ' na dubini ' + result.depth + '.'
          : 'Algoritmi su izabrali različite kolone.'}
      </p>
    </div>
  );
}
