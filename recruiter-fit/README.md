# Standalone recruiter fit automation

A portfolio-linked role discussion tool with a plain HTML frontend, Vercel functions and an optional local Node preview.

## Run

Requires Node.js 22.16+ (tested on Node 24).

1. Put `ANTHROPIC_API_KEY` in the root `.env` (already excluded from Git).
2. Run from the project directory:

   ```sh
   node recruiter-fit/server.mjs
   ```

3. Open [the demo](http://127.0.0.1:8787/recruiter-fit.html).
4. Paste a description or click **Try an example**, then **Generate fit brief**.

Opening the HTML directly works as a form preview; generation requires this server. `ANTHROPIC_MODEL` optionally overrides `claude-sonnet-5-5`; use an Anthropic Messages API model supporting structured outputs and `output_config.effort: low`. `RECRUITER_FIT_PORT` optionally changes port 8787. Restart after changing `.env`.

## Evidence and output

The server reads `input/Domenico_Moschitto_CV.md` and `input/Automations recap.md` at startup. Edit those author-supplied records to change the evidence, then restart. Contact details and the recap's authoring instruction paragraph are omitted. The prompt explicitly preserves project-status limitations.

The Anthropic Messages API returns schema-constrained JSON: up to three matches, up to four gaps, and exactly three interview questions. Array counts are enforced by the server because Anthropic does not support all JSON Schema array constraints. The server also validates evidence IDs and checks each matched requirement is an excerpt of the submitted description. Links and exact source excerpts come from the server, never model-generated URLs. The separate `/evidence` page survives redesigns of the portfolio. The model can still misinterpret evidence; this is an aid for discussion, with no scoring or automated hiring decision.

## Integration

Reuse `recruiter-fit/client.js` and the semantic form/results markup in `recruiter-fit.html`. Restyle freely. The frontend calls `POST /api/fit` with `{ "jobDescription": "..." }`; the server returns `summary`, `matches`, `gaps`, `interview_questions`. Keep credentials and the Anthropic call on the server.

The server is intentionally a **local prototype** bound to `127.0.0.1`, with explicit public-file routes. It does not serve `.env`, arbitrary project files, or the rest of the landing page. The public Vercel adapter and shared request limit are described below. The current in-memory cap is eight requests per ten minutes for the whole local demo, with at most two concurrent API calls; it resets on restart. Do not expose this preview server directly to the internet.

Descriptions/results are not written to disk or logged by the application. Requests go to Anthropic’s Messages API; provider-side processing and retention policies apply. Anonymous activity events and server timestamps are stored in Redis; see the root README for retention and the private activity report. No browser storage or visitor identifiers are used. Clearing the form discards its local result; aborting a browser request does not guarantee an upstream API call stops or avoids charges.

## Verification

```sh
node --test recruiter-fit/server.test.mjs
```

Tests stub the provider response, so they do not require a key or incur usage. Live/browser checks are separate.

API references: [Messages API](https://platform.claude.com/docs/en/api/messages/create), [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs).

## Vercel integration

The public form is `/recruiter-fit.html`, linked from the homepage contact section.
`api/fit.mjs` and `api/health.mjs` are Vercel Node functions. The build includes
only the form, client, stylesheet, and a generated `/evidence/` page alongside
the existing portfolio. The endpoint uses `public-evidence.json`, a publication
snapshot excluding contacts and authoring instructions, rather than raw input files.
Update and review this snapshot when the professional records change.

Set these server-side Vercel environment variables before enabling generation:

- `ANTHROPIC_API_KEY`
- `ANTHROPIC_MODEL=claude-sonnet-5-5` (the default)
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `RECRUITER_FIT_ORIGIN=https://domenicomoschitto.vercel.app` (change for another domain)

Redis stores shared usage counters and a separate anonymous activity history. An atomic operation caps attempts at eight
per ten-minute bucket and ten per UTC day across all function instances. Provider
failures also consume an attempt. Missing credentials or a failed counter service
block generation. Same-origin checks prevent browser calls from other sites; they
are not bot authentication. The shared cap limits automated usage as well. Counters
expire automatically. No descriptions or results are written to Redis.

Run `npm test` and `npm run build`. Use `vercel dev` to exercise the complete public
site/functions locally; the older Node preview remains available for isolated testing.
The live API must also be checked after configuring production secrets and deployment.

Employment evidence is synchronised from the current role introductions and bullets in `index.html` on every build by `scripts/sync-role-evidence.mjs`. Stable evidence IDs are preserved. Other records remain in the publication snapshot.
