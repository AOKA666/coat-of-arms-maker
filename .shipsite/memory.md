# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-12-26 · Production D1 shipsite_events holds one stray probe row (name route_probe_check, props {"probe":"1"}, 2026-12-26T07:13:51) written by an earlier test that posted straight to the production endpoint. — why: Probes and tests must never reach the production record; deleting a production row needs owner consent (card cns_3bac83f80d9c886cbeeea62d), so it was left for the owner rather than removed by the agent. (from run_ba905552-703)

## Lessons
- 2026-12-23 · Coat of Arms Maker design: field/button edges on the parchment card must be #7d6c3f (≥3:1); arrival state shows the default crest labelled "Default design" with download group not-ready until the visitor changes any choi — why: render_draft on / measured 1.6:1 control edges, a clipped placeholder, and download buttons enabled before input as blocking findings; fixes are now in the contract's components and first_screen_brief. (from run_20d05b52-d52-design)
