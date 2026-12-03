# Maple Lane Market Tycoon

A build-your-own street market tycoon game, made for the
[make.fun best tycoon game bounty](https://make.fun/bounty/best-tycoon-game-20261203-0400).

You inherit a bare lane with nine empty pitches and $520. Open stalls, keep
the shoppers smiling, hire help, and end each day with a profit report.

## How to play

- **Build:** pick a stall in the right-hand menu (keys `1`–`5`), then click
  an empty pitch. Five stalls: Lemonade Stand ($60), Flower Cart ($120),
  Sunny Bakery ($250), Toy Shop ($420) and Starlight Cinema ($750).
- **Manage:** click a stall you own to upgrade it (up to level 4) or sell it
  for half its build cost.
- **Staff:** hire a Cashier (faster service), a Promoter (more visitors) or
  a Cleaner (happier visitors). Each costs a daily wage.
- **Days:** a day runs 75 seconds, from 8:00 to 20:00. Press `N` or the
  **End Day** button any time to close up early. The market report shows
  sales, upkeep, wages, rent and profit, then the next day begins.
- **Goal:** grow total sales to $5,000. Watch the mood meter — unhappy
  shoppers walk away and tell their friends.
- **Keys:** `1`–`5` pick a stall, `Space` pause, `N` end day, `F` fast
  forward, `M` mute, `Esc` deselect, `Enter` start / next day.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no libraries — plain static files and
canvas drawing, with sounds synthesized live through WebAudio.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
