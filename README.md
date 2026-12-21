# AI & Automation — personal landing page

A responsive, dependency-free personal portfolio built with HTML, CSS, and a small JavaScript enhancement. This website is the CV: identity, selected work, capabilities, professional background, and contact.

## Preview

Open `index.html`, or run `npm run dev` and visit http://localhost:8080. This builds and serves only `dist/`, keeping local credentials and source files outside the preview web root. Space Grotesk, Inter, and IBM Plex Mono load from Google Fonts; Arial and monospace provide offline fallbacks.

## Design

A light engineering identity: cool white surfaces, graphite text, cobalt accents, geometric sans-serif headings, monospaced system labels, and precise connected-node diagrams. Three primary projects use varied compositions: Loopy, SEO & GEO Engine, and Data Pipeline and Reporting. Four additional projects are initially collapsed under “See more automations and products built.” Essential problem, system, and outcome evidence stays visible; native disclosures hold optional contribution and technical notes. The hero diagram shows the SEO & GEO Engine workflow: search signals, AI briefs and drafts, human approval, automated publication, and performance feedback. Diagrams are built with CSS and descriptive accessible alternatives; conceptual project previews are labeled where applicable.

## Replace content

Personal information, experience, education, capabilities, and project summaries are sourced from `input/Domenico_Moschitto_CV.md` and `input/Automations recap.md`. Remaining bracketed text marks information not supplied by the CV, such as project-specific implementation stacks, validation methods, and approved case studies. Replace those in `index.html` when evidence is available. Project illustrations are conceptual placeholders, not actual project screenshots. Replace the visual containers with real screenshots or diagrams and update their accessible descriptions.

Update the email destination and label together. The copy button derives its value from the email link. The footer links to the LinkedIn and existing loopgram.app URLs supplied in the CV. Add verified supporting links inside each project's technical notes; they are intentionally text placeholders until destinations exist. Use only evidenced achievements and metrics. Keep role dates, education, language levels, and contact details aligned with the source CV.

## Interaction and accessibility

Anchor navigation, native keyboard-accessible disclosures, a skip link, visible focus states, email copy with an announced result, and reduced-motion support. Without JavaScript, navigation, email, and project disclosures remain usable. A print stylesheet provides a compact reading version. Anonymous page views and fit-tool activity are recorded in the existing Redis service. No cookies, visitor identifiers, job descriptions or generated results are stored by the activity tracker. There are no runtime package dependencies.

## Experience details

Company logos are supplied locally. Expanded role details follow the category structure in the supplied CV screenshot: seven Betclic categories and five MICC categories, including three content-management sub-items. Each role has a selection of associated app logos stored locally in `assets/tool-logos/`, with source information in that directory. Continuous strips pause on hover, keyboard focus, offscreen visibility, and hidden browser tabs. Reduced motion replaces animation with a horizontally scrollable static list. Duplicate visual loops are hidden from assistive technology.

A combined, deduplicated toolkit strip sits directly after the hero and before Selected Work. Both role-specific strips remain inside their job accordions. All three pause on hover and keyboard focus and respect reduced motion.

## Capability workflow

The four capability stages form a horizontal connected workflow on desktop and a vertical workflow on mobile. Nodes activate and connectors draw in sequence on the first scroll into view. Text and links remain visible throughout. Reduced motion shows the finished workflow immediately, and the no-JavaScript layout also remains complete.

## Project sequence

Primary: Loopy → SEO & GEO Engine → Remark Builder. The additional-project disclosure contains Data Pipeline and Reporting, AI Voice Receptionist 360°, Clients Hunter, and FinDesk, in that order. Descriptions and technical details follow `input/Automations recap.md`; Remark Builder follows the CV and the user’s web-app correction. Remark Builder includes a fictional HTML account review with selectable findings, a live final remark, and a sample AI assistant conversation. Loopy uses a labeled conceptual illustration; the other new project previews use the supplied application images. The footer retains the previously supplied loopgram.app destination under the updated Loopy name. Project previews open in a keyboard-accessible image overlay, with direct image links available when JavaScript is disabled.

## Deployment

Run `npm run build` to produce `dist/`. The build copies the homepage, stylesheet, JavaScript, and only their referenced assets. Source CV documents, local credentials, working files, are excluded from Git and deployment. The recruiter-fit form and reviewed professional evidence snapshot are included; see recruiter-fit/README.md for the server-side configuration.

Vercel uses `vercel.json` to build and serve `dist/` as a static website. The static portfolio needs no environment variables. Recruiter-fit generation requires the server-side configuration documented in recruiter-fit/README.md. The source repository is https://github.com/domenicomoschitto/myworkportfolio.

## Private activity report

Run `npm run activity` from this project to see anonymous activity totals and the
latest 100 events, displayed in Europe/Malta time. The command uses the existing
Redis credentials in `.env`; no public read endpoint or analytics password is needed.
You can also ask Codex to check portfolio activity. Data starts at deployment;
earlier visits cannot be reconstructed by this tracker.

Events: `portfolio_view` (visible homepage load), `fit_page_view` (standalone fit
page load), `fit_started` (first focus of the job-description field per page load),
`fit_requested` (valid generation request), `fit_generated` (server generated a
brief), and `fit_failed` (a validated request failed, including usage limits).
Generated means the server produced the result; it does not guarantee it was read.
Views include reloads and your own visits and are not unique visitor counts.
Local previews and browsers reporting WebDriver automation skip client events.

Records contain only an event name, a server timestamp and a random per-event
nonce to preserve simultaneous events. There are no session or visitor IDs.
History is limited to the most recent 10,000 events within 90 days; a shared cap
accepts up to 2,000 events per UTC day. No job descriptions, results, IP addresses,
referrers or user agents are added to Redis by this tracker. Hosting infrastructure
logs remain separate. Client events are best effort and can be blocked or spoofed.
Storage errors never prevent generation or page use. Only the three client event
names are accepted by `POST /api/activity`; generation outcomes are server-only.

## Security

The Anthropic key is a server-side Vercel production secret. It is not inserted
into prompts, browser JavaScript, public evidence or API responses. `.env`,
`.env.local` and `.vercel/` are excluded from Git and deployment uploads; local
credential files should remain readable only by their owner (`chmod 600`).
The build scans all published files for Anthropic key patterns and available
environment credential values and fails without printing a matching secret.
The public output is an explicit file allowlist.

Browser security headers restrict scripts and connections to this site, block
framing and plugins, and allow only the Google Fonts styles/font hosts needed
by the design. Production generation requires the exact configured Origin and
JSON with one `jobDescription` field. Errors omit provider responses, secrets
and production setup details. Client output uses text nodes, with source links
created by the server. Deployment source and build logs are not set public.

Origin checks are browser protections, not authentication: a custom client can
forge an Origin header. The shared Redis limits of eight attempts per ten-minute
bucket and ten per UTC day therefore remain the cost-abuse control; Redis
failures block generation. They bound attempts, not a currency amount or
hosting/Redis request charges. Anthropic account spending limits are managed
separately in the provider console and were not verified by this repository audit.
Prompt injection can affect the quality of a brief, but the model receives no
credentials and has no tools, filesystem access or execution privileges.
