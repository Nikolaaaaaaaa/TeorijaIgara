namespace ConnectFour;

// Klasa ApiValidation proverava zahteve pre nego što stignu do engine-a.
// ZAŠTO je potrebna: server ne pamti partiju, nego svaki put dobija celu tablu
// od frontenda. Engine pretpostavlja da je tabla ispravna (na primer, UndoMove
// briše najviši žeton u koloni), pa neispravna tabla mora biti odbijena ranije.
// ZAŠTO funkcije vraćaju poruku, a ne bacaju izuzetak: poruka se direktno šalje
// frontendu, a tok programa ostaje običan if. Vrednost null znači "sve je u redu".
public static class ApiValidation
{
    // Granice dubine za poređenje Minimax i alfa-beta.
    // ZAŠTO najviše 6: Minimax nema odsecanje, pa na dubini 7 pregleda oko milion
    // čvorova, a na dubini 8 oko 6,6 miliona (preko 9 sekundi na običnom računaru).
    // Besplatni server na Renderu je još sporiji, pa bi zahtev predugo trajao.
    public const int MinCompareDepth = 1;
    public const int MaxCompareDepth = 6;

    // Proverava zahtev za potez AI-ja (ruta /api/move).
    public static string CheckMoveRequest(MoveRequest request)
    {
        if (request == null)
        {
            return "Zahtev je prazan.";
        }

        if (!Difficulty.IsKnown(request.Difficulty))
        {
            return "Nepoznat nivo težine. Dozvoljeno je: easy, medium ili hard.";
        }

        return CheckBoard(request.Board);
    }

    // Proverava zahtev za poređenje algoritama (ruta /api/compare).
    public static string CheckCompareRequest(CompareRequest request)
    {
        if (request == null)
        {
            return "Zahtev je prazan.";
        }

        if (request.Depth < MinCompareDepth || request.Depth > MaxCompareDepth)
        {
            return $"Dubina za poređenje mora biti od {MinCompareDepth} do {MaxCompareDepth}.";
        }

        return CheckBoard(request.Board);
    }

    // Pretvara tablu iz JSON-a (int[][]) u objekat Board.
    // Pre poziva tabla mora proći proveru, da bi sigurno imala 6 x 7 polja.
    public static Board ToBoard(int[][] cells)
    {
        Board board = new Board();
        for (int row = 0; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                board.Cells[row, column] = cells[row][column];
            }
        }

        return board;
    }

    // Proverava tablu redom, od osnovnog oblika do stanja partije, i vraća prvu
    // grešku koju nađe.
    // ZAŠTO baš ovim redom: svaka provera pretpostavlja da su prethodne prošle.
    // Na primer, brojanje žetona ima smisla tek kada znamo da tabla ima 6 x 7 polja.
    private static string CheckBoard(int[][] cells)
    {
        if (!HasCorrectShape(cells))
        {
            return "Tabla mora imati 6 redova sa po 7 polja.";
        }

        if (!HasOnlyKnownValues(cells))
        {
            return "Polje sme biti samo 0 (prazno), 1 (igrač) ili 2 (AI).";
        }

        if (!HasNoFloatingPieces(cells))
        {
            return "Žeton ne može da stoji iznad praznog polja.";
        }

        if (!IsAiTurn(cells))
        {
            return "Po broju žetona, sada nije red na AI.";
        }

        Board board = ToBoard(cells);
        if (board.CheckWin(Board.Player) || board.CheckWin(Board.Ai))
        {
            return "Partija je već završena pobedom.";
        }

        if (board.IsFull())
        {
            return "Tabla je puna, partija je završena.";
        }

        return null;
    }

    // Proverava da tabla postoji i da ima tačno 6 redova sa po 7 polja.
    private static bool HasCorrectShape(int[][] cells)
    {
        if (cells == null || cells.Length != Board.Rows)
        {
            return false;
        }

        for (int row = 0; row < Board.Rows; row++)
        {
            if (cells[row] == null || cells[row].Length != Board.Columns)
            {
                return false;
            }
        }

        return true;
    }

    // Proverava da su u svim poljima samo dozvoljene vrednosti: 0, 1 ili 2.
    private static bool HasOnlyKnownValues(int[][] cells)
    {
        for (int row = 0; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                int value = cells[row][column];
                if (value != Board.Empty && value != Board.Player && value != Board.Ai)
                {
                    return false;
                }
            }
        }

        return true;
    }

    // Proverava gravitaciju: ispod svakog žetona mora biti drugi žeton ili dno table.
    // ZAŠTO je važno: DropPiece i UndoMove rade samo ako su žetoni složeni odozdo.
    // Red 0 je vrh, pa je polje ispod polja (row, column) polje (row + 1, column).
    private static bool HasNoFloatingPieces(int[][] cells)
    {
        for (int row = 0; row < Board.Rows - 1; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                if (cells[row][column] != Board.Empty && cells[row + 1][column] == Board.Empty)
                {
                    return false;
                }
            }
        }

        return true;
    }

    // Proverava po broju žetona da li je AI na potezu.
    // ZAŠTO ovako: igrači igraju naizmenično. Ako je AI igrao prvi, sada oba
    // imaju isti broj žetona. Ako je prvi igrao čovek, on ima jedan žeton više.
    private static bool IsAiTurn(int[][] cells)
    {
        int playerCount = 0;
        int aiCount = 0;
        for (int row = 0; row < Board.Rows; row++)
        {
            for (int column = 0; column < Board.Columns; column++)
            {
                if (cells[row][column] == Board.Player)
                {
                    playerCount++;
                }

                if (cells[row][column] == Board.Ai)
                {
                    aiCount++;
                }
            }
        }

        int difference = playerCount - aiCount;
        return difference == 0 || difference == 1;
    }
}
