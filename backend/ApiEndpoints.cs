using System.Diagnostics;

namespace ConnectFour;

// Klasa ApiEndpoints sadrži funkcije koje odgovaraju na zahteve sa frontenda.
// Svaka funkcija je jedna API ruta (veza sa rutama je u Program.cs).
// ZAŠTO obične imenovane funkcije, a ne lambde u Program.cs: svaka ruta tako
// ima svoje ime i svoj komentar, pa se lakše čita i objašnjava.
// ZAŠTO server ne pamti stanje: frontend pri svakom zahtevu šalje celu tablu.
// Tako server ne mora da pamti partije, a restart servera ne prekida igru.
public static class ApiEndpoints
{
    // GET /api/health – proverava da li server radi.
    // ZAŠTO postoji: besplatni server na Renderu "zaspi" kada ga niko ne koristi.
    // Frontend ovom rutom proverava da li se server probudio.
    public static IResult Health()
    {
        HealthResponse response = new HealthResponse();
        response.Status = "ok";
        return Results.Ok(response);
    }

    // POST /api/move – AI bira potez za datu tablu i nivo težine.
    // Vraća izabranu kolonu i statistiku pretrage (klasa SearchResult).
    public static IResult Move(MoveRequest request)
    {
        string error = ApiValidation.CheckMoveRequest(request);
        if (error != null)
        {
            return BadRequest(error);
        }

        Board board = ApiValidation.ToBoard(request.Board);
        int timeLimitMs = Difficulty.GetTimeLimitMs(request.Difficulty);
        int maxDepth = Difficulty.GetMaxDepth(request.Difficulty);

        Engine engine = new Engine();
        SearchResult result = engine.FindBestMove(board, timeLimitMs, maxDepth);
        return Results.Ok(result);
    }

    // POST /api/compare – pokreće Minimax i alfa-beta na ISTOJ tabli i ISTOJ dubini.
    // ZAŠTO: tako se vidi da alfa-beta bira isti potez, a pregleda mnogo manje čvorova.
    public static IResult Compare(CompareRequest request)
    {
        string error = ApiValidation.CheckCompareRequest(request);
        if (error != null)
        {
            return BadRequest(error);
        }

        Board board = ApiValidation.ToBoard(request.Board);

        CompareResponse response = new CompareResponse();
        response.Depth = request.Depth;
        response.Minimax = RunMinimax(board, request.Depth);
        response.AlphaBeta = RunAlphaBeta(board, request.Depth);
        return Results.Ok(response);
    }

    // Pokreće Minimax i meri broj čvorova i vreme.
    // ZAŠTO nov objekat Engine: svaki algoritam broji čvorove od nule.
    private static AlgorithmResult RunMinimax(Board board, int depth)
    {
        Engine engine = new Engine();
        Stopwatch stopwatch = Stopwatch.StartNew();
        int column = engine.ChooseMoveMinimax(board, depth);
        stopwatch.Stop();

        return MakeAlgorithmResult(column, engine.NodeCount, stopwatch);
    }

    // Pokreće alfa-beta i meri broj čvorova i vreme, isto kao RunMinimax.
    private static AlgorithmResult RunAlphaBeta(Board board, int depth)
    {
        Engine engine = new Engine();
        Stopwatch stopwatch = Stopwatch.StartNew();
        int column = engine.ChooseMoveAlphaBeta(board, depth);
        stopwatch.Stop();

        return MakeAlgorithmResult(column, engine.NodeCount, stopwatch);
    }

    // Pakuje rezultat jednog algoritma.
    // ZAŠTO zaokruživanje na dve decimale: veća preciznost nema smisla, jer
    // vreme ionako malo varira od pokretanja do pokretanja.
    private static AlgorithmResult MakeAlgorithmResult(int column, int nodes, Stopwatch stopwatch)
    {
        AlgorithmResult result = new AlgorithmResult();
        result.Column = column;
        result.Nodes = nodes;
        result.TimeMs = Math.Round(stopwatch.Elapsed.TotalMilliseconds, 2);
        return result;
    }

    // Pravi odgovor sa statusom 400 (neispravan zahtev) i porukom o grešci.
    private static IResult BadRequest(string message)
    {
        ErrorResponse response = new ErrorResponse();
        response.Error = message;
        return Results.BadRequest(response);
    }
}
