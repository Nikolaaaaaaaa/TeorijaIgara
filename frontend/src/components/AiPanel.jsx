import { findDifficulty } from '../difficulties.js';
import { formatColumn, formatMs, formatNumber } from '../format.js';

// Panel "Kako AI razmišlja": statistika poslednjeg poteza AI-ja.
// ZAŠTO postoji: pretraga je nevidljiva, a ovaj panel pokazuje šta se desilo u
// pozadini: dokle je stigla, koliko je pozicija pregledala i koliko je trajala.
export default function AiPanel({ stats, difficulty }) {
  const level = findDifficulty(difficulty);
  return (
    <section className="panel">
      <h2 className="panel-title">Kako AI razmišlja</h2>
      <p className="panel-note">
        Nivo: <strong>{level.label}</strong> ({level.description})
      </p>
      {stats === null ? <p className="panel-empty">AI još nije odigrao nijedan potez.</p> : <AiStats stats={stats} />}
    </section>
  );
}

// Brojevi poslednje pretrage, grafikon čvorova po dubini i objašnjenje ocena.
function AiStats({ stats }) {
  const discarded = stats.totalNodes - sum(stats.nodesPerDepth);
  return (
    <div>
      <dl className="stats">
        <dt>Dostignuta dubina</dt>
        <dd>{stats.completedDepth}</dd>
        <dt>Pregledano čvorova</dt>
        <dd>{formatNumber(stats.totalNodes)}</dd>
        <dt>Vreme razmišljanja</dt>
        <dd>{formatMs(stats.thinkingTimeMs)}</dd>
        <dt>Izabrana kolona</dt>
        <dd>{formatColumn(stats.bestColumn)}</dd>
      </dl>

      <h3 className="panel-subtitle">Čvorovi po dubini</h3>
      <DepthChart nodesPerDepth={stats.nodesPerDepth} />
      {discarded > 0 && (
        <p className="panel-note">
          Dubina {stats.completedDepth + 1} nije završena pre isteka vremena, pa je odbačena (
          {formatNumber(discarded)} čvorova).
        </p>
      )}

      <p className="panel-note">
        Iznad table: <span className="legend-best">zeleno</span> je tačna ocena izabrane kolone. Za ostale
        kolone alfa-beta zna samo da nisu bolje, pa piše „≤“.
      </p>
    </div>
  );
}

// Trakasti grafikon: koliko je čvorova pregledano na svakoj dubini.
// ZAŠTO je koristan: vidi se da svaka sledeća dubina košta mnogo više od
// prethodne, pa ponavljanje plićih dubina u iterativnom produbljivanju skoro ništa ne košta.
function DepthChart({ nodesPerDepth }) {
  const largest = findLargest(nodesPerDepth);
  const rows = [];
  for (let i = 0; i < nodesPerDepth.length; i++) {
    const width = largest > 0 ? (nodesPerDepth[i] / largest) * 100 : 0;
    rows.push(
      <div key={i} className="depth-row">
        <span className="depth-label">{i + 1}</span>
        <span className="depth-track">
          <span className="depth-bar" style={{ width: width + '%' }} />
        </span>
        <span className="depth-value">{formatNumber(nodesPerDepth[i])}</span>
      </div>,
    );
  }
  return <div className="depth-chart">{rows}</div>;
}

// Sabira sve brojeve u nizu.
function sum(values) {
  let total = 0;
  for (let i = 0; i < values.length; i++) {
    total = total + values[i];
  }
  return total;
}

// Vraća najveći broj u nizu (0 za prazan niz).
function findLargest(values) {
  let largest = 0;
  for (let i = 0; i < values.length; i++) {
    if (values[i] > largest) {
      largest = values[i];
    }
  }
  return largest;
}
