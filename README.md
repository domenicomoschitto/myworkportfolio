# AI & Automation — personal landing page

A responsive, dependency-free personal portfolio built with HTML, CSS, and a small JavaScript enhancement. This website is the CV: identity, selected work, capabilities, professional background, and contact.

## Preview

Open `index.html`, or run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory and visit http://localhost:8080. No build step is required. Space Grotesk, Inter, and IBM Plex Mono load from Google Fonts; Arial and monospace provide offline fallbacks.

## Design

A light engineering identity: cool white surfaces, graphite text, cobalt accents, geometric sans-serif headings, monospaced system labels, and precise connected-node diagrams. Three primary projects use varied compositions: Loopy, SEO Content Engine, and Data Pipeline and Reporting. Four additional projects are initially collapsed under “See more automations and products built.” Essential problem, system, and outcome evidence stays visible; native disclosures hold optional contribution and technical notes. The hero diagram shows the SEO Content Engine workflow: search signals, AI briefs and drafts, human approval, automated publication, and performance feedback. Diagrams are built with CSS and descriptive accessible alternatives; conceptual project previews are labeled where applicable.

## Replace content

Personal information, experience, education, capabilities, and project summaries are sourced from `input/Domenico_Moschitto_CV.md` and `input/Automations recap.md`. Remaining bracketed text marks information not supplied by the CV, such as project-specific implementation stacks, validation methods, and approved case studies. Replace those in `index.html` when evidence is available. Project illustrations are conceptual placeholders, not actual project screenshots. Replace the visual containers with real screenshots or diagrams and update their accessible descriptions.

Update the email destination and label together. The copy button derives its value from the email link. The footer links to the LinkedIn, MindStack, and existing loopgram.app URLs supplied in the CV. Add verified supporting links inside each project's technical notes; they are intentionally text placeholders until destinations exist. Use only evidenced achievements and metrics. Keep role dates, education, language levels, and contact details aligned with the source CV.

## Interaction and accessibility

Anchor navigation, native keyboard-accessible disclosures, a skip link, visible focus states, email copy with an announced result, and reduced-motion support. Without JavaScript, navigation, email, and project disclosures remain usable. A print stylesheet provides a compact reading version. There are no analytics, trackers, or runtime dependencies.

## Experience details

Company logos are supplied locally. Expanded role details follow the category structure in the supplied CV screenshot: seven Betclic categories and five MICC categories, including three content-management sub-items. Each role has a selection of associated app logos stored locally in `assets/tool-logos/`, with source information in that directory. Continuous strips pause on hover, keyboard focus, offscreen visibility, and hidden browser tabs. Reduced motion replaces animation with a horizontally scrollable static list. Duplicate visual loops are hidden from assistive technology.

A combined, deduplicated toolkit strip sits directly after the hero and before Selected Work. Both role-specific strips remain inside their job accordions. All three pause on hover and keyboard focus and respect reduced motion.

## Capability workflow

The four capability stages form a horizontal connected workflow on desktop and a vertical workflow on mobile. Nodes activate and connectors draw in sequence on the first scroll into view. Text and links remain visible throughout. Reduced motion shows the finished workflow immediately, and the no-JavaScript layout also remains complete.

## Project sequence

Primary: Loopy → SEO Content Engine → Data Pipeline and Reporting. The additional-project disclosure contains AI Voice Receptionist 360°, Clients Hunter, FinDesk, and Remark Builder, in that order. Capability links to Remark Builder open the disclosure before navigating to it. Descriptions and technical details follow `input/Automations recap.md`; Remark Builder follows the CV and the user’s web-app correction. Its removed project link and technical-notes accordion remain removed. Loopy uses a labeled conceptual illustration; the other new project previews use the supplied application images. The footer retains the previously supplied loopgram.app destination under the updated Loopy name. All six product screenshots open in a keyboard-accessible image overlay, with direct image links available when JavaScript is disabled.

## Deployment

Run `npm run build` to produce `dist/`. The build copies the homepage, stylesheet, JavaScript, and only their referenced assets. Source CV documents, local credentials, working files, and the standalone recruiter-fit prototype are excluded from Git and deployment.

Vercel uses `vercel.json` to build and serve `dist/` as a static website. No runtime environment variables are required for the portfolio. The source repository is https://github.com/domenicomoschitto/myworkportfolio.
