namespace ConnectFour;

// Klasa SearchResult čuva izabrani potez i statistiku pretrage.
// Server je šalje frontendu, koji iz nje crta panel "Kako AI razmišlja".
// ZAŠTO svojstva ({ get; set; }), a ne obična polja: ugrađeni JSON
// serijalizator u .NET-u podrazumevano šalje samo svojstva.
public class SearchResult
{
    // Kolona koju AI igra. Vrednost -1 znači da nema slobodne kolone.
    public int BestColumn { get; set; } = -1;

    // Poslednja dubina koja je ZAVRŠENA pre isteka vremena.
    public int CompletedDepth { get; set; } = 0;

    // Ukupan broj pregledanih čvorova, ZAJEDNO sa dubinom koja je prekinuta
    // i odbačena. Razlika između ovog broja i zbira NodesPerDepth je posao
    // koji je potrošen na odbačenu dubinu.
    public int TotalNodes { get; set; } = 0;

    // Broj čvorova za svaku završenu dubinu:
    // prvi element je dubina 1, drugi je dubina 2 i tako dalje.
    public int[] NodesPerDepth { get; set; } = new int[0];

    // Koliko je AI razmišljao, u milisekundama.
    public long ThinkingTimeMs { get; set; } = 0;

    // Ocena svake kolone sa poslednje završene dubine. Indeks je broj kolone.
    // VAŽNO: tačna je samo ocena najbolje kolone (BestColumn). Za ostale
    // kolone ocena je GORNJA GRANICA, to jest prava ocena je manja ili jednaka.
    // ZAŠTO: zbog odsecanja u korenu alfa-beta ne računa tačno koliko je neki
    // potez loš, nego samo dokaže da nije bolji od najboljeg.
    // Pune kolone imaju ocenu 0, ali frontend je ne prikazuje, jer zna da
    // je kolona puna.
    public int[] ColumnScores { get; set; } = new int[Board.Columns];
}
