// stuff i might want to change. after editing this or days.js, bump the ?v= in index.html

var CONFIG = {
  SMS_TO: "+12144752637", // optional: my number like "+15551234567". blank = she picks me from her contacts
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
  // for the current photo: shirt / couch / hair first, faces last (1 3 7 8 9 13 are the faces)
  // if you swap the photo, look at it again and redo this
  TILE_ORDER: [18, 5, 21, 12, 23, 4, 16, 20, 0, 22, 11, 17, 15, 6, 19, 10, 14, 2, 13, 1, 3, 7, 9, 8]
};
