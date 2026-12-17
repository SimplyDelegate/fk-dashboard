# Fuchs & Kien – internes Dashboard

Schlankes internes Tool für Firmen (Leads und Kunden), Projekte, Prioritäten und Umsatz.
Stack: Next.js 16 (App Router), TypeScript strict, Tailwind CSS 4, Supabase (Postgres, Auth mit Google), Hosting auf Cloudflare Workers via OpenNext.

## Einrichtung (einmalig, ca. 30 Minuten)

### 1. Supabase-Projekt
1. Auf supabase.com ein Projekt anlegen (Region Frankfurt, `eu-central-1`).
2. Im SQL-Editor alle Dateien aus `supabase/migrations/` der Reihe nach ausführen (`0001_…` bis `0006_lead_groups.sql`).
3. In `supabase/seed_members.sql` die beiden echten Google-E-Mail-Adressen eintragen und ausführen.
   Nur diese Konten kommen rein, alle anderen landen auf „Kein Zugriff“. Durchgesetzt wird das per Row Level Security in der Datenbank.

### 2. Google-Login
1. In der Google Cloud Console unter „APIs & Dienste → Anmeldedaten“ eine OAuth-Client-ID vom Typ „Webanwendung“ anlegen.
2. Als autorisierte Weiterleitungs-URI die Callback-URL aus Supabase eintragen
   (Supabase → Authentication → Sign In / Providers → Google, Format `https://<projekt>.supabase.co/auth/v1/callback`).
3. Client-ID und Secret in Supabase beim Google-Provider eintragen und aktivieren.
4. In Supabase unter Authentication → URL Configuration die Site URL (Produktions-URL) setzen und
   `http://localhost:3000/auth/callback` sowie `https://<deine-domain>/auth/callback` als Redirect-URLs erlauben.

### 3. Lokal starten
```bash
cp .env.example .env.local   # Werte aus Supabase → Project Settings → API eintragen
npm install
npm run dev
```

### 4. Deployment (Cloudflare Workers)
1. Cloudflare Dashboard → **Workers & Pages → Create → Import a repository** → `SimplyDelegate/fk-dashboard`.
2. Build command: `npx opennextjs-cloudflare build`, Deploy command: `npx opennextjs-cloudflare deploy`.
3. Unter **Build variables** `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` setzen (werden beim Build eingebettet).
4. Nach dem ersten Deploy die `*.workers.dev`-URL in Supabase als Site URL und `<url>/auth/callback` als Redirect URL eintragen.

Lokal im Workers-Runtime testen: `npm run preview`.

Hinweis: Next.js 16 „Proxy“ läuft auf Cloudflare über die als experimentell markierte Node-Middleware-Unterstützung von OpenNext. Cache Components sind deshalb bewusst deaktiviert.

## Logik, die man kennen sollte
- **Lead → Kunde:** Status auf „Kunde“ setzen. Das Datum wird automatisch als `customer_since` gespeichert und zählt für „Neue Kunden“ im Monat.
- **Fokus:** maximal 3 Einträge (Firmen und Projekte zusammen) pro Person. Die Datenbank erzwingt das. Fertige Projekte und inaktive Firmen fallen automatisch aus dem Fokus.
- **Aufgaben:** einfache To-dos, optional einem Projekt und einer Person zugeordnet. Offene Aufgaben mit Fälligkeit in den nächsten 7 Tagen erscheinen in der Übersicht unter „Fällig“. Wird ein Projekt gelöscht, bleiben seine Aufgaben als „Ohne Projekt“ erhalten.
- **Umsatz:** Summe der eingetragenen Zahlungen im Monat. Die Tabelle `payments` lässt sich später 1:1 aus Stripe befüllen.
- **Zeitzone:** Alle Datumswerte gelten für Europe/Berlin. Feiertage werden bei den Werktagen nicht berücksichtigt.

## Datenbanktypen neu erzeugen
```bash
npx supabase gen types typescript --project-id <projekt-id> --schema public > src/lib/supabase/database.types.ts
```
