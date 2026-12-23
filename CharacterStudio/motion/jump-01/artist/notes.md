# Vertical jump, directed version

36 cells, 131 ticks at 120 Hz (1.09 s), including 10 and 12 ticks of resting guard.

| Phase | Cells | Ticks | Intent |
| --- | --- | --- | --- |
| Gather | 1-5 | 16 | Hips drop first, hand sweeps back, coat arrives late, short loaded hold |
| Fire | 6-7 | 4 | Hips and head shoot up, arms smear through, toes leave last |
| Rise | 8-12 | 11 | One long line, 1.28x stretch easing to normal, hem dragged down |
| Apex | 13-18 | 23 | Knee tucks, hands and hem float past the body, soles up to 87 px high |
| Fall | 19-23 | 10 | Accelerating drop, legs reach, coat and arms thrown upward |
| Hit | 24-28 | 17 | Soles stop dead, body crashes 33 px lower, coat slams down late |
| Recover | 29-34 | 28 | Legs press up, hands find the guard, small overshoot, hem dies out |

## Method

- jump_source.py bends the five supplied drawings along shared joints on the native grid and picks one palette colour per pixel.
- jump_cells.py is the acting: one line per cell for timing, height, pose, arm and coat lag. Edit it, then run: python -I jump_source.py
- Keys are scaled 1.07-1.14x to match the guard's head size. Both crouches are widened so the soles stay on the guard footprints.
- Arm smears are swept along the real arc between cells.
- preview.html plays jump.png offline. Space pauses, arrows step, Speed gives 1x, 0.5x and 0.25x.

## Limits

- Breakdowns are bent and restacked from the supplied drawings, not repainted by hand. In fast cells the trim, laces and coat lining get rough.
- Cell 25 (crash) has a flat painted shirt area where the swinging arm uncovered it. It shows for 2 ticks.
- The push-off key faces the viewer more than the others, so the body turns slightly between cells 6 and 7 and back at 12 to 13.
- Reviewed as still sheets and measurements, not watched in real time.
