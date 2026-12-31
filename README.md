# MuscleYug

Workout app for Android, with an Express backend and a Supabase (Postgres) database.

- `client/`: the app (Expo, React Native). It works without login and without internet.
- `server/`: the API for Google login and online backup.
- `supabase/migrations/`: the database, one numbered file per change. Never edit an old file; add a new one.

## Run the app

```
cd client
npm install
npm run web        # quick look in a browser
npm start          # scan the QR code with Expo Go on an Android phone
```

Google login does not work in a browser or in Expo Go, so the button is hidden there. It needs an
installed build and the two values in `client/.env.example`.

## Run the server

```
cd server
npm install
cp .env.example .env       # then fill it in
npm run dev
```

## Change the database, in this order

1. Run migrations `004` and `005`. Signup keeps working with the old anon key.
2. Put the secret key in `SUPABASE_KEY` in `server/.env` and restart the server. It must start **without** the
   warning "SUPABASE_KEY is the public (anon) key". A working signup alone proves nothing here, because the old
   key still works at this point.
3. Only then run migration `006`. It removes public access to `users`; signup with the anon key stops working.

The simplest way is to paste each file into the Supabase SQL editor. With the CLI, run `supabase link` and
`supabase migration list` first. If `001` to `003` were added by hand they show as not applied; mark them with
`supabase migration repair --status applied 001 002 003`. Note that `supabase db push` runs every waiting
migration at once, so do step 2 before it and restart the server right after.

## Put the server online

Besides the values in `server/.env.example`, set `NODE_ENV=production` and `TRUST_PROXY=1`. Without `TRUST_PROXY`
the server sees every user as one address, and the login limit of 100 tries in 15 minutes is shared by everyone.

## Set up Google login

In Google Cloud Console create two OAuth client IDs in the same project:

- **Web application**: put its ID in both `server/.env` and `client/.env`.
- **Android**: package `com.muscleyug.app` and the SHA-1 of the key that signs the app. Its ID is not used in the code.

## Tests

```
cd server && npm test && npm run typecheck
cd client && npm test && npm run typecheck
```

Server tests run the real migrations on an in-memory Postgres. They never touch Supabase.

## Where things are

| To change | Edit |
|---|---|
| Exercises and their easier options | `client/src/data/exercises.ts` |
| Workouts and weekly plans | `client/src/data/workouts.ts` |
| Hindi and English text | `client/src/lib/i18n.ts` |
| Screens | `client/src/app/` |
| API routes | `server/src/routes/` |
