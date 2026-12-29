# AI-RAG Workspace Design Tokens
- Light Mode: Canvas `#FAFAFA`, Sidebar `#F4F4F5`, Surface `#FFFFFF`, Hairline Border `1px solid #E4E4E7`, Ink `#111113`, Muted `#52525B`
- Dark Mode (Matte Engineering): Canvas `#09090B`, Sidebar `#0D0D10`, Surface `#111113`, Elevated `#18181B`, Border `1px solid #27272A`, Ink `#FAFAFA`, Muted `#A1A1AA`
- Primary Accent (Strict 90-8-2): Deep Cobalt `#2563EB` (Dark: `#3B82F6`) for active tabs, citations, and chart bars. High-contrast monochrome buttons: `#111113` (Light) / `#FAFAFA` (Dark).
- Semantic Colors: Emerald `#059669` / `#10B981` for high similarity score (`>= 0.85`), Amber `#D97706` for medium relevance (`0.65–0.84`).
- Strictly Forbidden: Purple/violet/indigo gradients, neon cyan glow, sparkle icons (`✨`), radial spotlight pills inside sidebars.
- Typography: Plus Jakarta Sans (UI & prose) + JetBrains Mono (similarity scores, token counts, latency, chunk IDs, citations `[1]`, keyboard hints `⌘K` / `ESC`). Apply `tabular-nums` to all metrics.