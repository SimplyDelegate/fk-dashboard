# Fuchs & Kien – internes Dashboard

Schlankes internes Tool für Firmen (Leads und Kunden), Projekte, Prioritäten und Umsatz.
Stack: Next.js 16 (App Router, Cache Components), TypeScript strict, Tailwind CSS 4, Supabase (Postgres, Auth mit Google).

## Einrichtung (einmalig, ca. 30 Minuten)

### 1. Supabase-Projekt
1. Auf supabase.com ein Projekt anlegen (Region Frankfurt, `eu-central-1`).
2. Im SQL-Editor `supabase/migrations/0001_init.sql` ausführen.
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

### 4. Deployment (Vercel)
Repository importieren, dieselben drei Umgebungsvariablen setzen und `NEXT_PUBLIC_SITE_URL` auf die Produktions-URL stellen.

## Logik, die man kennen sollte
- **Lead → Kunde:** Status auf „Kunde“ setzen. Das Datum wird automatisch als `customer_since` gespeichert und zählt für „Neue Kunden“ im Monat.
- **Fokus:** maximal 3 Einträge (Firmen und Projekte zusammen) pro Person. Die Datenbank erzwingt das. Fertige Projekte und inaktive Firmen fallen automatisch aus dem Fokus.
- **Umsatz:** Summe der eingetragenen Zahlungen im Monat. Die Tabelle `payments` lässt sich später 1:1 aus Stripe befüllen.
- **Zeitzone:** Alle Datumswerte gelten für Europe/Berlin. Feiertage werden bei den Werktagen nicht berücksichtigt.

## Datenbanktypen neu erzeugen
```bash
npx supabase gen types typescript --project-id <projekt-id> --schema public > src/lib/supabase/database.types.ts
```
