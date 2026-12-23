# MMM-KidsClock

A [MagicMirror²](https://magicmirror.builders) module that teaches kids to read an analog clock, using the current time.

- The short hand and the hour are orange. The long hand and the minutes are green.
- Every number shows its minutes and the math, like `10 min` and `2 × 5` beside the 2.
- The time is written in digits and in words, in the same colors.
- Two short explanations say how to read each hand. They change every minute.

It needs no API key, network or `npm install`.

## Installation

On the mirror:

```bash
cd ~/MagicMirror/modules
git clone https://github.com/wlans/MMM-KidsClock.git
```

Add the entry below to the modules list in `config/config.js`, and restart MagicMirror.

```js
{
    module: "MMM-KidsClock",
    position: "middle_center",
    config: {
        size: 480
    }
}
```

| Option | Default | |
| --- | --- | --- |
| `size` | `480` | Width in pixels. Everything scales with it. |
| `moveUp` | `0` | Moves the clock up this many pixels. A negative number moves it down. |
| `showDigital` | `true` | `3:20`. Set to `false` when they are ready to read the clock without it. |
| `showWords` | `true` | `20 minutes past 3` |
| `showExplanation` | `true` | How to read each hand. |
| `explanationPosition` | `"right"` | `"right"` of the digital time, or `"below"` it. |
| `showMultiplication` | `true` | `4 × 5` beside the 4. `false` shows only the minutes. |
| `hourColor`, `minuteColor` | `#F0997B`, `#5DCAA5` | Six-digit colors. |
| `simulatedTime` | `null` | Shows one time and stays there, like `"15:20"`. |

## Preview and tests

Open `examples/preview.html` in a browser to see it without MagicMirror. Add `?simulatedTime=15:20` to see another time.

```bash
npm test
```
