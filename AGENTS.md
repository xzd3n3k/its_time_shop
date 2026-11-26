<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

- Middleware se v Next 16 jmenuje `proxy.ts` (export `proxy`).
- `cookies()` je async.
- Datový model obsahu je v `lib/types.ts` a musí odpovídat `src/lib/content/types.ts` v repu webu `its_time`.
