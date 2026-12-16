# Četiri u nizu (Connect Four) – igra protiv računara

Projekat za predmet **Uvod u teoriju igara**. Čovek igra Connect Four protiv računara.
Računar bira potez algoritmom **minimaks sa alfa-beta odsecanjem**, uz **iterativno
produbljivanje** i **vremensko ograničenje** po potezu.

- **Backend (engine i API):** C#, .NET 8, ASP.NET Core Minimal API
- **Frontend (GUI):** React + Vite, običan JavaScript i CSS
- **Objavljivanje:** backend na Renderu (Docker), frontend na Vercelu

| Deo | Adresa |
|---|---|
| Igra (frontend na Vercelu) | https://connect-four-elfak.vercel.app |
| Server (backend na Renderu) | https://connect-four-api.onrender.com (provera: [/api/health](https://connect-four-api.onrender.com/api/health)) |
| Kod | https://github.com/Nikolaaaaaaaa/TeorijaIgara |

---

## Sadržaj

1. [Kako AI razmišlja](#kako-ai-razmišlja)
2. [Struktura projekta](#struktura-projekta)
3. [Pokretanje lokalno](#pokretanje-lokalno)
4. [API](#api)
5. [Objavljivanje na Render i Vercel](#objavljivanje-na-render-i-vercel)
6. [Saveti za prezentaciju](#saveti-za-prezentaciju)
7. [Šta se gde menja](#šta-se-gde-menja)
8. [Rešavanje problema](#rešavanje-problema)

---

## Kako AI razmišlja

| Deo | Šta radi | Fajl |
|---|---|---|
| Tabla | 6 × 7 polja (`int[,]`): 0 prazno, 1 igrač, 2 AI. Ubacivanje i poništavanje poteza, provera pobede u 4 pravca. | [Board.cs](backend/Board.cs) |
| Heuristika | Ocenjuje svih 69 „prozora“ od 4 polja: 3 AI + 1 prazno = +5, 2 AI + 2 prazna = +2, 3 igrača + 1 prazno = −4, plus +3 za svaki AI žeton u srednjoj koloni. Pobeda vredi 1.000.000 + preostala dubina. | [Heuristic.cs](backend/Heuristic.cs) |
| Minimax | Pregleda sva grananja do zadate dubine. Služi samo za poređenje. | [Engine.cs](backend/Engine.cs) |
| Alfa-beta | Isti rezultat kao minimax, ali preskače grane koje ne mogu da promene odluku. | [Engine.cs](backend/Engine.cs) |
| Iterativno produbljivanje | Pretraga ide redom na dubinu 1, 2, 3… dok ne istekne vreme. Nezavršena dubina se odbacuje i igra se potez sa poslednje završene. | [Engine.cs](backend/Engine.cs) |
| Redosled poteza | Prvo najbolji potez sa prethodne dubine, pa kolone od sredine ka ivicama (3, 2, 4, 1, 5, 0, 6). Dobar potez na početku jača odsecanje. | [Engine.cs](backend/Engine.cs) |
| Nivoi težine | Isti algoritam. Lako: 100 ms i dubina do 2. Srednje: 300 ms i dubina do 5. Teško: 500 ms bez ograničenja dubine. | [Difficulty.cs](backend/Difficulty.cs) |

**Izmereno na običnom laptopu:**

- Na praznoj tabli i dubini 8 minimax pregleda 6.634.027 čvorova (9,4 s), a alfa-beta 11.442 (11 ms). Ušteda je 99,8%.
- Za 500 ms (nivo Teško) alfa-beta stigne do dubine 10. Na besplatnom Renderu, koji ima slabiji procesor, stigne do dubine 8.
- U 98 partija dubina 5 (Srednje) pobedi dubinu 2 (Lako) u 67% slučajeva, a Teško pobedi oba nivoa u 21 od 24 partije.

---

## Struktura projekta

```
├── backend/                  C# server: engine i API
│   ├── Board.cs              tabla i pravila igre
│   ├── Heuristic.cs          ocena pozicije
│   ├── Engine.cs             Minimax, AlphaBeta, iterativno produbljivanje
│   ├── Difficulty.cs         nivoi težine (vreme i najveća dubina)
│   ├── SearchResult.cs       statistika pretrage koja ide frontendu
│   ├── ApiEndpoints.cs       API rute
│   ├── ApiValidation.cs      provera zahteva pre nego što stignu do engine-a
│   ├── ApiModels.cs          oblik JSON zahteva i odgovora
│   ├── Program.cs            pokretanje servera, CORS i port
│   ├── Dockerfile            recept po kome Render pravi server
│   └── ConnectFour.csproj    podešavanja projekta
│
└── frontend/                 React + Vite
    ├── src/
    │   ├── components/       ekrani i delovi ekrana (meni, tabla, paneli…)
    │   ├── gameLogic.js      pravila igre u browseru
    │   ├── api.js            zahtevi ka serveru i ponovni pokušaji
    │   ├── sounds.js         zvukovi (Web Audio API, bez audio fajlova)
    │   └── styles.css        ceo izgled
    ├── .env.example          primer promenljive VITE_API_URL
    └── package.json
```

Server ne pamti partije. Frontend pri svakom potezu šalje celu tablu, a server
vraća potez AI-ja i statistiku pretrage.

Animacije u frontendu menjaju samo `transform` i `opacity`, jer ih telefon crta
glatko. Animirana senka i pozadina su na telefonu seckale, pa ih više nema.

---

## Pokretanje lokalno

Ovo radi i bez interneta, pa je to rezerva za prezentaciju.

### Šta treba instalirati

| Alat | Verzija | Provera u terminalu |
|---|---|---|
| .NET SDK | 8 | `dotnet --list-sdks` |
| Node.js | 20.19 ili noviji (u grani 20), odnosno 22.12 ili noviji | `node --version` |

Na Windowsu se mogu instalirati ovako:

```powershell
winget install Microsoft.DotNet.SDK.8
winget install OpenJS.NodeJS.LTS
```

### 1. Backend (prvi terminal)

```powershell
cd backend
dotnet run
```

Server radi na **http://localhost:5000**. Proveri u browseru:
http://localhost:5000/api/health treba da prikaže `{"status":"ok"}`.

### 2. Frontend (drugi terminal)

```powershell
cd frontend
npm install
npm run dev
```

Igra je na **http://localhost:5173**.

Komanda `npm install` treba samo prvi put. Frontend sam koristi adresu
`http://localhost:5000`. Ako je server na drugoj adresi, kopiraj
`frontend/.env.example` u `frontend/.env.local` i u njemu promeni `VITE_API_URL`.

---

## API

| Ruta | Telo zahteva | Odgovor |
|---|---|---|
| `GET /api/health` | – | `{"status":"ok"}` |
| `POST /api/move` | `{"board": [[0,0,0,0,0,0,0], … 6 redova], "difficulty": "easy" \| "medium" \| "hard"}` | `bestColumn`, `completedDepth`, `totalNodes`, `nodesPerDepth`, `thinkingTimeMs`, `columnScores` |
| `POST /api/compare` | `{"board": [...], "depth": 1–6}` | `depth`, `minimax` i `alphaBeta`, svaki sa `column`, `nodes` i `timeMs` |

**Tabla u zahtevu:**

- **Raspored:** red 0 je vrh table, a vrednosti su 0 (prazno), 1 (igrač) ili 2 (AI). Kolone su numerisane od 0 do 6.
- **Kada server odbija zahtev:** ako tabla nije ispravna (pogrešan oblik, žeton koji „lebdi“, pogrešan broj žetona, završena partija), odgovara statusom 400 i porukom na srpskom u polju `error`.

U `columnScores` je tačna samo ocena izabrane kolone. Za ostale kolone alfa-beta zbog
odsecanja zna samo gornju granicu, pa ih frontend prikazuje sa „≤“.

---

## Objavljivanje na Render i Vercel

Redosled je važan: prvo backend, pa frontend, pa njihovo povezivanje.

Projekat je već objavljen ovim redom (adrese su u tabeli na vrhu ovog fajla).
Uputstvo ispod je za ponovno objavljivanje, na primer sa drugog naloga.

### 1. Kod na GitHub

Ako Git na računaru još nema tvoje ime i email, podesi ih jednom. Email je javno
vidljiv u istoriji projekta, pa je bolje koristiti GitHub adresu oblika
`...@users.noreply.github.com` (GitHub → Settings → Emails):

```powershell
git config --global user.name "Ime Prezime"
git config --global user.email "tvoj-email@users.noreply.github.com"
```

Zatim u folderu projekta (gde je ovaj README):

```powershell
git add .
git commit -m "Connect Four: alfa-beta engine i React frontend"
```

Zatim na https://github.com/new napravi **prazan** repozitorijum (bez README-a) i
pokreni dve komande koje GitHub prikaže, na primer:

```powershell
git remote add origin https://github.com/Nikolaaaaaaaa/TeorijaIgara.git
git push -u origin main
```

### 2. Backend na Renderu

1. Na https://render.com izaberi **New → Web Service** i poveži GitHub repozitorijum.
2. Popuni podešavanja:

   | Polje | Vrednost |
   |---|---|
   | Name | `connect-four-api` (od ovoga zavisi adresa) |
   | Language | **Docker** |
   | Branch | `main` |
   | Region | **Frankfurt (EU Central)**, najbliže Srbiji |
   | Root Directory | `backend` |
   | Instance Type | **Free** |
   | Health Check Path (u delu Advanced) | `/api/health` |

3. Klikni **Deploy Web Service** i sačekaj da se završi prva izgradnja (3–6 minuta).
   Na kraju loga piše „Your service is live“.
4. Render dodeli adresu, kod nas `https://connect-four-api.onrender.com`. Otvori
   https://connect-four-api.onrender.com/api/health i proveri da piše `{"status":"ok"}`.

U logu pri pokretanju se pojavljuje upozorenje `Overriding HTTP_PORTS '8080' ...
Binding to values defined by URLS instead`. To nije greška: server namerno sluša na
portu koji zadaje Render.

Render čita `backend/Dockerfile`. Port na kom server sluša Render javlja kroz
promenljivu `PORT`, koju čita `Program.cs`.

### 3. Frontend na Vercelu

1. Na https://vercel.com izaberi **Add New… → Project** i uvezi isti repozitorijum:
   izaberi ga sa liste u delu **Import Git Repository**. Ne lepi njegovu adresu u
   **Import Third-Party Git Repository**. Tada Vercel na tvom nalogu napravi kopiju
   repozitorijuma i sajt gradi iz kopije, pa tvoj push na GitHub ne stiže do sajta.
2. Popuni podešavanja:

   | Polje | Vrednost |
   |---|---|
   | Root Directory | `frontend` |
   | Framework Preset | **Vite** (prepozna se sam) |
   | Build Command / Output Directory | ostavi podrazumevano (`npm run build` / `dist`) |
   | Environment Variables | `VITE_API_URL` = adresa sa Rendera, kod nas `https://connect-four-api.onrender.com` |

3. Klikni **Deploy**. Vercel dodeli adresu, kod nas `https://connect-four-elfak.vercel.app`.
   Uzmi adresu iz dela **Domains** na kontrolnoj tabli projekta, a ne dugu privremenu
   adresu sa nasumičnim slovima.

Vrednost `VITE_API_URL` se ugrađuje u sajt pri izgradnji. Ako je kasnije promeniš,
na Vercelu treba pokrenuti **Redeploy**.

### 4. Povezivanje: dozvola za frontend (CORS)

Browser dozvoljava sajtu sa Vercela da šalje zahteve serveru na Renderu samo ako
server to izričito dozvoli. Zato:

1. Na Renderu otvori servis → **Environment** → **Add Environment Variable**.
2. Dodaj `FRONTEND_URL` = adresa sa Vercela, kod nas `https://connect-four-elfak.vercel.app`
   (bez `/` na kraju).
3. Sačuvaj sa **Save and deploy** (ne **Save only**), da bi se server ponovo pokrenuo
   i pročitao novu promenljivu.

Dok ovaj korak nije urađen, igra na Vercelu piše „Server se budi…“, pa „Server ne
odgovara“: server radi, ali browser blokira zahteve jer ih server nije dozvolio.

Otvori adresu sa Vercela i odigraj potez. Ako AI odgovori, sve je povezano.

### Ograničenja besplatnog Rendera

Posle oko 15 minuta bez zahteva server „zaspi“. Prvi sledeći zahtev ga budi, a to
traje i do jednog minuta. Igra za to vreme prikazuje „Server se budi, sačekaj par
sekundi“ i sama ponavlja zahtev.

---

## Saveti za prezentaciju

- **Probudi server unapred:** 2–3 minuta pre prezentacije otvori https://connect-four-elfak.vercel.app. Početni meni sam proverava server, a kada pod dugmetom piše „Server je spreman“, igra odmah odgovara.
- **Rezerva bez interneta:** pokreni projekat lokalno (dva terminala iz odeljka [Pokretanje lokalno](#pokretanje-lokalno)) i otvori http://localhost:5173.
- **Dobar tok demonstracije:**
  1. Uključi prekidač **Analitika** u gornjem desnom uglu ekrana igre (na telefonu je ispod dugmeta Meni). Podrazumevano je isključen, pa igra izgleda kao obična igra. Kada se uključi, pojave se ocene iznad kolona i paneli sa statistikom, a tabla ostaje na mestu. Može da se uključi i usred partije: odmah se vidi statistika poslednjeg poteza AI-ja. Posle osvežavanja stranice prekidač je opet isključen.
  2. Igraj nekoliko poteza na nivou **Teško** i pokaži panel „Kako AI razmišlja“: dubinu, broj čvorova i grafikon čvorova po dubini.
  3. Pokaži ocene iznad kolona: tačna je samo zelena, a ostale su gornje granice „≤“.
  4. Klikni **Uporedi Minimax i Alfa-beta** na dubini 6: isti potez, oko 99% manje čvorova.
  5. Promeni nivo na **Lako** i pokaži da AI greši, jer gleda samo 2 poteza unapred.
- **Zvuk:** isključuje se dugmetom sa zvučnikom.

---

## Šta se gde menja

| Šta | Gde |
|---|---|
| Vreme i najveća dubina nivoa | konstante u [backend/Difficulty.cs](backend/Difficulty.cs) |
| Bodovi heuristike | konstante u [backend/Heuristic.cs](backend/Heuristic.cs) |
| Najveća dubina za poređenje | `MaxCompareDepth` u [backend/ApiValidation.cs](backend/ApiValidation.cs) i `MAX_COMPARE_DEPTH` u [frontend/src/components/ComparePanel.jsx](frontend/src/components/ComparePanel.jsx) |
| Opisi nivoa u interfejsu | [frontend/src/difficulties.js](frontend/src/difficulties.js) |
| Prekidač **Analitika** | izgled u [frontend/src/components/AnalyticsToggle.jsx](frontend/src/components/AnalyticsToggle.jsx); stanje i podrazumevana vrednost (`useState(false)`) u [frontend/src/App.jsx](frontend/src/App.jsx); šta se sakriva u [frontend/src/components/GameScreen.jsx](frontend/src/components/GameScreen.jsx); kako se sakriva u [frontend/src/styles.css](frontend/src/styles.css): `.column-scores-hidden` (`visibility: hidden`, pa red sa ocenama zadržava mesto i tabla ne skače) i `.analytics-panels-hidden` (`display: none`) |
| Boje i izgled | promenljive na vrhu [frontend/src/styles.css](frontend/src/styles.css) |

---

## Rešavanje problema

| Problem | Uzrok i rešenje |
|---|---|
| Igra na Vercelu stalno piše „Server ne odgovara“ | `VITE_API_URL` nije postavljen ili je pogrešan. Popravi ga na Vercelu i pokreni **Redeploy**. |
| U konzoli browsera piše „blocked by CORS policy“ | `FRONTEND_URL` na Renderu se ne poklapa tačno sa adresom sajta. Proveri `https://` i da nema `/` na kraju. Privremene (preview) adrese Vercela nisu dozvoljene, samo glavna. |
| Posle pusha na GitHub sajt na Vercelu se ne menja | Vercel projekat je povezan sa drugim repozitorijumom, na primer sa kopijom. Na Vercelu otvori projekat → **Settings → Git**, poveži `TeorijaIgara` i pokreni **Redeploy**. |
| Prvi potez traje dugo | Server na Renderu se budi, što traje do jednog minuta. |
| Windows: `An Application Control policy has blocked this file` | Smart App Control blokira programe napravljene na računaru. Isključi ga u Windows bezbednost → Kontrola aplikacija i pregledača. |
| PowerShell: `npm.ps1 cannot be loaded` | Pokreni jednom `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` ili koristi `npm.cmd` umesto `npm`. |
| `dotnet run` javlja da je port 5000 zauzet | Neki drugi program koristi port. Ugasi ga ili pokreni `dotnet run --urls http://localhost:5050` i postavi `VITE_API_URL=http://localhost:5050` u `frontend/.env.local`. |
