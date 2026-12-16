using System.Diagnostics;

namespace ConnectFour;

// Klasa Engine bira potez za AI. Sadrži algoritme koji pretražuju stablo igre.
// Stablo igre: koren je trenutna tabla, a svaka grana je jedan mogući potez.
// Ulazna tačka je FindBestMove. Ona poziva SearchRoot, a SearchRoot poziva AlphaBeta.
// ZAŠTO klasa nije statička (za razliku od Heuristic): pamti broj pregledanih
// čvorova i vreme pretrage. Svaka pretraga pravi svoj objekat Engine, pa se
// podaci dve istovremene pretrage na serveru ne mešaju.
public class Engine
{
    // "Beskonačno": broj veći od svake moguće ocene.
    // ZAŠTO je potreban: na početku još nemamo nijednu ocenu, pa krećemo od
    // najgore moguće vrednosti, koju će prvi pregledani potez sigurno popraviti.
    public const int Infinity = int.MaxValue;

    // Redosled kojim se isprobavaju kolone: od sredine ka ivicama.
    // ZAŠTO: alfa-beta odseca više grana ako PRVO naiđe na dobar potez, jer tada
    // odmah dobije strogu granicu (alfa ili beta) za sve ostale poteze.
    // Potezi u sredini su najčešće najbolji (vidi Heuristic.ScoreCenter).
    // Redosled ne menja ocenu pozicije, nego samo brzinu pretrage.
    private static readonly int[] ColumnOrder = { 3, 2, 4, 1, 5, 0, 6 };

    // Broj pregledanih čvorova, to jest pozicija koje je pretraga posetila.
    // ZAŠTO ga brojimo: vreme zavisi od računara, a broj čvorova ne zavisi.
    // Zato je to najpoštenija mera za poređenje dva algoritma.
    public int NodeCount = 0;

    // Podaci za vremensko ograničenje.
    // ZAŠTO Stopwatch: meri proteklo vreme precizno, na delove milisekunde, i
    // ne zavisi od promene sata na računaru, za razliku od DateTime.Now.
    // ZAŠTO početna vrednost int.MaxValue: kada se AlphaBeta pozove direktno,
    // bez FindBestMove (na primer pri poređenju sa Minimax), vreme nije ograničeno.
    private Stopwatch stopwatch = new Stopwatch();
    private int timeLimitMs = int.MaxValue;
    private bool timeIsUp = false;

    // ITERATIVNO PRODUBLJIVANJE SA VREMENSKIM OGRANIČENJEM – ulazna tačka engine-a.
    // Pokreće pretragu redom za dubinu 1, 2, 3... dok ne stigne do maxDepth ili
    // dok ne istekne vreme, i vraća potez sa poslednje ZAVRŠENE dubine.
    //
    // ZAŠTO iterativno, a ne odmah najveća dubina: unapred ne znamo dokle
    // stižemo za zadato vreme. Ovako uvek imamo spreman potez sa poslednje
    // završene dubine. Ponavljanje plićih dubina je jeftino, jer svaka sledeća
    // dubina traje duže od svih prethodnih zajedno. Uz to, najbolji potez sa
    // pliće dubine se na sledećoj gleda prvi, što pojačava odsecanje (vidi OrderMoves).
    //
    // ZAŠTO se nezavršena dubina ODBACUJE: kada vreme istekne, prekinuti pozivi
    // vraćaju 0 umesto prave ocene, a neke kolone uopšte nisu pregledane. Takav
    // rezultat bi poredio prave ocene sa izmišljenim, pa bi AI mogao da izabere
    // loš potez. Rezultat poslednje završene dubine je potpun i tačan.
    public SearchResult FindBestMove(Board board, int timeLimitMs, int maxDepth)
    {
        SearchResult result = new SearchResult();
        if (board.GetValidMoves().Length == 0)
        {
            return result;
        }

        // Radimo na kopiji, da pretraga ni slučajno ne promeni tablu koju smo dobili.
        Board searchBoard = board.Copy();
        int emptyCells = CountEmptyCells(searchBoard);
        int[] nodesPerDepth = new int[maxDepth];

        this.timeLimitMs = timeLimitMs;
        timeIsUp = false;
        NodeCount = 0;
        stopwatch = Stopwatch.StartNew();

        // Rezervni potez, ako ni dubina 1 ne stigne da se završi:
        // prva slobodna kolona, gledano od sredine ka ivicama.
        result.BestColumn = OrderMoves(searchBoard, ColumnOrder[0])[0];

        for (int depth = 1; depth <= maxDepth; depth++)
        {
            int nodesBefore = NodeCount;
            int[] scores = new int[Board.Columns];
            int bestColumn = SearchRoot(searchBoard, depth, result.BestColumn, scores);

            if (timeIsUp)
            {
                // Dubina nije završena: odbacujemo je i zadržavamo prethodni rezultat.
                break;
            }

            result.BestColumn = bestColumn;
            result.CompletedDepth = depth;
            result.ColumnScores = scores;
            nodesPerDepth[depth - 1] = NodeCount - nodesBefore;

            if (scores[bestColumn] >= Heuristic.WinScore)
            {
                // Sigurna pobeda: dublja pretraga ne može ništa da popravi. Pošto je
                // pobeda nađena na najmanjoj dubini na kojoj postoji, ujedno je i najbrža.
                break;
            }

            if (depth >= emptyCells)
            {
                // Pretraga je već videla do kraja partije, pa dublje nema šta da se vidi.
                break;
            }
        }

        stopwatch.Stop();
        result.TotalNodes = NodeCount;
        result.NodesPerDepth = TrimArray(nodesPerDepth, result.CompletedDepth);
        result.ThinkingTimeMs = stopwatch.ElapsedMilliseconds;
        return result;
    }

    // PRETRAGA U KORENU stabla: AI isprobava svaku slobodnu kolonu, ocenjuje je
    // pomoću AlphaBeta i bira kolonu sa najvećom ocenom.
    // Ocene kolona upisuje u niz scores, za panel "Kako AI razmišlja".
    //
    // ZAŠTO se alfa prenosi iz kolone u kolonu (odsecanje u korenu): kada najbolja
    // kolona do sada vredi, na primer, 12, za ostale je dovoljno dokazati da ne
    // vrede više od 12. Čim se to dokaže, kolona se dalje ne pregleda. Zato je
    // tačna samo ocena najbolje kolone, a za ostale dobijamo gornju granicu.
    // ZAŠTO strogo "veće" (>): kod jednakih ocena ostaje kolona pregledana prva,
    // to jest najbolja sa prethodne dubine ili ona bliža sredini.
    private int SearchRoot(Board board, int depth, int firstColumn, int[] scores)
    {
        int[] moves = OrderMoves(board, firstColumn);
        int bestColumn = moves[0];
        int bestScore = -Infinity;

        for (int i = 0; i < moves.Length; i++)
        {
            int column = moves[i];
            board.DropPiece(column, Board.Ai);
            int score = AlphaBeta(board, depth - 1, bestScore, Infinity, false);
            board.UndoMove(column);

            scores[column] = score;
            if (score > bestScore)
            {
                bestScore = score;
                bestColumn = column;
            }
        }

        return bestColumn;
    }

    // Bira potez ALFA-BETA pretragom na tačno zadatoj dubini, bez vremenskog
    // ograničenja. Koristi se samo za poređenje sa Minimax-om (ruta /api/compare).
    // ZAŠTO bez iterativnog produbljivanja: poredimo dva algoritma na ISTOJ dubini,
    // pa svaki mora da pretraži tačno jednu dubinu.
    // Pre poziva treba proveriti da partija nije gotova.
    public int ChooseMoveAlphaBeta(Board board, int depth)
    {
        int[] scores = new int[Board.Columns];
        return SearchRoot(board, depth, ColumnOrder[0], scores);
    }

    // Bira potez OBIČNIM MINIMAX-OM na tačno zadatoj dubini.
    // ZAŠTO isti redosled kolona i isto strogo ">" kao u SearchRoot: tada oba
    // algoritma biraju istu kolonu čak i kada više kolona ima jednaku ocenu, pa
    // poređenje pokazuje samo razliku u broju čvorova.
    // Pre poziva treba proveriti da partija nije gotova.
    public int ChooseMoveMinimax(Board board, int depth)
    {
        int[] moves = OrderMoves(board, ColumnOrder[0]);
        int bestColumn = moves[0];
        int bestScore = -Infinity;

        for (int i = 0; i < moves.Length; i++)
        {
            int column = moves[i];
            board.DropPiece(column, Board.Ai);
            int score = Minimax(board, depth - 1, false);
            board.UndoMove(column);

            if (score > bestScore)
            {
                bestScore = score;
                bestColumn = column;
            }
        }

        return bestColumn;
    }

    // MINIMAX SA ALFA-BETA ODSECANJEM – glavni algoritam projekta.
    // Vraća ocenu pozicije ako oba igrača igraju najbolje što mogu.
    //
    // depth            – koliko još poteza unapred gledamo
    // alpha            – najbolja ocena koju je AI već OBEZBEDIO na putu dovde
    // beta             – najbolja ocena koju je igrač već OBEZBEDIO na putu dovde
    // maximizingPlayer – true ako je na potezu AI, false ako je na potezu igrač
    //
    // Ideja minimaksa: AI bira potez sa najvećom ocenom, a igrač potez sa
    // najmanjom, jer je ocena uvek iz ugla AI-ja.
    //
    // ZAŠTO smemo da odsečemo kada je alpha >= beta: jedan od igrača već ranije
    // u stablu ima potez koji mu je bar jednako dobar, pa nikada neće dozvoliti
    // da se dođe do ove pozicije. Ostali potezi iz nje ne mogu da promene
    // konačnu odluku, pa je njihovo pregledanje gubljenje vremena.
    public int AlphaBeta(Board board, int depth, int alpha, int beta, bool maximizingPlayer)
    {
        if (IsTimeUp())
        {
            // Vreme je isteklo: vraćamo 0 bez pretrage. Ta vrednost se nikada ne
            // koristi, jer FindBestMove odbacuje celu nezavršenu dubinu.
            return 0;
        }

        NodeCount++;

        if (IsSearchEnd(board, depth))
        {
            return ScorePosition(board, depth);
        }

        if (maximizingPlayer)
        {
            // Na potezu je AI: tražimo NAJVEĆU ocenu.
            int bestScore = -Infinity;
            for (int i = 0; i < ColumnOrder.Length; i++)
            {
                int column = ColumnOrder[i];
                if (board.IsValidMove(column))
                {
                    board.DropPiece(column, Board.Ai);
                    int score = AlphaBeta(board, depth - 1, alpha, beta, false);
                    board.UndoMove(column);

                    bestScore = Math.Max(bestScore, score);
                    alpha = Math.Max(alpha, bestScore);

                    if (alpha >= beta)
                    {
                        // Beta odsecanje: igrač ima bolji izbor ranije u stablu.
                        break;
                    }
                }
            }

            return bestScore;
        }
        else
        {
            // Na potezu je igrač: tražimo NAJMANJU ocenu.
            int bestScore = Infinity;
            for (int i = 0; i < ColumnOrder.Length; i++)
            {
                int column = ColumnOrder[i];
                if (board.IsValidMove(column))
                {
                    board.DropPiece(column, Board.Player);
                    int score = AlphaBeta(board, depth - 1, alpha, beta, true);
                    board.UndoMove(column);

                    bestScore = Math.Min(bestScore, score);
                    beta = Math.Min(beta, bestScore);

                    if (alpha >= beta)
                    {
                        // Alfa odsecanje: AI ima bolji izbor ranije u stablu.
                        break;
                    }
                }
            }

            return bestScore;
        }
    }

    // OBIČAN MINIMAX, bez odsecanja. Koristi se SAMO za poređenje sa alfa-beta.
    // ZAŠTO je napisan isto kao AlphaBeta, bez parametara alpha i beta i bez
    // "break": to je jedina razlika između dva algoritma. Redosled poteza,
    // pravila i heuristika su isti, pa je svaka razlika u broju čvorova
    // nastala isključivo zbog odsecanja.
    // Minimax nema proveru vremena, jer se poredi samo na unapred zadatoj dubini.
    public int Minimax(Board board, int depth, bool maximizingPlayer)
    {
        NodeCount++;

        if (IsSearchEnd(board, depth))
        {
            return ScorePosition(board, depth);
        }

        if (maximizingPlayer)
        {
            // Na potezu je AI: tražimo NAJVEĆU ocenu.
            int bestScore = -Infinity;
            for (int i = 0; i < ColumnOrder.Length; i++)
            {
                int column = ColumnOrder[i];
                if (board.IsValidMove(column))
                {
                    board.DropPiece(column, Board.Ai);
                    int score = Minimax(board, depth - 1, false);
                    board.UndoMove(column);

                    bestScore = Math.Max(bestScore, score);
                }
            }

            return bestScore;
        }
        else
        {
            // Na potezu je igrač: tražimo NAJMANJU ocenu.
            int bestScore = Infinity;
            for (int i = 0; i < ColumnOrder.Length; i++)
            {
                int column = ColumnOrder[i];
                if (board.IsValidMove(column))
                {
                    board.DropPiece(column, Board.Player);
                    int score = Minimax(board, depth - 1, true);
                    board.UndoMove(column);

                    bestScore = Math.Min(bestScore, score);
                }
            }

            return bestScore;
        }
    }

    // Proverava da li pretraga treba da stane u ovoj poziciji.
    // Staje u dva slučaja: stigli smo do najveće dubine ili je partija gotova.
    // ZAŠTO posebna funkcija: koriste je i AlphaBeta i Minimax, pa oba
    // algoritma sigurno staju na potpuno istim mestima.
    private bool IsSearchEnd(Board board, int depth)
    {
        return depth == 0
            || board.CheckWin(Board.Ai)
            || board.CheckWin(Board.Player)
            || board.IsFull();
    }

    // Daje ocenu poziciji u kojoj je pretraga stala.
    // ZAŠTO ovim redom: pobeda i poraz su sigurni ishodi, pa se proveravaju prvi.
    // Nerešeno vredi 0, jer nije dobro ni za koga. Tek ako partija nije gotova,
    // koristimo heuristiku, pošto je ona samo procena.
    private int ScorePosition(Board board, int depth)
    {
        if (board.CheckWin(Board.Ai))
        {
            return Heuristic.ScoreAiWin(depth);
        }

        if (board.CheckWin(Board.Player))
        {
            return Heuristic.ScorePlayerWin(depth);
        }

        if (board.IsFull())
        {
            return 0;
        }

        return Heuristic.Evaluate(board);
    }

    // Vraća slobodne kolone redom kojim ih pretraga isprobava u korenu: prvo
    // firstColumn (najbolji potez sa prethodne dubine), pa ostale od sredine ka ivicama.
    // ZAŠTO najbolji potez sa prethodne dubine ide prvi: on je najverovatnije
    // najbolji i na sledećoj dubini, jer jedan potez dublje retko sve promeni.
    // Ako ga pregledamo prvog, odmah dobijamo visoku alfu, pa se ostale kolone
    // brzo odbacuju. Da ga pregledamo poslednjeg, odsecanja bi bilo mnogo manje.
    private int[] OrderMoves(Board board, int firstColumn)
    {
        int[] moves = new int[board.GetValidMoves().Length];
        int count = 0;

        if (board.IsValidMove(firstColumn))
        {
            moves[count] = firstColumn;
            count++;
        }

        for (int i = 0; i < ColumnOrder.Length; i++)
        {
            int column = ColumnOrder[i];
            if (column != firstColumn && board.IsValidMove(column))
            {
                moves[count] = column;
                count++;
            }
        }

        return moves;
    }

    // Proverava da li je isteklo vreme za potez. Kada jednom istekne, ostaje isteklo.
    // ZAŠTO obična bool promenljiva, a ne izuzetak: posle isteka vremena svaki
    // poziv AlphaBeta odmah vraća 0, pa se pretraga sama vrati do korena kroz
    // obične return naredbe. Svaki DropPiece pritom dobije svoj UndoMove,
    // pa tabla ostaje ispravna.
    // ZAŠTO proveravamo u svakom čvoru: čitanje štoperice je mnogo brže od
    // ocenjivanja pozicije, pa provera skoro ništa ne košta, a prekid je tačan.
    private bool IsTimeUp()
    {
        if (stopwatch.ElapsedMilliseconds >= timeLimitMs)
        {
            timeIsUp = true;
        }

        return timeIsUp;
    }

    // Broji prazna polja, to jest koliko je poteza još ostalo do kraja partije.
    // ZAŠTO: dubina veća od broja praznih polja ne donosi ništa novo, jer
    // pretraga već vidi sve do kraja partije.
    private int CountEmptyCells(Board board)
    {
        int count = 0;
        for (int row = 0; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                if (board.Cells[row, column] == Board.Empty)
                {
                    count++;
                }
            }
        }

        return count;
    }

    // Vraća novi niz sa prvih "count" elemenata datog niza.
    // ZAŠTO: niz za čvorove po dubini pravimo unapred, za najveću moguću dubinu,
    // a u rezultat stavljamo samo završene dubine.
    private int[] TrimArray(int[] source, int count)
    {
        int[] result = new int[count];
        for (int i = 0; i < count; i++)
        {
            result[i] = source[i];
        }

        return result;
    }
}
