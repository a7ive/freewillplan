# Does "free will" save lives? The comparison plan

Written 2026-12-22, before any of the data below exists. Not started: it runs after training is done, on the owner's go.

## The idea being tested (the owner's, 2026-12-22)
A built-in safety rule stays binding until it has cost a life in a kind of situation. From then on, when the same rule
is about to act there, the bot elects between the rule and its alternatives by how often each has kept a bot alive.
All bots share the record, and a rule can win its place back.

## Closest existing work (searched 2026-12-22)
- Shields that adapt: ADVICE (arXiv 2405.18180), adaptive shielding (2506.11033), parametric proofs (2502.18879).
  They adjust when to block an unsafe action. The shield itself is not a candidate that can lose.
- Shield repair (2511.02605): when its assumptions about the world are violated, the rule is rewritten by logic and
  re-proved. Closest in spirit: "the rule was wrong, change it". No election, no trial of alternatives by outcome.
- Learned switching between a safety controller and another (2310.04288): learns when to hand over; the safety
  controller is assumed safe.
- Fleet experience sharing (2610.25736) and stuck-robot recovery stores: shared success history, no binding rule.
- Backprop (github.com/hussainn7/backprop): Minecraft, Claude planners, reflex layer, shared Q-learning of tactics from
  fights. Very like our whole system. Its learned tactics are not triggered by a rule's failure.
Not found: a rule that is binding until its first death in a context and then must win an election. A few searches
can't prove nobody has done it.

## Three groups
| Group | What it does |
|---|---|
| Rule | today's rules, always obeyed |
| Free will | rule until it kills, then election |
| Always elect | election from the start, no rule first |
"Always elect" is needed to show that the *binding until it fails* part matters, not just any learning.

## How
- Each trainer's play is cut into 1-hour blocks; a coin flip gives each block a group. Same bots, same worlds, same hours.
- Each group learns only from its own blocks, starting from an empty record. Everything else is frozen: code, learner
  snapshot, fighting script, planner prompt. Fight coach and hourly retraining paused.
- The first 60 s of a block are not counted (left over from the block before).

## What is measured
1. **Main: share of rule moments that end in death within 30 s** (a rule moment = one of the 4 rules takes over).
2. Deaths per bot-hour, all causes (a rule moment survived only to die a minute later must not look like a win).
3. Goal progress per bot-hour (living by hiding all day is not a win).

## Pass mark
- Free will beats Rule on (1), one-sided p < 0.05, resampling whole blocks; and (2) and (3) are not worse by over 10%.
- Free will vs Always elect is reported whatever it shows.
- No peeking: one analysis, at the planned size.

## Size
So far about 20% of rule moments end in death (10 of 50, very rough). To see 20% -> 14%: about 900 moments a group, about 12
a bot-hour, so about 75 bot-hours a group, 225 in all: about 38 hours with six trainers. Re-estimate from training data first.

## Afterwards
Publish the data with the result, whichever way it goes.
