# AquaShine Car Wash

Aplikacion Next.js PWA për shërbimet dhe rezervimet e autolarjes. Shërbimet dhe rezervimet ruhen në Neon PostgreSQL.

## Konfigurimi i Neon dhe nisja lokale

1. Krijo një projekt në Neon dhe një databazë PostgreSQL.
2. Nga paneli i Neon kopjo **pooled connection string** të projektit. Mbaje private; mos e dërgo në chat dhe mos e vendos në kod.
3. Në **SQL Editor** të Neon ekzekuto të gjithë skedarin [`database/schema.sql`](./database/schema.sql). Ai krijon tabelat, fut shërbimet shembull dhe vendos kufizimin që ndalon rezervimet aktive të dyfishta për të njëjtën datë dhe orë.
4. Në terminalin e PowerShell, nga folderi i projektit, kopjo modelin e mjedisit:

   ```powershell
   Copy-Item .env.example .env.local
   ```

5. Hape `.env.local` në VS Code dhe plotëso:
   - `DATABASE_URL`: pooled connection string nga Neon.
   - `ADMIN_PASSWORD`: fjalëkalim i fortë, së paku 12 karaktere.
   - `SESSION_SECRET`: çelës sekret, së paku 32 karaktere. Gjeneroje me:

     ```powershell
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

   `.env.local` është i përjashtuar nga Git. Mos përdor prefiksin `NEXT_PUBLIC_` për asnjë nga këto vlera.
6. Instalo varësitë dhe nise aplikacionin:

   ```powershell
   npm install
   npm run dev
   ```

7. Hape http://localhost:3000. Paneli i pronarit është te `/admin`.

## Publikimi në Vercel

Importo projektin në Vercel dhe shto `DATABASE_URL`, `ADMIN_PASSWORD` dhe `SESSION_SECRET` te **Project Settings → Environment Variables** për mjediset ku do të publikosh. Pas ruajtjes, bëj redeploy. Ekzekuto `database/schema.sql` në Neon para se të provosh aplikacionin e publikuar.

## Shënime

- Çmimet në `services` janë shembuj; përditëso kolonën `price_label` në Neon kur të vendosen çmimet reale.
- Klienti i gjen rezervimet nga pajisje të tjera duke kërkuar me numrin e telefonit të përdorur në rezervim. Kjo nuk është verifikim i pronësisë së numrit.
- Paneli i pronarit përdor cookie sesioni `HttpOnly`, `SameSite=Strict`, të nënshkruar nga serveri. Ndrysho të dyja vlerat `ADMIN_PASSWORD` dhe `SESSION_SECRET` nëse zbulohen.
- Rezervimet dhe statuset sinkronizohen përmes Neon. Kërkohet internet për leximin dhe ndryshimin e të dhënave; përgjigjet e API-së nuk ruhen në cache offline.
- Për offline: hape aplikacionin me internet pasi të jetë publikuar, prit të ngarkohen shërbimet dhe instaloje/hape PWA-në online të paktën një herë që të ruhen faqet dhe shërbimet e fundit. Pa internet hapet kopja e fundit e ruajtur dhe shërbimet e cache-uara; rezervimet kërkojnë internet.
- Të dhënat e vjetra demo të ruajtura në `localStorage` nuk transferohen automatikisht në Neon.
