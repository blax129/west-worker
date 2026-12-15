# Westbridge Properties Careers

First-phase careers and applicant experience for `https://westbproperty.com`.

## Run locally

```bash
npm install
npm run dev
```

Build and test with `npm run build` and `npm test`.

## GitHub Pages deployment

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. In the repository settings, open **Pages**, choose **GitHub Actions** as the source, and push to `main`. The site will deploy at `https://blax129.github.io/west-worker/`.

## Integrations to configure later

Copy `.env.example` to `.env.local`. The Formspree endpoint is configured through `VITE_FORMSPREE_ENDPOINT`; the application submits JSON, keeps the draft until a successful response, and disables repeat submissions while a request is in flight. EmailJS remains unconfigured until its values are provided.

Required future values:

- `VITE_FORMSPREE_ENDPOINT` — Formspree endpoint for applicant submissions.
- `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` — EmailJS confirmation/internal notification configuration.
- `VITE_APPLICANT_NOTIFICATION_EMAIL` and `VITE_HIRING_TEAM_EMAIL` — verified Westbridge recipients.

## Verification notes

No reference careers project was present in the supplied workspace. The official Westbridge website could not be reached from the build environment, so contact details, official logo, social accounts, colors, fonts, photography, privacy contact, and company-specific metadata remain explicitly marked as placeholders. The visual system is isolated in `src/styles.css` for easy replacement once verified brand assets are available.
