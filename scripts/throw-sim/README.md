# Throwing darts in the computer

Asked by the owner on 23 Dec 2026: does it really help to have the weight at the front when you hold a dart at the front, or is that just a rule? So nothing here knows that rule. `throw.c` is a rigid dart, a hand on its arc, springy fingertips that open one by one, gravity, and the force of the air on the flight.

    python3 check.py                        the flight against 225 filmed throws
    python3 balance.py 120 200 out.npz      120 throwers, 7 balances, 3 places, 2-4 fingers (13 minutes)
    python3 summary.py out.npz              what comes out, with 95% intervals
    python3 reach.py 60 20                  how far from the balance point two fingers can hold a dart

## Is the flight right?

James & Potts (2018, Sports Engineering) filmed 225 throws of one dart. It wobbled once every 2.16 m (± 0.35), with a damping of 0.11 (± 0.05). Here: 2.46 m and 0.14. Smaller time steps change the height at the board by 0.03 mm at most.

## What comes out (120 throwers, 200 throws each, 48 mm barrel of 23 g)

Barrel balance at 47% of its length against 53%, a shift of 3 mm. Minus is steadier with the weight forward; the share is how many throwers that holds for.

| Held with | at the   | height at the board | angle in the board |
| --------- | -------- | ------------------- | ------------------ |
| 3 fingers | front    | -1.0% (57%)         | -1.2° (96%)        |
| 3 fingers | middle   | -2.3% (78%)         | -0.7° (96%)        |
| 3 fingers | back     | -2.5% (82%)         | -0.4° (84%)        |
| 4 fingers | anywhere | -0.3 to -0.6%       | -0.5° (98%)        |
| 2 fingers | middle   | -2.9% (72%)         | -2.2° (96%)        |

- With three or four fingers weight forward is a little steadier wherever you hold the dart. The flight then sits further behind the balance point and straightens the dart sooner.
- A front holder gains most in how straight the dart goes in, but not in where it lands.
- Nothing prefers a balanced barrel for the middle, or a rear-weighted one for a three-finger grip at the back.
- It is small. The whole spread is about 38 mm, so 3 mm of balance is worth about 1 mm, and by their photos front-weighted darts in our catalogue differ from balanced ones by 0.4 mm.
- Two fingers at the front or the back: most throwers here can't keep the dart from turning in the hand, so those two rows say nothing about balance.

## Two fingers

How many throws go wrong (the dart is more than 45° off its path in the air), with an ordinary pinch of 1.5 to 6 N. Pinching harder makes it worse, not better.

| mm from the balance point | 0   | 2   | 4   | 6   | 8   | 10  | 12  |
| ------------------------- | --- | --- | --- | --- | --- | --- | --- |
| two fingers, to the front | 1%  | 0%  | 8%  | 25% | 44% | 59% | 72% |
| two fingers, to the back  | 1%  | 4%  | 12% | 17% | 33% | 46% | 59% |
| three fingers, at worst   | 1%  | 1%  | 3%  | 4%  | 4%  | 6%  | 13% |

At the front or the back of a barrel two fingers are 10 mm off. So the site holds a dart in the middle for everyone who throws with two (`holdable` in `packages/engine/src/hold.ts`).

## What it can't say

Only up and down, not sideways. How soft fingertips are, how hard people pinch and how unevenly they let go are drawn from wide ranges, because nobody measured them for darts; throwers are kept only if their spread and the turn at release look like real people's. What feels good isn't in it. James & Potts measured the balance of their dart about 6 mm further forward than a parts list says; the balances tried here cover most of that difference.
