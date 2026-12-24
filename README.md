# Citizen Learning Trials

**Start here: https://amogh-code.github.io/citizen-learning-trials/** ([what it does](https://amogh-code.github.io/citizen-learning-trials/product.html), [why](https://amogh-code.github.io/citizen-learning-trials/about.html), [how it’s made](https://amogh-code.github.io/citizen-learning-trials/made.html))

![A lamp-lit sheet covered in moths](pictures/sheet.jpg)

Learn eight kinds of moth, find out which way of studying worked for you, then run the trial yourself.

1. **You are the volunteer.** Four kinds come one at a time, four come mixed up. Name sixteen new moths, guess which way worked, and see where you land.
2. **Six trials, each with one thing wrong.** People choosing sides, too few moths, unequal minutes, stopping when it looks good, betting instead, and the ones who went home.
3. **Your own trial.** Six real study methods. Light four lamps, run it, and compare with published reviews.

## Is it right?

`node --test` checks it:

| Check | Result wanted |
|---|---|
| Pretend crowd against Kornell and Bjork (2008) | 35% and 61% right, 78 in 100 better mixed, each within 3 points |
| Fair trial of a method that does nothing | "works" 1 time in 20 |
| Stopping when it looks good, 100 pairs | fooled more than 1 time in 5 |
| Betting purse, 1,000 looks | fooled at most 1 time in 20 |
| t values | match printed tables |

The crowd is tuned to that study, so the match shows the model works as meant. It is not new evidence.

## Run it

No build step and nothing to install.

```
npx http-server -p 8123 .
```

| File | What it does |
|---|---|
| `js/moth.js` | Draws a moth from wing measurements |
| `js/learner.js` | The memory model behind the pretend crowd |
| `js/world.js` | Pretend volunteers and trials |
| `js/stats.js` | Welch's test, the betting purse, honest ranges |
| `js/stage.js` | Sheet, lamp, cord and flight |
| `js/hero.js`, `js/lab.js`, `js/bench.js` | The three sheets on `play.html` |
| `index.html`, `product.html`, `about.html`, `made.html` | The four pages, each with its own script in `js/`; `site.css` is their look and `js/site.js` the lamp menu |
| `tools/pictures.mjs` | Plays the tool and takes every screenshot |
| `tools/pages.mjs` | Uses every page at seven sizes |
| `tools/stamp.mjs` | Puts a version on every script address; run `npm run stamp` before publishing |
| `js/keep.js`, `js/card.js` | What this browser remembers, and the sheet you save |

## Limits

- Nobody has tested whether playing this helps anyone study better.
- Answers stay in the browser. Nothing is collected, so this is not yet a real study.
- The trial volunteers are pretend, and the silly methods are made up.
- The bench uses the average from each review as the truth. Your class may differ.

Code is MIT. The Anek Latin font is under the SIL Open Font License (`fonts/OFL.txt`).

Built by Amogh Sai Krishnan. [All my cool projects](https://amogh-code.github.io/)
