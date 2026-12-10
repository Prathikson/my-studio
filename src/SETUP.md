# Xtoic admin: proposal builder

1. Install the three libraries (gsap, lucide-react and react-router-dom are already in your project):
   npm i docx jspdf html2canvas
2. Copy `src/pages/admin/` into your project's `src/pages/`.
3. Copy `.env.example` to `.env` (project root), set `VITE_ADMIN_PASSWORD`, restart `npm run dev`.
   Add the same variable in Vercel > Project Settings > Environment Variables.
4. Apply the 3 edits in `App.admin-patch.tsx` to `src/App.tsx`.
5. Open /admin.

Uses /logo_alt.svg (header) and /x.svg (watermark) from /public.
Proposals are saved in localStorage (see top of storage.ts to switch to sessionStorage).
