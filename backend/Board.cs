namespace ConnectFour;

// Klasa Board predstavlja tablu za igru Connect Four i pravila igre.
// ZAŠTO posebna klasa: tabla zna samo pravila (gde žeton pada, ko je pobedio),
// a ne zna ništa o veštačkoj inteligenciji. Tako se pravila i algoritam
// mogu objasniti i proveriti odvojeno.
public class Board
{
    // Dimenzije table i oznake polja stoje kao konstante.
    // ZAŠTO: "Board.Ai" u kodu je mnogo jasnije od broja 2.
    public const int Rows = 6;
    public const int Columns = 7;

    public const int Empty = 0;
    public const int Player = 1;
    public const int Ai = 2;

    // Polja table: prvi indeks je red, drugi indeks je kolona.
    // Red 0 je VRH table, a red 5 je DNO.
    // ZAŠTO: tabla se tako i crta na ekranu, odozgo nadole,
    // pa frontend i backend koriste isti raspored.
    // Nova tabla je odmah prazna, jer C# popunjava niz nulama, a nula je Empty.
    public int[,] Cells = new int[Rows, Columns];

    // Proverava da li u datu kolonu može da se ubaci žeton.
    // ZAŠTO gledamo samo red 0: žetoni se slažu od dna ka vrhu,
    // pa je kolona puna tek kada je zauzeto njeno najviše polje.
    public bool IsValidMove(int column)
    {
        if (column < 0 || column >= Columns)
        {
            return false;
        }

        return Cells[0, column] == Empty;
    }

    // Vraća niz svih kolona u koje može da se igra, sleva nadesno.
    // ZAŠTO dva prolaza: niz u C# mora unapred da zna svoju veličinu,
    // pa prvo prebrojimo slobodne kolone, a zatim ih upišemo.
    public int[] GetValidMoves()
    {
        int count = 0;
        for (int column = 0; column < Columns; column++)
        {
            if (IsValidMove(column))
            {
                count++;
            }
        }

        int[] moves = new int[count];
        int index = 0;
        for (int column = 0; column < Columns; column++)
        {
            if (IsValidMove(column))
            {
                moves[index] = column;
                index++;
            }
        }

        return moves;
    }

    // Ubacuje žeton (Player ili Ai) u datu kolonu.
    // ZAŠTO petlja ide od dna ka vrhu: žeton zbog gravitacije pada
    // na najniže slobodno polje, a to je prvo prazno polje gledano odozdo.
    // VAŽNO: pre poziva treba proveriti IsValidMove. Ako je kolona puna,
    // funkcija ne radi ništa.
    public void DropPiece(int column, int piece)
    {
        for (int row = Rows - 1; row >= 0; row--)
        {
            if (Cells[row, column] == Empty)
            {
                Cells[row, column] = piece;
                return;
            }
        }
    }

    // Poništava poslednji potez u datoj koloni, tako što briše njen najviši žeton.
    // ZAŠTO postoji: algoritam isprobava ogroman broj poteza. Jednostavnije je i
    // brže da odigra potez, oceni ga i vrati nazad, nego da svaki put kopira tablu.
    // ZAŠTO petlja ide od vrha ka dnu: poslednji ubačen žeton je uvek na vrhu
    // kolone, pa je to prvo zauzeto polje gledano odozgo.
    public void UndoMove(int column)
    {
        for (int row = 0; row < Rows; row++)
        {
            if (Cells[row, column] != Empty)
            {
                Cells[row, column] = Empty;
                return;
            }
        }
    }

    // Proverava da li je tabla puna. Puna tabla bez pobednika znači nerešeno.
    // ZAŠTO gledamo samo red 0: ako je najviši red popunjen, onda je
    // popunjeno i sve ispod njega.
    public bool IsFull()
    {
        for (int column = 0; column < Columns; column++)
        {
            if (Cells[0, column] == Empty)
            {
                return false;
            }
        }

        return true;
    }

    // Proverava da li dati igrač (Player ili Ai) ima četiri žetona u nizu.
    // ZAŠTO četiri odvojene funkcije: svaki pravac ima svoju jednostavnu petlju,
    // pa svaki može da se pročita i objasni nezavisno od ostalih.
    public bool CheckWin(int piece)
    {
        return CheckHorizontal(piece)
            || CheckVertical(piece)
            || CheckDiagonalDown(piece)
            || CheckDiagonalUp(piece);
    }

    // Traži četiri ista žetona u istom redu: —
    // ZAŠTO granica "Columns - 3": polje (row, column) je POČETAK niza od 4.
    // Niz zauzima kolone column, +1, +2 i +3, pa početak može biti najviše
    // u koloni 3. Da idemo dalje, izašli bismo van table.
    private bool CheckHorizontal(int piece)
    {
        for (int row = 0; row < Rows; row++)
        {
            for (int column = 0; column < Columns - 3; column++)
            {
                if (Cells[row, column] == piece
                    && Cells[row, column + 1] == piece
                    && Cells[row, column + 2] == piece
                    && Cells[row, column + 3] == piece)
                {
                    return true;
                }
            }
        }

        return false;
    }

    // Traži četiri ista žetona u istoj koloni: |
    // ZAŠTO granica "Rows - 3": niz počinje gore i ide tri reda nadole,
    // pa početak može biti najviše u redu 2.
    private bool CheckVertical(int piece)
    {
        for (int row = 0; row < Rows - 3; row++)
        {
            for (int column = 0; column < Columns; column++)
            {
                if (Cells[row, column] == piece
                    && Cells[row + 1, column] == piece
                    && Cells[row + 2, column] == piece
                    && Cells[row + 3, column] == piece)
                {
                    return true;
                }
            }
        }

        return false;
    }

    // Traži četiri ista žetona na dijagonali koja se spušta nadesno: \
    // ZAŠTO su ograničena oba indeksa: niz ide i nadole i nadesno,
    // pa mora da ima mesta za još tri polja u oba pravca.
    private bool CheckDiagonalDown(int piece)
    {
        for (int row = 0; row < Rows - 3; row++)
        {
            for (int column = 0; column < Columns - 3; column++)
            {
                if (Cells[row, column] == piece
                    && Cells[row + 1, column + 1] == piece
                    && Cells[row + 2, column + 2] == piece
                    && Cells[row + 3, column + 3] == piece)
                {
                    return true;
                }
            }
        }

        return false;
    }

    // Traži četiri ista žetona na dijagonali koja se penje nadesno: /
    // ZAŠTO red počinje od 3: niz ide NAGORE, a indeks reda se nagore smanjuje.
    // Zato iznad početnog polja moraju da postoje još tri reda.
    private bool CheckDiagonalUp(int piece)
    {
        for (int row = 3; row < Rows; row++)
        {
            for (int column = 0; column < Columns - 3; column++)
            {
                if (Cells[row, column] == piece
                    && Cells[row - 1, column + 1] == piece
                    && Cells[row - 2, column + 2] == piece
                    && Cells[row - 3, column + 3] == piece)
                {
                    return true;
                }
            }
        }

        return false;
    }

    // Pravi potpuno novu tablu sa istim rasporedom žetona.
    // ZAŠTO kopiramo polje po polje: niz je u C# referentni tip. Da napišemo samo
    // "copy.Cells = Cells", obe table bi delile ISTI niz, pa bi promena
    // na kopiji promenila i original.
    public Board Copy()
    {
        Board copy = new Board();
        for (int row = 0; row < Rows; row++)
        {
            for (int column = 0; column < Columns; column++)
            {
                copy.Cells[row, column] = Cells[row, column];
            }
        }

        return copy;
    }
}
