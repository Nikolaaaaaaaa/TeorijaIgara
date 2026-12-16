// Komunikacija sa serverom (backendom).
// ZAŠTO async/await ovde: odgovor servera stiže tek posle nekog vremena, a stranica
// ne sme da se "zamrzne" dok čeka. async/await je najčitljiviji način da se to
// zapiše. Sama logika igre (gameLogic.js) ne koristi async/await.

// Adresa servera. Na Vercelu se zadaje promenljivom okruženja VITE_API_URL.
// Lokalno, ako nije zadata, koristi se adresa na kojoj radi "dotnet run".
const API_URL = removeTrailingSlash(import.meta.env.VITE_API_URL || 'http://localhost:5000');

// Koliko najduže čekamo jedan odgovor. Server na Renderu se budi i do minut.
const REQUEST_TIMEOUT_MS = 30000;
// Pauza između dva pokušaja kada server ne odgovara.
const RETRY_DELAY_MS = 2000;
// Posle ovoliko neuspelih pokušaja odustajemo i nudimo dugme "Pokušaj ponovo".
const MAX_ATTEMPTS = 10;
// Ako odgovor kasni duže od ovoga, server se verovatno budi, pa to javljamo igraču.
const WAKE_MESSAGE_DELAY_MS = 3000;

// Proverava da li server radi (ruta GET /api/health).
// Poziva se čim se otvori početni meni, da bi se server na vreme probudio.
export function checkHealth(onWaiting) {
  return requestWithRetry('GET', '/api/health', null, onWaiting);
}

// Traži od servera potez AI-ja za datu tablu i nivo (ruta POST /api/move).
export function requestAiMove(board, difficulty, onWaiting) {
  const body = { board: board, difficulty: difficulty };
  return requestWithRetry('POST', '/api/move', body, onWaiting);
}

// Traži poređenje Minimax i alfa-beta na istoj tabli i dubini (ruta POST /api/compare).
export function requestComparison(board, depth, onWaiting) {
  const body = { board: board, depth: depth };
  return requestWithRetry('POST', '/api/compare', body, onWaiting);
}

// Čeka dati broj milisekundi.
// ZAŠTO Promise: tako se čekanje piše kao "await wait(1000)", bez zamrzavanja stranice.
export function wait(milliseconds) {
  return new Promise(function (resolve) {
    setTimeout(resolve, milliseconds);
  });
}

// Šalje zahtev i ponavlja ga dok server ne odgovori.
// Vraća { ok: true, data } ili { ok: false, error }, nikada ne baca izuzetak.
// onWaiting(true) se poziva kada server kasni, a onWaiting(false) na kraju,
// da bi ekran prikazao ili sakrio poruku "Server se budi".
async function requestWithRetry(method, path, body, onWaiting) {
  // setTimeout posle 3 sekunde poziva onWaiting(true). Ako odgovor stigne ranije,
  // clearTimeout to otkazuje, pa se poruka ne pojavi.
  const timer = setTimeout(onWaiting, WAKE_MESSAGE_DELAY_MS, true);
  const result = await tryUntilAnswered(method, path, body, onWaiting);
  clearTimeout(timer);
  onWaiting(false);
  return result;
}

// Pokušava najviše MAX_ATTEMPTS puta.
// ZAŠTO se ponavlja samo kada server ne odgovori ili javi status 500 i više:
// to znači da server još nije spreman. Status 400 znači da je zahtev neispravan,
// pa ponavljanje ne bi ništa promenilo.
async function tryUntilAnswered(method, path, body, onWaiting) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const response = await sendOnce(method, path, body);
    if (response !== null && response.status < 500) {
      return toResult(response);
    }
    onWaiting(true);
    await wait(RETRY_DELAY_MS);
  }
  return { ok: false, error: 'Server ne odgovara. Proveri da li je pokrenut i pokušaj ponovo.' };
}

// Šalje jedan zahtev. Vraća { status, data }, ili null ako server nije odgovorio.
// ZAŠTO try/catch: fetch javlja prekid mreže i istek vremena izuzetkom, pa je
// ovo jedino mesto gde ga moramo uhvatiti. Dalje se greška prenosi kao null.
async function sendOnce(method, path, body) {
  const options = {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  };
  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(API_URL + path, options);
    const data = await readJson(response);
    return { status: response.status, data: data };
  } catch {
    return null;
  }
}

// Čita JSON iz odgovora. Vraća null ako odgovor nema JSON (na primer, prazan je).
async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// Pretvara odgovor servera u { ok, data } ili { ok, error }.
// Server za neispravan zahtev šalje poruku na srpskom u polju "error".
function toResult(response) {
  if (response.status === 200) {
    return { ok: true, data: response.data };
  }
  if (response.data !== null && response.data.error) {
    return { ok: false, error: response.data.error };
  }
  return { ok: false, error: 'Server je odbio zahtev (status ' + response.status + ').' };
}

// Uklanja "/" sa kraja adrese, da ne bi nastalo "//api/move".
function removeTrailingSlash(url) {
  if (url.endsWith('/')) {
    return url.slice(0, -1);
  }
  return url;
}
