/**
 * AVANEESH PRAMOD — PERSONAL PHOTO WALL & CAMERA ROLL (/play)
 * Uses verified local personal photos & clips inside the repository.
 * To add more photos exported from Apple Photos: drop JPG/JPEG/PNG/WEBP files into
 * `content/intro/` and append an entry to PERSONAL_MEDIA below!
 */

export const PERSONAL_MEDIA = [
  {
    id: "socks-kick",
    type: "image",
    src: "../content/intro/photo-01.jpeg",
    title: "Suit on top. Zero chill on the socks.",
    caption: "Behind the formal portrait—orange claw socks under track lights.",
    tag: "LIFE",
    cat: "life",
    tilt: -2.4
  },
  {
    id: "iron-discipline",
    type: "image",
    src: "../content/intro/photo-03.jpeg",
    title: "Off the clock.",
    caption: "Lifting, resetting, and building consistency outside the terminal.",
    tag: "LIFTING",
    cat: "life",
    tilt: 1.8
  },
  {
    id: "golden-cafe",
    type: "image",
    src: "../content/about/photo.jpeg",
    title: "Golden hour & coffee notes.",
    caption: "Always testing coffee ideas in real cafes instead of leaving them in slides.",
    tag: "COFFEE",
    cat: "life",
    tilt: -1.4
  },
  {
    id: "chrysalis-win",
    type: "image",
    src: "../work/assets/projects/chrysalis-award.jpg",
    title: "Chrysalis · 1st Runners Up",
    caption: "Masters’ Union One Day Challenge podium with the team.",
    tag: "CAMPUS WIN",
    cat: "campus",
    tilt: 2.2
  },
  {
    id: "campus-smile",
    type: "image",
    src: "../content/intro/photo2.jpeg",
    title: "Masters’ Union stairwell.",
    caption: "Between product cases, campus sprints, and venture experiments.",
    tag: "CAMPUS",
    cat: "campus",
    tilt: -1.9
  },
  {
    id: "intro-reel",
    type: "video",
    src: "../content/intro/clip-01.mp4",
    poster: "../content/intro/photo4.jpeg",
    title: "Studio Reel · Clip 01",
    caption: "Personal motion reel from behind the portfolio.",
    tag: "VIDEO REEL",
    cat: "reels",
    tilt: 1.5
  }
];

export const VINYL_RECORDS = [
  {
    id: "mj-chicago",
    artist: "Michael Jackson",
    track: "Chicago",
    src: "../music/michael-jackson/Michael Jackson - Chicago (Official Audio).mp3",
    accent: "#D7AD79"
  },
  {
    id: "queen-loml",
    artist: "Queen",
    track: "Love Of My Life",
    src: "../music/queen/Queen - Love Of My Life [Lyrics].mp3",
    accent: "#FB7185"
  },
  {
    id: "ed-aberfeldy",
    artist: "Ed Sheeran",
    track: "The Hills of Aberfeldy",
    src: "../music/ed-sheeran/Ed Sheeran - The Hills of Aberfeldy [Official Video].mp3",
    accent: "#34D399"
  }
];
