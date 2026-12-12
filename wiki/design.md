# Design
- Player role: Millbrook's busiest busybody resolving town "affairs."
- 3 plots × 4 tasks: The Baker's Missing Flour, The Mayor's Midlife
  Crisis, The Ghost of Mill Lane.
- Each task: title, narrative text, timer, 2-3 choices.
- Choices apply KARMA (-20..+20), SCORE, SEASON shifts, and emit GOSSIP
  lines; routing follows the father/son branching model.
- Status tier derives from karma: Scandal → Whispered → Noticed →
  Talked About → Town Legend.
- Timeout = forced fail (-3 karma, -25 score). Plot end awards
  200 + max(0,karma)*15 bonus; 3 plots = win.
