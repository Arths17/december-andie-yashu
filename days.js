// put new days in here, one object each. only add a day when its day comes.
// types: text, song, photo, coupon, dothis, wrapped, audio, finale (day 25)
// tile = piece of the picture (0-23). leave it off and it uses TILE_ORDER in config.js.
// media = song link / photo path / voice note path (.m4a or .mp3)

var DAYS = [
  {
    day: 1,
    type: "text",
    title: "open me first",
    typing: true,
    sig: false, // no name at the bottom, the letter ends on its own
    media: null,
    body: [
      "hi. so i made you a room.",
      "it's not the one i wish i could be in with you, but it's the closest i could get.",
      "there's a present under the tree. a new one shows up every morning at 6, all the way to christmas. you have to open them yourself.",
      "the picture on the wall is blank right now. it fills in a little every time you open a present. i'm not telling you what it is.",
      "a few other things in here do stuff. poke around.",
      "that's day 1. go put a song on and leave this open for a bit.",
      "then text me what you picked."
    ]
  },
  {
    day: 2,
    type: "song",
    title: "housewife",
    artist: "tate mcrae",
    media: "https://open.spotify.com/track/2sFepQNyl1WjpROruP8bJ0",
    body: [
      "you picked this one. it's on the record player now. i've been playing it all day.",
      "that's your present for today. a song, and a piece of the picture on the wall.",
      "now i have a question. what's one thing you want to do together, anything at all? big or tiny, doesn't matter.",
      "and tell me what you'd want to happen on the 25th. i'm asking for a reason."
    ]
  },
  {
    day: 3,
    type: "capsule",
    title: "time capsule",
    body: [
      "!don't forget to wear my hoodie today. it's dec 3rd.",
      "this one's for december 25th. you write it now, seal it, and it stays shut until then.",
      "where do you think we'll be next december? write it to yourself, or to me. anything counts."
    ],
    hint: "next december, i think we'll be..."
  },
  {
    day: 4,
    type: "seal",
    title: "this is your face when i'm around",
    media: "images/day4.jpg",
    hearts: true,
    question: "what's one thing you want to do together?",
    body: ["i noticed. now answer me, and seal it so only i see."],
    hint: "big or tiny, anything at all"
  }
];
