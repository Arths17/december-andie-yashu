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
  {"day": 5, "type": "text", "title": "ok, confession", "body": ["yashu. you're getting a whole pile of these at once.", "so grab a blanket. some are memories, some are games, some you can cash in later.", "go in order. no skipping. i'll know."], "typing": true},
  {"day": 6, "type": "photo", "title": "the giant drink", "media": "images/mall-drink.jpg", "body": "july 30, grapevine mall. i asked, you said yes. still can't believe it.", "hearts": true},
  {"day": 7, "type": "dothis", "title": "scavenger hunt: round 1", "body": ["find the mugs and tap them until you've read every line.", "then send me a picture of your drink. a big one, for old times."]},
  {"day": 8, "type": "song", "title": "green lights", "artist": "tate mcrae", "body": ["you posted me with this for hoco. matching green, song about green.", "i'm not saying it's fate, but."]},
  {"day": 9, "type": "photo", "title": "the sign", "media": "images/proposal-sign.jpg", "body": "the fountain, aug 20. i was trying so hard to act normal. then you said yes. thank god.", "hearts": true},
  {"day": 10, "type": "coupon", "title": "carnations, for ms carnation", "body": ["good for real ones, from me, in your hands."]},
  {"day": 11, "type": "wrapped", "title": "us, wrapped", "body": [{"kind": "days"}, {"top": "where it started", "big": "grapevine mall", "bottom": "you, me, one huge drink."}, {"top": "favorite moment", "big": "hoco", "bottom": "you covered my whole face. still the cutest thing."}, {"top": "tongue out in our photos", "big": "a lot", "bottom": "i'm not mad."}, {"top": "chance i'd pick you again", "count": 100, "bottom": "percent. obviously."}]},
  {"day": 12, "type": "photo", "title": "hoco", "media": "images/hoco.jpg", "body": "sep 26. matching green, and you covering my whole face for no reason.", "hearts": true},
  {"day": 13, "type": "coupon", "title": "one spin", "body": ["next time you run at me, i pick you up and spin you. this is your ticket."]},
  {"day": 14, "type": "ask", "title": "pop quiz", "body": ["no wrong answers. okay, maybe one."], "questions": [{"q": "where did i ask you out", "options": ["grapevine mall", "the library", "the fountain"]}, {"q": "who's more possessive", "options": ["me", "you", "we're a matching set"]}, {"q": "f1 driver we don't argue about", "text": true}]},
  {"day": 15, "type": "coupon", "title": "one f1 yap session", "body": ["we start on max verstappen (du du du du du du) and end up wherever. no time limit."]},
  {"day": 16, "type": "song", "title": "miss possessive", "artist": "tate mcrae", "body": ["my song. you're kind of possessive too. matching set."]},
  {"day": 17, "type": "dothis", "title": "scavenger hunt: round 2", "body": ["tap the fire. keep tapping. more than is reasonable.", "there's something in there for you."]},
  {"day": 18, "type": "coupon", "title": "one tams story", "body": ["tell me one. any one. i'll be dying laughing by minute five."]},
  {"day": 19, "type": "photo", "title": "library date no. 2", "media": "images/library.jpg", "body": "you fell asleep on me and i did not move. obviously.", "hearts": true},
  {"day": 20, "type": "ask", "title": "your turn to tell me", "body": ["i've been doing all the talking."], "questions": [{"q": "your favorite moment of us", "text": true}, {"q": "one thing you like about you", "text": true}]},
  {"day": 21, "type": "song", "title": "just keep watching", "artist": "tate mcrae", "body": ["you love f1, you love tate. basically made for you."]},
  {"day": 22, "type": "text", "title": "in case today was bad", "body": ["you listen to me yap whenever i need it. your turn.", "call me. i've got you."]},
  {"day": 23, "type": "text", "title": "since july 30", "body": ["mall, library, fountain, hoco, you asleep on my shoulder. i replay all of it.", "i'd like a lot more."], "typing": true},
  {"day": 24, "type": "text", "title": "christmas eve", "body": ["go to sleep, yashu. there's one more waiting for you in the morning."], "typing": true}
];
