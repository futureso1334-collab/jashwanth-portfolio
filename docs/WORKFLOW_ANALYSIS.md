# n8n workflow analysis

Both workflow exports were parsed in full. The visualization data retains node names, node types, original node positions and directed connection edges. Credentials, webhook IDs, raw code, email addresses, tokens, calendar IDs, sheet IDs and other parameter values are excluded from the public graph data.

## Dental Clinic — Website Booking API

**Export state:** inactive (`active: false`). **Graph:** 29 nodes, 33 edges. **Webhook:** POST path `dental-booking`, response mode `responseNode`, with a configured allowed origin for the clinic Vercel domain.

### Request and validation

`Booking Webhook` → `Validate & Normalize` → `Valid?` → `Route Action`.

Supported operations:
- `check_availability`
- `book_appointment`
- `cancel_appointment`

The validation code rejects a filled honeypot, rejects unknown operations, normalizes Indian mobile number formatting, validates phone format, checks the supported service list and duration, validates dates, rejects Sundays and past dates, and limits booking dates to 60 days ahead. Booking requests additionally validate name, half-hour slot format, 10 AM–6 PM opening hours and the 1–2 PM lunch break. A six-character booking reference is generated for a new appointment.

### Availability

`Route Action` availability output → `Get Day Events` (Google Calendar) → `Find Free Slots` → `Respond to Website`.

The slot calculation uses 30-minute start increments, service duration, calendar busy events, current time, the 6 PM closing boundary and lunch-break overlap. It returns available slot labels and a success response.

### Booking

`Route Action` booking output → `Get Phone Bookings` → `Check Conflict` (Google Calendar) → `Is Slot Free` → `Slot Free?`.

The free branch creates the appointment in Google Calendar, then reads the overlapping period again through `Verify Booking`. `Check Double Booking` resolves a race by allowing the earlier-created event to win; if this booking lost, `Remove Duplicate` deletes the newly created event and `Format Slot Busy` returns the conflict response. If confirmed, the workflow has two connected outputs: `Format Booked` → `Respond to Website`, and `Log to CRM Sheet` → `Notify Clinic` (Telegram).

A per-phone limit of two upcoming bookings is checked in the slot decision. The slot-busy response uses HTTP 409.

### Cancellation

`Route Action` cancellation output → `Find Appointment` (Google Calendar) → `Match Appointment` → `Found?`.

Matching requires a future, non-cancelled event whose description includes both the normalized phone number and booking reference. If found, `Cancel Appointment` deletes the Calendar event and fans out to `Format Cancelled` → `Respond to Website` and `Mark Cancelled in Sheet` → `Notify Cancellation` (Telegram). If not found, `Format Not Found` returns HTTP 404.

### Failure behavior and caveats

Validation errors return structured error objects and are routed to the website response node. Slot conflicts return HTTP 409; missing cancellation references return HTTP 404. Several Calendar/Sheets nodes have `continueRegularOutput` configured, so the export does not demonstrate a comprehensive dedicated error-notification branch. Do not claim that it does.

The frontend's webhook URL currently points to a temporary ngrok URL. The n8n export is inactive. The production webhook and activation must be configured before real bookings are claimed to be live.

## Automated Business Analytics MIS Report

**Export state:** inactive (`active: false`). **Graph:** 28 nodes, 29 edges.

### Triggers and input paths

1. `Daily 9AM Trigger` → `Read Sheet` (Google Sheets).
2. `Manual Test` → `Read Sheet`.
3. `Telegram Poll Timer` (every minute) → `Poll Telegram Files` → `Download Telegram File` → `Standardize Input`.
4. `Company Data Webhook` (POST path `company-data`, binary property `data`) → `Standardize Input`.
5. `Error Trigger` → `Telegram Error Alert`.

The two reporting triggers share the sheet-reading and report-generation pipeline. Telegram and webhook ingestion are separate routes that normalize/append new records into the Google Sheet; `New Data Ready` then connects back to `Read Sheet`.

Telegram polling is implemented in a Code node using a hardcoded bot token in the export. The Telegram file path identifies CSV and Excel documents. JSON row-array handling is present in `Standardize Input`, but the Telegram polling route only emits document binary and does not establish a JSON document parsing path. JSON rows are supported through the company webhook's JSON body route.

### Extraction and normalization

`Standardize Input` identifies CSV/XLSX binaries or JSON row arrays. `File Type?` routes to `Extract CSV`, `Extract Excel` or `JSON Rows`. The branches converge at `Normalize Columns`, which maps aliases for record date, transaction ID, category, region, revenue, units sold and stock remaining. It normalizes header names and date formats, then `Append to Sheet` writes or updates the rows. `New Data Ready` connects to `Read Sheet`.

### Cleaning, quality and KPIs

`Clean & Validate` excludes rows with missing required values, duplicate transaction IDs, future dates or negative revenue/units/stock. It calculates a data-quality score and issue counts. A `Quality Low?` condition checks for a score below 95%; its true output sends `Telegram Quality Alert`. No explicit false-output node is connected.

The node calculates total sales, units sold, average order value, week-over-week change from the latest seven and preceding seven daily observations, category and region revenue, daily revenue series, and high/low anomalies outside mean ± 1.5 standard deviations. When stock values exist, it calculates category sell-through and labels categories REORDER SOON (>=80%), OVERSTOCK (<=30%) or HEALTHY.

### AI, report and delivery

`Build AI Prompt` prepares precomputed facts and instructions for Gemini 2.5 Flash. `Build HTML Report` creates a report with KPI cards, QuickChart-generated daily/category/region visuals, data quality, anomaly details, optional inventory health and a configured Looker Studio dashboard link. In parallel, `Prepare MIS Rows` → `Create Excel MIS` creates an XLSX workbook. `Merge Report + Excel` → `Prepare Resend Body` → `Send via Resend` sends the HTML and Excel attachment.

### Error and security notes

`Error Trigger` → `Telegram Error Alert` formats the failed workflow, last executed node and error message. This is the configured error-notification route; do not claim a separate retry queue or a richer monitoring system.

The export contains a hardcoded Telegram bot token and fixed Resend sender/recipient values. The token must be rotated; secrets and recipients should be moved to n8n credentials/configuration before activation. The workflow is currently inactive, so the report delivery is not claimed as live.
