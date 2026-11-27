# ZICC Choir Management — setup and launch

This project is a responsive, installable web app (PWA) that runs on Android, iPhone, tablets and desktop. It uses Supabase for shared cloud data and authentication.

## 1. Create the cloud database
1. Create a project at https://supabase.com.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run `supabase/schema.sql`.
4. In **Project Settings → API**, copy the Project URL and `anon` / publishable key.

## 2. Configure the app
1. Copy `.env.example` to `.env`.
2. Add your Supabase Project URL and anon/publishable key.
3. Install Node.js 20+.
4. Run `npm install`, then `npm run dev` to test locally.
5. Run `npm run build` to create the production app in `dist/`.

## 3. Create leader accounts
In Supabase **Authentication → Users**, invite each authorized choir leader by email. The sign-in screen is for invited accounts only; public self-registration is not enabled.

## 4. Publish
Deploy this project to a static host such as Vercel or Netlify. Add the two `VITE_SUPABASE_*` environment variables to the host and configure the app's build command as `npm run build` and output directory as `dist`.

## 5. Install on phones
- Android: open the published HTTPS URL in Chrome, then choose **Install app** / **Add to Home screen**.
- iPhone: open the published HTTPS URL in Safari, tap **Share → Add to Home Screen**.

## Important before real choir use
- Create the Supabase project and invite only trusted choir leaders.
- The included database policies allow any authenticated user in this project to manage the choir workspace. Keep leader accounts restricted. For different roles (admin, attendance-only, read-only), add a role table and narrower policies before onboarding broader membership.
- The current version includes the existing dashboard areas: member roster, section attendance, repertoire, hymns, past attendance records, follow-up, notes and events.
- Existing roster records on the old browser-only website are not automatically imported. Export/copy the roster from the old dashboard and import it into the new `members` table before launch.
- Cloud backups and access recovery should be configured in Supabase before production use.
