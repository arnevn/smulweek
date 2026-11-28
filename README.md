# Smulweek

Weekmenu en boodschappenlijst (bakker, slager, warenhuis) voor het gezin.
Installeerbaar op de iPhone, werkt zonder bereik en synchroniseert tussen jullie telefoons via Supabase.

## Eenmalige installatie (±15 minuten)

### 1. Supabase (de gedeelde database)
1. Maak een gratis account op [supabase.com](https://supabase.com) en een nieuw project (regio: *Central EU (Frankfurt)*). Bewaar het databasewachtwoord ergens, de app heeft het niet nodig.
2. Ga naar **SQL Editor → New query**, plak de inhoud van `supabase.sql` en klik **Run**.
3. Ga naar **Authentication → Sign In / Providers** en zet **Allow new users to sign up** uit. Zo kan niemand anders een account maken.
4. Ga naar **Authentication → Users → Add user → Create new user**. Maak een gebruiker voor jezelf en een voor je vriendin (e-mail + wachtwoord, vink **Auto Confirm User** aan).
5. Ga naar **Project Settings → API Keys** (of *Data API*) en kopieer:
   - de **Project URL** (bv. `https://abcdefgh.supabase.co`)
   - de **publishable key** (`sb_publishable_…`) of de *legacy anon public key*. Gebruik nooit de *secret* of *service_role* sleutel.

### 2. Gegevens invullen
Open `config.js` en vervang `JOUWPROJECT` en `JOUW_ANON_KEY` door de URL en sleutel van stap 1.5.
Die sleutel mag publiek staan: zonder aanmelding kan niemand iets lezen of schrijven.

### 3. Online zetten via GitHub Pages
1. Maak op GitHub een nieuwe **publieke** repository, bv. `smulweek`.
2. **Add file → Upload files**: sleep alle bestanden en mappen van deze map erin en klik **Commit changes**.
3. **Settings → Pages**: Source = *Deploy from a branch*, branch = `main`, map = `/ (root)` → **Save**.
4. Na een minuutje staat de app op `https://<jouw-gebruikersnaam>.github.io/smulweek/`.

### 4. Installeren op de iPhones
1. Open de link in **Safari** (niet in Chrome of een andere app).
2. Tik op de **Deel-knop** → **Zet op beginscherm** → **Voeg toe**.
3. Open Smulweek vanaf het beginscherm en meld je aan met je e-mail en wachtwoord.

Doe hetzelfde op de telefoon van je vriendin, met haar eigen login.

## Goed om te weten
- **Offline:** alles wat je aanpast terwijl je geen bereik hebt, komt in een wachtrij (rechtsboven zie je "Offline · 2 wacht") en wordt doorgestuurd zodra je weer verbinding hebt. Wijzigingen van jullie twee worden samengevoegd, niet overschreven.
- **Supabase gratis plan:** een project zonder activiteit gaat na een week in slaapstand. Gebruik je de app wekelijks, dan blijft het wakker. Gebeurt het toch, dan zet je het terug aan via het Supabase-dashboard (knop *Restore*).
- **Updates:** pas je de app later aan, verhoog dan `CACHE = 'smulweek-v1'` in `sw.js` (naar v2, v3, …). De telefoons halen de nieuwe versie op de tweede keer openen op.
- **Gerechten:** formaat per ingrediëntlijn: `500 g gehakt | slager`. Zonder winkel → warenhuis. `| kast` → voorraadkast (komt onder "Even checken in de kast").

## Bestanden
| Bestand | Wat |
|---|---|
| `index.html` | De app-pagina |
| `app.js` | Alle logica: planner, boodschappenlijst, synchronisatie |
| `style.css` | Opmaak (licht en donker) |
| `config.js` | **Jouw Supabase-gegevens** |
| `sw.js` | Offline-ondersteuning |
| `manifest.webmanifest`, `icons/` | App-icoon en installatie |
| `vendor/supabase.js`, `fonts/` | Supabase-bibliotheek (v2.119.0) en lettertype, lokaal zodat alles offline werkt |
| `supabase.sql` | Database-setup |
