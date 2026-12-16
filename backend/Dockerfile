# Dockerfile pravi "sliku" servera: paket sa programom i svim što mu treba za rad.
# Render po ovom fajlu pravi i pokreće server, pa na Renderu ne mora ništa da se instalira.
#
# ZAŠTO dva koraka (multi-stage build): za prevođenje koda treba ceo .NET SDK
# (oko 800 MB), a za pokretanje samo .NET runtime (oko 200 MB). Prvi korak prevodi
# kod, a drugi uzima samo gotov program, pa je slika manja i brže se pokreće.

# ---- 1. korak: prevođenje koda ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Kopira sve fajlove backenda (osim onih iz .dockerignore) i pravi gotov program u /app.
COPY . .
RUN dotnet publish ConnectFour.csproj -c Release -o /app

# ---- 2. korak: pokretanje ----
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .

# Ova slika podrazumevano sluša na portu 8080. Na Renderu port zadaje promenljiva
# PORT, a Program.cs je čita (vidi početak fajla Program.cs).
EXPOSE 8080

ENTRYPOINT ["dotnet", "ConnectFour.dll"]
