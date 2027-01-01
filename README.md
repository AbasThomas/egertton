# EGERTTON

Eight letters, eight photographs, eight hand signs. The entrance plays by itself (`src/scenes/opening.ts`): bats land as the word Obokhian, his eyes light up, lightning reveals him. His name is the menu, and his varsity jacket does itself up at the very end.

    npm install
    npm run dev       # local
    npm run build     # type-checks, then writes dist/
    npm run preview

`dist/` is static: drop it on Vercel, Netlify or any host.

## Where things are
- `src/data.ts`: the three listening-room songs, videos, notes, nail positions
- `src/catalogue.json`: songs, dates, links and preview addresses from Apple's public catalogue (1 January 2027). Add a release here and it appears on the yellow rack
- `src/lib/chenille.ts`: the yarn lettering (WebGL2, with a flat fallback)
- `src/lib/player.ts`: one audio player, 30-second Apple previews, refreshes stale addresses
- `src/lib/film.ts`: puts depth and movable light into his photos, using the `*-form.webp` maps
- `src/lib/sleeve.ts`: finds the right cover for any song, and prints a plain sleeve if Apple cannot be reached
- `src/lib/sfx.ts`: every sound effect, generated in code (no audio files)
- `src/lib/candles.ts`: the three candles in the Sound scene
- `src/data.ts` (`shows`): his shows, each with its event page. Copy a block to add one; the crowd spells its `city`
- `src/lib/crowd.ts`, `src/scenes/shows.ts`: the view from the stage
- `src/scenes/menu.ts`: the full-screen menu
- `src/lib/raffia.ts`, `src/lib/bats.ts`: the masquerade and the bats
- `src/lib/player.ts` also exports `pulse`: bass, level and hits read live from whatever is playing. Everything that moves to the music reads it
- `src/scenes/`: one file per letter, plus the entrance and the jacket at the end
- `public/img/`: his photographs and cut-outs, in two sizes

## Before going live
- Make `og:image` in `index.html` an absolute URL on your domain
- Get permission for the photographs, name and cover art; credit the photographers
- Covers and previews load from Apple at run time; nothing is re-hosted
