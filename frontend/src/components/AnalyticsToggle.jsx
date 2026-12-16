// Prekidač "Analitika": prikazuje ili sakriva sve što pokazuje kako AI razmišlja
// (ocene iznad kolona i panele sa statistikom i poređenjem algoritama).
// ZAŠTO <button role="switch">: obično dugme već radi mišem, dodirom i tastaturom
// (Space i Enter), a role="switch" i aria-checked kažu čitaču ekrana da je to
// prekidač i da li je uključen.
// ZAŠTO je natpis uvek isti: prekidač ne sme da promeni širinu, jer bi se tada
// pomerilo i zaglavlje. Da li je uključen, pokazuju samo staza i kružić.
export default function AnalyticsToggle({ showAnalytics, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={showAnalytics}
      className={showAnalytics ? 'button button-light switch switch-on' : 'button button-light switch'}
      onClick={onToggle}
      title={showAnalytics ? 'Sakrij kako AI razmišlja' : 'Prikaži kako AI razmišlja'}
    >
      <span className="switch-track" aria-hidden="true">
        <span className="switch-knob" />
      </span>
      Analitika
    </button>
  );
}
