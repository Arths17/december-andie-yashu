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
  },
  {"day": 5, "type": "text", "title": "hi yashu", "body": "no big reason for this one. i just like that you're mine."},
  {"day": 6, "type": "coupon", "title": "one long hug", "body": "no time limit. you decide when it's over."},
  {"day": 7, "type": "dothis", "title": "your turn", "body": "send me a picture of whatever you're looking at right now."},
  {"day": 8, "type": "text", "title": "hoco", "body": "out of everything, hoco is my favorite moment. i still think about it.", "typing": true},
  {"day": 9, "type": "coupon", "title": "my hoodie, again", "body": "you can borrow it. we both know what borrow means."},
  {"day": 10, "type": "dothis", "title": "for the record player", "body": "you gave me housewife. give me one more, one that makes you think of us."},
  {"day": 11, "type": "text", "title": "reminder", "body": "you're really pretty. that's it. that's the present."},
  {"day": 12, "type": "coupon", "title": "movie night", "body": "you pick the movie. i won't complain, even if it's bad."},
  {"day": 13, "type": "text", "title": "halfway", "body": "look at the picture on the wall, yashu. that's us showing up a little more every day."},
  {"day": 14, "type": "dothis", "title": "tell me", "body": "what's one thing that made you happy this week?"},
  {"day": 15, "type": "coupon", "title": "snack run", "body": "name the snack. i'll get it."},
  {"day": 16, "type": "text", "title": "things i like", "body": "your face. the one you make when i'm around, especially."},
  {"day": 17, "type": "dothis", "title": "hoco, your side", "body": "what do you remember most from hoco? text me."},
  {"day": 18, "type": "coupon", "title": "one date, your pick", "body": "anywhere you want to go. you plan it or i will."},
  {"day": 19, "type": "text", "title": "in case today was bad", "body": "go tap the mugs. then come tell me about it, i'm on your side."},
  {"day": 20, "type": "dothis", "title": "mirror", "body": "say one nice thing about yourself. then text it to me so i can agree."},
  {"day": 21, "type": "coupon", "title": "win one argument", "body": "any argument. use it wisely."},
  {"day": 22, "type": "text", "title": "almost", "body": "three more days. i know you've been shaking the stockings."},
  {"day": 23, "type": "text", "title": "since july 30", "body": "of everything since july 30, i'm really glad it's you.", "typing": true},
  {"day": 24, "type": "text", "title": "christmas eve", "body": "go to sleep, yashu. there's one more waiting for you in the morning.", "typing": true}
];
