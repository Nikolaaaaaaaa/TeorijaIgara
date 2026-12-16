namespace ConnectFour;

// Klasa Heuristic ocenjuje koliko je neka pozicija dobra za AI.
// ZAŠTO je potrebna: igra ima previše mogućih nastavaka da bismo svaki
// pregledali do kraja. Kada pretraga stigne do najveće dubine, a partija još
// nije gotova, heuristika daje PROCENU ko bolje stoji.
// Ocena je uvek iz ugla AI-ja: pozitivna je dobra za AI, negativna za igrača.
// ZAŠTO je klasa statička: nema svoje podatke, samo računa ocenu za datu tablu,
// pa nema potrebe da se pravi objekat.
public static class Heuristic
{
    // Vrednost pobede. ZAŠTO baš ovoliki broj: zbir svih ostalih bodova nikada
    // ne prelazi nekoliko stotina, pa nijedna "lepa" pozicija ne može da
    // izgleda bolje od stvarne pobede.
    public const int WinScore = 1000000;

    // Bodovi za jedan prozor od 4 polja.
    private const int ThreeAiScore = 5;
    private const int TwoAiScore = 2;
    private const int ThreePlayerScore = -4;

    // Bodovi za svaki AI žeton u srednjoj koloni.
    private const int CenterScore = 3;
    private const int CenterColumn = 3;

    // Vraća ocenu za poziciju u kojoj je AI POBEDIO.
    // Parametar depth je PREOSTALA dubina pretrage u trenutku pobede.
    // ZAŠTO dodajemo dubinu: ako je pobeda nađena ranije, preostala dubina je
    // veća, pa je i ocena veća. Zato AI bira najbržu pobedu, a ne bilo koju.
    public static int ScoreAiWin(int depth)
    {
        return WinScore + depth;
    }

    // Vraća ocenu za poziciju u kojoj je IGRAČ pobedio, to jest AI izgubio.
    // ZAŠTO je ovo samo negativna verzija prethodne funkcije: brz poraz ima
    // veću preostalu dubinu, pa dobija još manju ocenu. Zato AI bira što
    // kasniji poraz i tera igrača da pobedu zaista i pronađe.
    public static int ScorePlayerWin(int depth)
    {
        return -(WinScore + depth);
    }

    // Glavna funkcija: ocenjuje poziciju u kojoj partija još nije gotova.
    // Ocena je zbir bodova svih prozora i bonusa za srednju kolonu.
    // ZAŠTO sabiranje: svaki prozor je jedna moguća pobeda, pa je bolja
    // pozicija ona koja ima više dobrih prilika odjednom.
    // Pobeda se ovde ne proverava, jer je pretraga proverava pre ovog poziva.
    public static int Evaluate(Board board)
    {
        return ScoreCenter(board)
            + ScoreHorizontal(board)
            + ScoreVertical(board)
            + ScoreDiagonalDown(board)
            + ScoreDiagonalUp(board);
    }

    // Daje bonus za svaki AI žeton u srednjoj koloni.
    // ZAŠTO je srednja kolona najjača: od ukupno 69 prozora na tabli, kroz nju
    // prolazi 51, a kroz ivičnu kolonu samo 15. Svaka horizontalna i svaka
    // dijagonalna četvorka MORA da ima jedno polje u srednjoj koloni.
    // Zato žeton u sredini učestvuje u najviše mogućih pobeda.
    private static int ScoreCenter(Board board)
    {
        int score = 0;
        for (int row = 0; row < Board.Rows; row++)
        {
            if (board.Cells[row, CenterColumn] == Board.Ai)
            {
                score += CenterScore;
            }
        }

        return score;
    }

    // Sabira bodove svih horizontalnih prozora: —
    // ZAŠTO su petlje iste kao u Board.CheckHorizontal: prozor je isti niz od
    // 4 polja, samo što ga ovde bodujemo, a tamo proveravamo da li je pobeda.
    // Isto važi i za preostala tri pravca.
    private static int ScoreHorizontal(Board board)
    {
        int score = 0;
        for (int row = 0; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns - 3; column++)
            {
                score += ScoreWindow(
                    board.Cells[row, column],
                    board.Cells[row, column + 1],
                    board.Cells[row, column + 2],
                    board.Cells[row, column + 3]);
            }
        }

        return score;
    }

    // Sabira bodove svih vertikalnih prozora: |
    // ZAŠTO granica "Rows - 3": prozor počinje gore i ide tri reda nadole.
    private static int ScoreVertical(Board board)
    {
        int score = 0;
        for (int row = 0; row < Board.Rows - 3; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                score += ScoreWindow(
                    board.Cells[row, column],
                    board.Cells[row + 1, column],
                    board.Cells[row + 2, column],
                    board.Cells[row + 3, column]);
            }
        }

        return score;
    }

    // Sabira bodove svih prozora na dijagonali koja se spušta nadesno: \
    // ZAŠTO su ograničena oba indeksa: prozor ide i nadole i nadesno.
    private static int ScoreDiagonalDown(Board board)
    {
        int score = 0;
        for (int row = 0; row < Board.Rows - 3; row++)
        {
            for (int column = 0; column < Board.Columns - 3; column++)
            {
                score += ScoreWindow(
                    board.Cells[row, column],
                    board.Cells[row + 1, column + 1],
                    board.Cells[row + 2, column + 2],
                    board.Cells[row + 3, column + 3]);
            }
        }

        return score;
    }

    // Sabira bodove svih prozora na dijagonali koja se penje nadesno: /
    // ZAŠTO red počinje od 3: prozor ide nagore, pa iznad početnog polja
    // moraju da postoje još tri reda.
    private static int ScoreDiagonalUp(Board board)
    {
        int score = 0;
        for (int row = 3; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns - 3; column++)
            {
                score += ScoreWindow(
                    board.Cells[row, column],
                    board.Cells[row - 1, column + 1],
                    board.Cells[row - 2, column + 2],
                    board.Cells[row - 3, column + 3]);
            }
        }

        return score;
    }

    // Boduje jedan prozor, to jest četiri susedna polja u nizu.
    // ZAŠTO tražimo i prazna polja: tri naša žetona vrede samo ako je četvrto
    // polje slobodno. Ako ga drži protivnik, tu više ne može da bude četvorke.
    // ZAŠTO svi ostali slučajevi vrede 0: u mešovitom prozoru niko ne može da
    // pobedi, a prozor sa jednim žetonom još ne govori ništa važno.
    private static int ScoreWindow(int first, int second, int third, int fourth)
    {
        int aiCount = CountInWindow(first, second, third, fourth, Board.Ai);
        int playerCount = CountInWindow(first, second, third, fourth, Board.Player);
        int emptyCount = CountInWindow(first, second, third, fourth, Board.Empty);

        if (aiCount == 3 && emptyCount == 1)
        {
            return ThreeAiScore;
        }

        if (aiCount == 2 && emptyCount == 2)
        {
            return TwoAiScore;
        }

        if (playerCount == 3 && emptyCount == 1)
        {
            return ThreePlayerScore;
        }

        return 0;
    }

    // Broji koliko od četiri polja ima traženu vrednost (Ai, Player ili Empty).
    // ZAŠTO posebna funkcija: isto brojanje nam treba tri puta za svaki prozor,
    // pa ga pišemo jednom.
    private static int CountInWindow(int first, int second, int third, int fourth, int value)
    {
        int count = 0;

        if (first == value)
        {
            count++;
        }

        if (second == value)
        {
            count++;
        }

        if (third == value)
        {
            count++;
        }

        if (fourth == value)
        {
            count++;
        }

        return count;
    }
}
