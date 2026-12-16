import { useEffect } from 'react';

// Prozor sa pravilima igre i kratkim objašnjenjem kako AI razmišlja.
// Zatvara se dugmetom, klikom pored prozora ili tasterom Escape.
export default function RulesModal({ onClose }) {
  // Dok je prozor otvoren, osluškuje taster Escape.
  // ZAŠTO funkcija za čišćenje: kada se prozor zatvori, osluškivanje mora da
  // prestane, inače bi Escape i dalje pozivao onClose.
  useEffect(
    function () {
      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          onClose();
        }
      }
      window.addEventListener('keydown', handleKeyDown);
      return function () {
        window.removeEventListener('keydown', handleKeyDown);
      };
    },
    [onClose],
  );

  // Klik na tamnu pozadinu zatvara prozor, a klik unutar prozora ne zatvara.
  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="rules-title">
        <h2 id="rules-title" className="modal-title">
          Pravila igre
        </h2>
        <ul className="rules-list">
          <li>Tabla ima 7 kolona i 6 redova. Ti imaš crvene žetone, a AI žute.</li>
          <li>Igrači naizmenično biraju kolonu. Žeton pada na najniže slobodno polje u njoj.</li>
          <li>Pobeđuje ko prvi spoji četiri svoja žetona u nizu: vodoravno, uspravno ili dijagonalno.</li>
          <li>Ako se tabla popuni, a niko nije spojio četiri, partija je nerešena.</li>
        </ul>

        <h3 className="panel-subtitle">Kako AI razmišlja</h3>
        <ul className="rules-list">
          <li>
            AI pretražuje moguće nastavke partije algoritmom <strong>minimaks sa alfa-beta odsecanjem</strong>: svaki
            igrač bira potez koji je za njega najbolji.
          </li>
          <li>
            Pretraga ide <strong>iterativno</strong>: prvo jedan potez unapred, pa dva, pa tri… dok ne istekne vreme
            za potez.
          </li>
          <li>
            Svi nivoi koriste isti algoritam. Razlikuju se samo po vremenu i najvećoj dubini: Lako 100 ms i dubina do
            2, Srednje 300 ms i dubina do 5, Teško 500 ms bez ograničenja dubine.
          </li>
        </ul>

        <button type="button" className="button button-wide" onClick={onClose}>
          Zatvori
        </button>
      </div>
    </div>
  );
}
