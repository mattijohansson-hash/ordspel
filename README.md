# Ordspel

Små ordspel för deltagare på SFI och SVA. Portalen är en vanlig webbsida utan inloggning. Poäng och rekord sparas bara i deltagarens egen webbläsare.

## Mappar

```
index.html          Portalen (startsidan)
spel.json           Listan över spel som visas i portalen
ordbank/            Orden som de enkla spelen använder
  ordbanker.json    Listan över ordbanker (nivåer)
  sfi-a-b.json      Ordbank för SFI A–B
gemensam/           Stil och funktioner som alla enkla spel delar
spel/
  memory/           Memory: bild och ord
  ordpussel/        Bokstäver i oordning
  gissa-ordet/      Gissa en bokstav i taget
  runvaktaren/      Runväktaren, med egen ordlista (words.json)
.nojekyll           Gör att GitHub Pages publicerar filerna som de är
```

## Lägga till ord

Öppna `ordbank/sfi-a-b.json` och lägg till en rad i ett tema:

```json
{ "ord": "tallrik", "artikel": "en", "bild": "🍽️" },
```

- `artikel` är `en`, `ett` eller tom (`""`) för ord som saknar artikel, till exempel *byxor* eller färger.
- `bild` är en emoji. Ord utan bild fungerar i Ordpussel och Gissa ordet men inte i Memory.
- Komma mellan raderna, men inget komma efter sista raden i en lista.

Nytt tema: kopiera ett helt tema (från `{ "namn": …` till och med `]` och `}`) och byt namn och ord.

## Lägga till en nivå

1. Kopiera `sfi-a-b.json` till till exempel `sfi-c-d.json` och byt `"namn"` till `"SFI C–D"`.
2. Lägg till filen i `ordbank/ordbanker.json`:

```json
[
  { "fil": "sfi-a-b.json" },
  { "fil": "sfi-c-d.json" }
]
```

Spelen visar då ett val av nivå före temavalet.

## Lägga till ett spel

1. Skapa en mapp under `spel/`, till exempel `spel/korsord/`, med en `index.html`.
2. Lägg till spelet i `spel.json`:

```json
{
  "namn": "Korsord",
  "beskrivning": "Fyll i orden.",
  "niva": "SFI C–D",
  "ikon": "✏️",
  "lank": "spel/korsord/"
}
```

Ett nytt enkelt spel kan använda ordbanken och den gemensamma koden genom att hämta `../../gemensam/stil.css` och `../../gemensam/gemensam.js`. Titta på `spel/ordpussel/index.html` som exempel.

## Runväktaren

Har en nivåväljare (Lätt, Normal, Svår) på startskärmen. Länken `spel/runvaktaren/index.html?niva=latt` öppnar spelet direkt på lätt nivå (`normal` och `svar` fungerar också).

Ordlistan `words.json` kommer från *Den stora svenska ordlistan* av Göran Andersson och är fri under LGPL 3.0. Licenstexterna ligger i mappen. Behåll källhänvisningen i spelet.

## Testa på din egen dator

Spelen hämtar sina ordlistor med `fetch`, så de fungerar inte om du dubbelklickar på `index.html`. Ladda upp till GitHub Pages och testa där, eller starta en enkel webbserver i mappen (till exempel `python -m http.server`) och öppna `http://localhost:8000`.
