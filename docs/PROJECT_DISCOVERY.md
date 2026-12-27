# Project discovery report

## Supplied assets

Located and inspected in the current conversation:
- `Dental Clinic - Website Booking API.json` — 39,827 bytes; 29 nodes, 33 directed edges; `active: false`.
- `Automated Business Analytics MIS Report (1).json` — 38,946 bytes; 28 nodes, 29 directed edges; `active: false`.
- Six screenshots: Dental Clinic (three site views and two n8n editor views) and Swayam Sevak (scholarship listing view).

Not present in the supplied conversation files:
- The 42-second MP4 design reference.
- The screenshot PDF.

The screenshot assets used by the site are cropped to remove mobile status bars and browser chrome where possible. No Demandly UI screenshot was supplied, so the Demandly case study uses an original architecture illustration rather than a fabricated product screenshot.

## Swayam Sevak

Live URL supplied: https://swayamsevak.vercel.app/ . The live URL could not be retrieved during this inspection. The supplied screenshot shows the SwayamSevak community career and scholarship guide, including National & State Scholarships, an NSP Central Sector Scholarship card, a Telangana Post-Matric Scholarship (ePASS) card, eligibility and award information, start/last dates, official-site links, status labels and a Talk to AI action. A deeper technical stack or backend architecture was not verified; the portfolio does not claim one.

## Demandly

Repository: https://github.com/futureso1334-collab/Demandly-
Live URL: https://demandly-five.vercel.app/

Verified repository details:
- Next.js 15, React 19 and TypeScript.
- Supabase SSR/client integration; email + password authentication is documented in the README.
- Business access is separated by retailer, brand and admin roles, with approval checks in relevant flows.
- Source includes API routes for products, orders, sales, stock, settlements, disputes, notifications, support, wallet, profile, preferences, push notifications, payment webhooks and cron jobs.
- A web app manifest and offline page are present.
- The live homepage currently describes Demandly as a demand-driven distribution network connecting local brands and retailers with verified product, inventory and sales records; authenticated business records require sign-in and account verification.

Important qualification: a route or screen in source does not by itself prove every end-to-end workflow is operational. The public homepage is accessible, while authenticated business data and RLS behavior require valid credentials and account access.

## Demandly Core

Repository: https://github.com/futureso1334-collab/demandly-core
Homepage configured in repository metadata: https://demandly-core.vercel.app/ (not retrievable during this inspection).

Verified repository details:
- Flutter frontend (`frontend/pubspec.yaml`, Flutter >=3.27, Dart >=3.6) with Riverpod, GoRouter, Dio, secure storage, connectivity and localization.
- TypeScript/Fastify backend with PostgreSQL (`pg`) and database migrations.
- Agent Center requests role-authorized agent names from `GET /api/v1/agents`, then invokes authenticated endpoints.
- Four source-backed agent modules exist: Sales Insights, Stock Advisor, Retailer Support and Business Reports.
- Agent analysis uses actual scoped database rows and OpenAI Chat Completions. The shared prompt explicitly disallows invented records and does not provide a mock response fallback.
- Sales Insights excludes reversed sales and returns sales totals, top products and daily series.
- Stock Advisor reads products, batches, units and sales velocity; calculates days of cover and reorder quantities rounded to MOQ; flags expiry risk and low cover.
- Retailer Support is restricted to authenticated retailer scope and reads that retailer's orders and settlement records. It cannot cancel orders, issue refunds or change payment status.
- Business Reports combines Sales Insights and Stock Advisor outputs. Scheduled email report delivery is implemented through a Resend adapter and database delivery queue in the source.

### LangGraph verification

The inspected backend dependency manifest lists Fastify and `pg` as runtime dependencies, and the inspected source contains direct agent modules and OpenAI Chat Completions calls. No LangGraph dependency or LangGraph graph implementation was found in the inspected repository tree/source. The portfolio therefore does not describe these agents as LangGraph agents. This can be updated if a separate LangGraph implementation is provided.

### Status

IN DEVELOPMENT. The repository status notes record incomplete environment-dependent validation, including Flutter analysis/tests and database migration execution. The portfolio does not label Demandly Core as a completed production application.

## Dental Clinic

Repository: https://github.com/futureso1334-collab/dental-clinic (private repository accessible through the connected GitHub account). It contains a single `index.html` file. The website uses HTML, CSS and JavaScript, Google Fonts (Bricolage Grotesque and Figtree), and Anime.js for interface motion.

The frontend provides treatment selection, date selection, available-slot lookup, patient details, booking confirmation/reference, ICS calendar download, cancellation by mobile number and booking reference, clinic hours and FAQ. It contains a configured webhook URL in its client-side configuration; that URL currently uses a temporary ngrok domain. This is not treated as proof that the workflow is reachable in production.

## Technical skills represented

Only technologies directly supported by inspected source are listed: Next.js, React, TypeScript, Flutter/Dart, Fastify, Node.js, PostgreSQL, Supabase, REST APIs, OpenAI API integration, n8n workflow design, Google Calendar/Sheets, Telegram, Gemini API and Resend. The portfolio distinguishes source verification from live deployment verification.
