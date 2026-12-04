// stuff i might want to change. after editing this or days.js, bump the ?v= in index.html

var CONFIG = {
  SMS_TO: "+12144752637", // optional: my number like "+15551234567". blank = she picks me from her contacts
  // formspree (or similar) url that emails me her time capsule note when she seals it, e.g. "https://formspree.io/f/xxxxxxxx"
  // blank = only the "send a copy" text button works
  CAPSULE_ENDPOINT: "https://formspree.io/f/xyejgdjb",
  HER_NAME: "Yashu", // EDIT
  MY_NAME: "Andie",  // EDIT

  TOGETHER_SINCE: "2026-07-30",

  // day 1 starts at UNLOCK_HOUR in UNLOCK_TZ, day 2 a day later, etc
  START_DATE: "2026-12-01",
  UNLOCK_TZ: "America/Chicago",
  UNLOCK_HOUR: 6,

  // null = chip counts the presents left (till dec 25)
  // set it like "2027-01-14" (or "2027-01-14T18:30") and it counts down to that instead
  SEE_YOU_DATE: null,

  // 3:2 crop, relative path, lowercase
  PHOTO: "images/us.jpg",

  // which piece of the picture each day shows. day 1 = first number, day 24 = last.
  // pieces are numbered 0-23 left to right, top to bottom (0 top left, 5 top right, 18 bottom left).
  // for the current photo: wall / body / hair first, faces last (6 7 8 9 12 13 14 15 are the faces)
  // if you swap the photo, look at it again and redo this
  TILE_ORDER: [5, 4, 11, 10, 17, 16, 23, 22, 21, 20, 19, 18, 3, 2, 1, 0, 12, 13, 14, 15, 6, 7, 8, 9]
};
