# Build plan — Mill Lane Gossip

## Notes
- COMPILE.C/COMPILE.H/CONFIG.C/H: real scenario compiler ("Little People V1.0", M.K.James, Sept 1994).
- GOSSIP entry = CastNo + Meme + Flag + Char1 + Char2.
- 719 original files (573 .spr, 99 .lbm, .smk videos, .fnt) absent.

## Design (faithful to compiler semantics)
- 3 PLOTs (town affairs), each 4 TASKs with FATHER/SON-style branching
  via choice->next links; KARMA/STATUS/SEASON/SCORE modifiers per choice;
  per-task TIMER with timeout penalty; GOSSIP ticker lines; plot-end
  pass resolution; campaign win after 3 plots.
- Isometric diamond-tile town backdrop with seasonal tint + houses.

## Verify
24 headless smoke checks.
