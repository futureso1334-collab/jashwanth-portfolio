# Jashwanth — Developer Portfolio

A cinematic, responsive portfolio for full-stack product engineering, AI applications and workflow automation. Built with Next.js App Router, React, TypeScript and custom CSS. The workflow explorer is generated from the supplied n8n exports after removing credentials and private parameter values.

## Run locally

```bash
npm install
npm run dev
```

## Validate

```bash
npm test
npm run typecheck
npm run build
```

`npm test` validates the workflow graph data and the expected node/edge counts. Type checking and the production build require the dependencies in `package.json` to be installed.

## Contact

The public contact email defaults to `jashukandhuri@gmail.com`. To change it, set `NEXT_PUBLIC_CONTACT_EMAIL` in `.env.local` or the deployment environment. Never add an email password or API credential.

## Project separation

- Demandly: https://demandly-five.vercel.app/ — distinct distribution product.
- Demandly Core: https://github.com/futureso1334-collab/demandly-core — separate application, in development.
- Dental Clinic: https://dental-clinic-teal-xi.vercel.app/ — separate clinic website and n8n booking workflow.
- Swayam Sevak: https://swayamsevak.vercel.app/ — community career and scholarship guide.

## Workflow demo safety

The workflow explorer is a client-side visualization only. It does not call n8n, Google Calendar, Google Sheets, Telegram, Gemini or Resend. Node names and connections come from the two supplied workflow JSON exports. The original workflow credentials, raw code, IDs, emails and parameter values are deliberately excluded from `data/workflows.json`.

## Deployment notes

The supplied n8n exports are inactive. The Dental Clinic website source currently contains a temporary ngrok webhook URL; configure the production n8n webhook before relying on bookings. The MIS workflow export contains a hardcoded Telegram bot credential; rotate it and move it into n8n credential storage before activation.
