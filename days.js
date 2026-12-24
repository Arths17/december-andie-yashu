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
  {"day": 5, "type": "text", "title": "ok, confession", "typing": true, "body": ["yashu. you're getting a whole pile of these at once.", "so grab a blanket. some talk, some play, some you can cash in later.", "go in order. no skipping. i'll know."]},
  {"day": 6, "type": "coupon", "title": "one long hug", "body": "no time limit. you decide when it's over."},
  {"day": 7, "type": "dothis", "title": "scavenger hunt: round 1", "body": ["find the mugs in the room and tap them until you've read every line.", "then send me a picture of your drink so it's a date."]},
  {"day": 8, "type": "text", "title": "hoco", "body": "out of everything, hoco is my favorite moment. i still think about it.", "typing": true},
  {"day": 9, "type": "coupon", "title": "my hoodie, again", "body": "you can borrow it. we both know what borrow means."},
  {"day": 10, "type": "dothis", "title": "for the record player", "body": "you gave me housewife. give me one more, one that makes you think of us."},
  {"day": 11, "type": "wrapped", "title": "us, wrapped", "body": [{"kind": "days"}, {"top": "favorite moment", "big": "hoco", "bottom": "not even close."}, {"top": "official record player song", "big": "housewife", "bottom": "your pick. good pick."}, {"top": "chance i'd choose you again", "count": 100, "bottom": "percent. obviously."}]},
  {"day": 12, "type": "coupon", "title": "movie night", "body": "you pick the movie. i won't complain, even if it's bad."},
  {"day": 13, "type": "text", "title": "halfway", "body": "look at the picture on the wall, yashu. that's us showing up a little more every day."},
  {"day": 14, "type": "ask", "title": "pop quiz", "body": ["no wrong answers. okay, maybe one."], "questions": [{"q": "best night in", "options": ["movie", "music and talking"]}, {"q": "who's cuter", "options": ["me", "you", "you're right, me"]}, {"q": "what should we do first when i see you", "text": true}]},
  {"day": 15, "type": "coupon", "title": "snack run", "body": "name the snack. i'll get it."},
  {"day": 16, "type": "text", "title": "things i like", "body": "your face. the one you make when i'm around, especially."},
  {"day": 17, "type": "dothis", "title": "scavenger hunt: round 2", "body": ["tap the fire. keep tapping. more than is reasonable.", "there's something in there for you."]},
  {"day": 18, "type": "coupon", "title": "one date, your pick", "body": "anywhere you want to go. you plan it or i will."},
  {"day": 19, "type": "text", "title": "in case today was bad", "body": "go tap the mugs. then come tell me about it, i'm on your side."},
  {"day": 20, "type": "ask", "title": "your turn to tell me", "body": ["i told you mine."], "questions": [{"q": "your favorite moment from hoco", "text": true}, {"q": "one thing you like about you", "text": true}]},
  {"day": 21, "type": "coupon", "title": "win one argument", "body": "any argument. use it wisely."},
  {"day": 22, "type": "text", "title": "almost", "body": "almost christmas. i know you've been shaking the stockings."},
  {"day": 23, "type": "text", "title": "since july 30", "body": "of everything since july 30, i'm really glad it's you.", "typing": true},
  {"day": 24, "type": "text", "title": "christmas eve", "body": "go to sleep, yashu. there's one more waiting for you in the morning.", "typing": true}
];
