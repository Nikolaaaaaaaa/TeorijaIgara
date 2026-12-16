namespace ConnectFour;

// Klasa Difficulty čuva podešavanja za nivoe težine na jednom mestu.
// Svi nivoi koriste ISTI alfa-beta algoritam. Razlikuju se samo po tome
// koliko vremena AI ima za potez i koliko duboko sme da gleda.
//
// ZAŠTO samo vreme nije dovoljno da AI bude slabiji: C# je brz, pa alfa-beta
// već za 100 ms stigne do dubine 8 ili 9. Na toj dubini AI igra veoma jako,
// pa bi i "Lako" bilo teško. Tek ograničenje dubine pravi stvarnu razliku:
// na dubini 2 AI vidi samo svoj potez i odgovor igrača, pa ne primećuje
// zamke koje se pripremaju dva ili više poteza unapred.
//
// ZAŠTO konstante: da bi se nivoi menjali na jednom mestu, bez traženja
// brojeva po kodu.
public static class Difficulty
{
    public const string Easy = "easy";
    public const string Medium = "medium";
    public const string Hard = "hard";

    public const int EasyTimeLimitMs = 100;
    public const int EasyMaxDepth = 2;

    public const int MediumTimeLimitMs = 300;
    public const int MediumMaxDepth = 5;

    // ZAŠTO 42: tabla ima 42 polja, pa partija ne može da traje duže od
    // 42 poteza. Dubina 42 zato znači "bez ograničenja", a stvarnu granicu
    // postavlja samo vreme.
    public const int HardTimeLimitMs = 500;
    public const int HardMaxDepth = 42;

    // Proverava da li je naziv nivoa poznat ("easy", "medium" ili "hard").
    // ZAŠTO: server treba da odbije zahtev sa pogrešnim nivoom, umesto da
    // tiho izabere neki nivo umesto korisnika.
    public static bool IsKnown(string difficulty)
    {
        return difficulty == Easy || difficulty == Medium || difficulty == Hard;
    }

    // Vraća vremensko ograničenje za potez, u milisekundama.
    // Pre poziva treba proveriti IsKnown.
    public static int GetTimeLimitMs(string difficulty)
    {
        if (difficulty == Easy)
        {
            return EasyTimeLimitMs;
        }

        if (difficulty == Medium)
        {
            return MediumTimeLimitMs;
        }

        return HardTimeLimitMs;
    }

    // Vraća najveću dubinu pretrage za dati nivo.
    // Pre poziva treba proveriti IsKnown.
    public static int GetMaxDepth(string difficulty)
    {
        if (difficulty == Easy)
        {
            return EasyMaxDepth;
        }

        if (difficulty == Medium)
        {
            return MediumMaxDepth;
        }

        return HardMaxDepth;
    }
}
