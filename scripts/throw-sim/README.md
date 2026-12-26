# Throwing darts in the computer

Asked by the owner on 23 Dec 2026: does it really help to have the weight at the front when you hold a dart at the front, or is that just a rule? So nothing here knows that rule. `throw.c` is a rigid dart, a hand on its arc, springy fingertips that open one by one, gravity, and the force of the air on the flight.

    python3 check.py                        the flight against 225 filmed throws
    python3 balance.py 120 160 out.npz      120 throwers, 7 balances, 3 places, 2-4 fingers (18 minutes)
    python3 summary.py out.npz              what comes out, with 95% intervals

## Is the flight right?

James & Potts (2018, Sports Engineering) filmed 225 throws of one dart. It wobbled once every 2.16 m (± 0.35), with a damping of 0.11 (± 0.05). Here: 2.46 m and 0.14. Smaller time steps change the height at the board by 0.03 mm at most.

## Who throws

Everybody throws with the grip they say they have, two fingers at the front included. Throwers are drawn from wide ranges and kept only if they can throw with that very grip: hardly a dart tumbles, most land within a hand's breadth, and the nose drops about as fast as in the filmed throws. The first version picked them with three fingers in the middle and then made them hold it at the front with two; it found that nobody could, which said something about the test and not about people.

Two fingers at the front take more skill here: 1 in 38 made-up throwers manages, against 1 in 4 in the middle. Those who do let go more evenly (0.9 ms against 1.2), pinch a little harder and take the finger off before the thumb.

## What comes out (120 throwers per grip, 160 throws per dart, 48 mm barrel of 23 g)

Barrel balance at 47% of its length against 53%, a shift of 3 mm. Minus is steadier with the weight forward; the share is how many throwers that holds for. The 95% intervals leave out zero except for the height with three fingers at the front.

| Held with | at the | height at the board | angle in the board |
| --------- | ------ | ------------------- | ------------------ |
| 2 fingers | front  | +4.6% (35%)         | -6.2° (83%)        |
| 2 fingers | middle | -3.7% (78%)         | -1.9° (92%)        |
| 2 fingers | back   | -8.4% (92%)         | +1.0° (9%)         |
| 3 fingers | front  | -1.1% (57%)         | -0.9° (91%)        |
| 3 fingers | middle | -2.6% (83%)         | -0.7° (96%)        |
| 3 fingers | back   | -2.8% (81%)         | -0.4° (90%)        |
| 4 fingers | front  | -0.9% (78%)         | -0.5° (97%)        |
| 4 fingers | middle | -0.7% (68%)         | -0.6° (98%)        |
| 4 fingers | back   | -0.8% (77%)         | -0.5° (99%)        |

- Front hold, front weight: real, and most of all with two fingers. There a dart with its balance at 44% goes in with a spread of 8°, at 56% with 36°. In height it costs about a millimetre and a half on a spread of 33.
- With three and four fingers weight forward is a little steadier in the middle and at the back too. Nothing prefers a balanced barrel there; the difference is about a millimetre.
- Two fingers at the back is the one grip where weight at the back sends the dart in straighter, by 1°. It lands less evenly.
- Balance matters more the fewer fingers there are.

## What it can't say

Only up and down, not sideways. How soft fingertips are, how hard people pinch and how unevenly they let go are drawn from wide ranges, because nobody measured them for darts. What feels good isn't in it. James & Potts measured the balance of their dart about 6 mm further forward than a parts list says; the balances tried here cover most of that difference.
