namespace ConnectFour;

// Klase u ovom fajlu opisuju podatke koji putuju između frontenda i servera kao JSON.
// ZAŠTO posebne klase: ASP.NET sam pretvara JSON u ove objekte i nazad, pa ne
// moramo ručno da čitamo tekst zahteva. U JSON-u imena počinju malim slovom
// (board, difficulty), a ASP.NET ih sam povezuje sa svojstvima ispod.

// Zahtev za rutu POST /api/move.
// ZAŠTO je tabla int[][] (niz nizova), a ne int[,]: JSON poznaje samo liste, pa se
// tabla šalje kao 6 lista sa po 7 brojeva. ASP.NET ume da pročita int[][], ali ne
// i int[,], pa tablu posle pretvaramo u Board (vidi ApiValidation.ToBoard).
public class MoveRequest
{
    public int[][] Board { get; set; }
    public string Difficulty { get; set; }
}

// Zahtev za rutu POST /api/compare.
public class CompareRequest
{
    public int[][] Board { get; set; }
    public int Depth { get; set; }
}

// Rezultat jednog algoritma u poređenju: izabrana kolona, broj čvorova i vreme.
// ZAŠTO je vreme double: alfa-beta često završi za manje od jedne milisekunde,
// pa bi ceo broj prikazao 0 ms i poređenje vremena ne bi imalo smisla.
public class AlgorithmResult
{
    public int Column { get; set; }
    public int Nodes { get; set; }
    public double TimeMs { get; set; }
}

// Odgovor rute POST /api/compare: rezultati oba algoritma na istoj dubini.
public class CompareResponse
{
    public int Depth { get; set; }
    public AlgorithmResult Minimax { get; set; }
    public AlgorithmResult AlphaBeta { get; set; }
}

// Odgovor rute GET /api/health.
public class HealthResponse
{
    public string Status { get; set; }
}

// Odgovor kada je zahtev neispravan. Poruka je na srpskom, da je frontend
// može direktno prikazati.
public class ErrorResponse
{
    public string Error { get; set; }
}
