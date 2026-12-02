// put new days in here, one object each. only add a day when its day comes.
// types: text, song, photo, coupon, dothis, wrapped, audio, finale (day 25)
// tile = piece of the picture (0-23). leave it off and it uses TILE_ORDER in config.js.
// media = song link / photo path / voice note path (.m4a or .mp3)

var DAYS = [
  {
    day: 1,
    type: "wrapped",
    title: "our 2026 wrapped",
    media: null,
    // each slide: kind "days" (computed), or top / big / bottom text
    // EDIT all of these, they're just my first try
    body: [
      { kind: "days" },
      { top: "tate corner", big: "tate mcrae", bottom: "you know why. i think of you every time she comes on." },
      { top: "inside joke of the year", big: "ms carnation", bottom: "my notes about you were titled that. it stuck." },
      { top: "favorite memory", big: "library, no. 2", bottom: "you fell asleep on my shoulder and i did not move for an hour." },
      { top: "thing i'm grateful for", big: "you listen to me yap", bottom: "even about stuff you don't care about. thank you for that." },
      { kind: "last", big: "25 days.", bottom: "here we go." }
    ]
  }
];
