# 25 days

note to self.

## add a day
edit `days.js`, add an object for that day, push. only add a day on its own day, the repo is public.
then bump the `?v=1` on `config.js`, `days.js` and `app.js` in `index.html` (v=2, v=3...) so she doesn't see a stale copy for ten minutes.

types: text, song, photo, coupon, dothis, wrapped, audio, finale (day 25 only).
- text: `body` is a string or an array of paragraphs. add `typing: true` for the typing effect, `sig: false` to leave my name off the bottom
- song: `title`, `artist`, `media` = link, `body` = why
- photo: `media` = `images/whatever.jpg`, `body` = caption
- coupon: `title` is what it's good for
- dothis: `body` is the prompt
- audio: `media` = voice note, `.m4a` or `.mp3` only. iphone voice memos are fine, `.webm` / `.ogg` won't play on safari
- ask: `questions` = `[{ q, options: [...] }]` or `{ q, text: true }`. she taps, then a button opens a text to me with her answers (`SMS_TO` in `config.js`)
- capsule: she writes a note and seals it with wax. stays shut till day 25, then the finale reads it back. put what i wrote back in `reply` on the day 25 entry
- finale: `body` is an array of paragraphs for the long letter. don't push this one before the 25th

day 1 is the "open me first" letter. the wrapped slides i had planned for day 1 are saved in `later/` (git-ignored) if i want them for another day.

letters shrink their text to fit the card so she doesn't have to scroll on a phone. a really long one (day 25) bottoms out at a small size and then scrolls.

songs end up on the record player, coupons in the stockings, dothis and voice notes on the phone, once she opens that day.

the picture: `tile` (0-23) is which piece a day shows. leave it off and it uses `TILE_ORDER` in `config.js`. that order puts the faces last, so if the photo changes, look at it and redo the array.
day 25 has no piece. opening it shows the whole picture with no gaps, then the letter.

## testing
- `?day=12` pretends it's day 12 (an hour after it opened)
- `?day=25` everything open
- `?reset` clears what's saved. together: `?day=5&reset`
- `?day=` keeps its own saved stuff so it can't mess up the real one

a new day shows up at 6am america/chicago, not midnight (`UNLOCK_TZ` and `UNLOCK_HOUR` in `config.js`).
set `SEE_YOU_DATE` in `config.js` when i know the date. until then the chip counts the presents left.

## photos
originals are in `photos/`, which is git-ignored. only put resized copies in `images/`, with the location data stripped (phone photos have gps in them).
the frame picture is `images/us.jpg`, 3:2 crop. lowercase names, relative paths, no leading slash. github pages cares about all of that.
there's no og:image on purpose, it would show the picture in the link preview.

## putting it online
```
git push -u origin main
```
then github > repo > settings > pages > deploy from a branch > `main` / `/ (root)`. it ends up at https://arths17.github.io/december-andie-yashu/
the repo is public, so look at `images/` before pushing.

she can add it to her home screen (share > add to home screen) and it opens full screen.
