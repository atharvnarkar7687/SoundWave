const cover = "/covers/default-cover.jpg";

const localSongs = [
  {
    slug: "closer",
    title: "Closer",
    artist: "The Chainsmokers",
    album: "Demo Library",
    genre: "Electropop",
    year: 2016,
    url: "/songs/Closer.mp3",
    cover,
    duration: 244,
    isPlayable: true,
    sourceType: "local",
    popularity: 88
  },
  {
    slug: "karan",
    title: "Karan",
    artist: "Local Collection",
    album: "Demo Library",
    genre: "Indie",
    year: 2024,
    url: "/songs/karan.mp3",
    cover,
    duration: 214,
    isPlayable: true,
    sourceType: "local",
    popularity: 62
  },
  {
    slug: "king",
    title: "King",
    artist: "Local Collection",
    album: "Demo Library",
    genre: "Pop",
    year: 2024,
    url: "/songs/King.mp3",
    cover,
    duration: 159,
    isPlayable: true,
    sourceType: "local",
    popularity: 64
  },
  {
    slug: "russian-bandana",
    title: "Russian Bandana",
    artist: "Dhanda Nyoliwala",
    album: "Demo Library",
    genre: "Hip-Hop",
    year: 2024,
    url: "/songs/Russian%20Bandana%20-%20Dhanda%20Nyoliwala(MixJio.In).mp3",
    cover,
    duration: 303,
    isPlayable: true,
    sourceType: "local",
    popularity: 71
  },
  {
    slug: "wishes",
    title: "Wishes",
    artist: "Local Collection",
    album: "Demo Library",
    genre: "Pop",
    year: 2024,
    url: "/songs/Wishes.mp3",
    cover,
    duration: 327,
    isPlayable: true,
    sourceType: "local",
    popularity: 66
  },
  {
    slug: "we-rollin",
    title: "WE ROLLIN",
    artist: "Local Collection",
    album: "Uploaded Tracks",
    genre: "Punjabi",
    year: 2024,
    url: "/songs/WE%20ROLLIN%20-%20WE%20ROLLIN%20(320%20kbps).mp3",
    cover,
    duration: 199,
    isPlayable: true,
    sourceType: "local",
    popularity: 78
  },
  {
    slug: "baba-ji",
    title: "Baba Ji",
    artist: "Local Collection",
    album: "Uploaded Tracks",
    genre: "Punjabi",
    year: 2024,
    url: "/songs/Baba%20Ji%20-%20Baba%20Ji%20(320%20kbps).mp3",
    cover,
    duration: 198,
    isPlayable: true,
    sourceType: "local",
    popularity: 77
  },
  {
    slug: "sheesha",
    title: "Sheesha",
    artist: "Local Collection",
    album: "Uploaded Tracks",
    genre: "Punjabi",
    year: 2024,
    url: "/songs/Sheesha%20(Aakhya%20Mai%20Aakh%20Ghali%20Jo%20Bairan)%20-%20Sheesha%20(Aakhya%20Mai%20Aakh%20Ghali%20Jo%20Bairan)%20(320%20kbps).mp3",
    cover,
    duration: 196,
    isPlayable: true,
    sourceType: "local",
    popularity: 76
  },
  {
    slug: "bairan",
    title: "Bairan",
    artist: "Local Collection",
    album: "Uploaded Tracks",
    genre: "Punjabi",
    year: 2024,
    url: "/songs/Bairan%20-%20Bairan%20(320%20kbps).mp3",
    cover,
    duration: 151,
    isPlayable: true,
    sourceType: "local",
    popularity: 75
  }
];

const catalogByArtist = [
  {
    artist: "Taylor Swift",
    genre: "Pop",
    titles: [
      "Anti-Hero", "Cruel Summer", "Blank Space", "Style", "Shake It Off",
      "Cardigan", "Willow", "Lavender Haze", "Fortnight", "Love Story"
    ]
  },
  {
    artist: "The Weeknd",
    genre: "R&B",
    titles: [
      "Blinding Lights", "Save Your Tears", "Starboy", "The Hills", "Can't Feel My Face",
      "Die For You", "Take My Breath", "Heartless", "Out of Time", "Less Than Zero"
    ]
  },
  {
    artist: "Ariana Grande",
    genre: "Pop",
    titles: [
      "Positions", "7 Rings", "Thank U, Next", "Into You", "No Tears Left To Cry",
      "Yes, And?", "We Can't Be Friends", "God Is a Woman", "One Last Time", "Problem"
    ]
  },
  {
    artist: "Ed Sheeran",
    genre: "Singer-Songwriter",
    titles: [
      "Shape of You", "Perfect", "Bad Habits", "Shivers", "Thinking Out Loud",
      "Photograph", "Castle on the Hill", "Eyes Closed", "Galway Girl", "Sing"
    ]
  },
  {
    artist: "Dua Lipa",
    genre: "Dance Pop",
    titles: [
      "Levitating", "Don't Start Now", "Houdini", "Training Season", "Physical",
      "New Rules", "Break My Heart", "Hallucinate", "Love Again", "Illusion"
    ]
  },
  {
    artist: "Drake",
    genre: "Hip-Hop",
    titles: [
      "God's Plan", "Hotline Bling", "One Dance", "Passionfruit", "Nice For What",
      "In My Feelings", "Toosie Slide", "Search & Rescue", "First Person Shooter", "Rich Flex"
    ]
  },
  {
    artist: "Billie Eilish",
    genre: "Alternative Pop",
    titles: [
      "Bad Guy", "Birds of a Feather", "Happier Than Ever", "Ocean Eyes", "Therefore I Am",
      "Lunch", "Everything I Wanted", "Lovely", "When the Party's Over", "Chihiro"
    ]
  },
  {
    artist: "Post Malone",
    genre: "Pop Rap",
    titles: [
      "Circles", "Sunflower", "Rockstar", "Chemical", "I Had Some Help",
      "Congratulations", "Better Now", "Wow.", "Psycho", "Enough Is Enough"
    ]
  },
  {
    artist: "SZA",
    genre: "R&B",
    titles: [
      "Kill Bill", "Snooze", "Good Days", "Saturn", "Nobody Gets Me",
      "Broken Clocks", "The Weekend", "Shirt", "Drew Barrymore", "I Hate U"
    ]
  },
  {
    artist: "Bruno Mars",
    genre: "Funk Pop",
    titles: [
      "Uptown Funk", "That's What I Like", "Just the Way You Are", "Locked Out of Heaven",
      "24K Magic", "When I Was Your Man", "Treasure", "Grenade", "Finesse", "Talking to the Moon"
    ]
  }
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const catalogSongs = catalogByArtist.flatMap((group, artistIndex) =>
  group.titles.map((title, songIndex) => ({
    slug: `${slugify(group.artist)}-${slugify(title)}`,
    title,
    artist: group.artist,
    album: "Licensed Catalog",
    genre: group.genre,
    year: 2014 + ((artistIndex + songIndex) % 11),
    url: "",
    cover,
    duration: 165 + ((artistIndex * 17 + songIndex * 13) % 140),
    isPlayable: false,
    sourceType: "catalog",
    popularity: 97 - ((artistIndex * 3 + songIndex) % 28)
  }))
);

export const demoSongs = [...localSongs, ...catalogSongs];

export const demoPlaylists = [
  {
    slug: "fresh-picks",
    name: "Fresh Picks",
    description: "A sharp mix of energetic tracks from your local library.",
    cover,
    gradient: "from-emerald-400 via-lime-400 to-green-700",
    songs: ["we-rollin", "baba-ji", "closer", "wishes", "king"]
  },
  {
    slug: "uploaded-punjabi-hits",
    name: "Uploaded Punjabi Hits",
    description: "Your newly added local MP3 tracks, ready to play.",
    cover,
    gradient: "from-amber-400 via-rose-500 to-fuchsia-700",
    songs: ["we-rollin", "baba-ji", "sheesha", "bairan"]
  },
  {
    slug: "late-night-drive",
    name: "Late Night Drive",
    description: "Smooth, moody songs for focused listening.",
    cover,
    gradient: "from-fuchsia-500 via-violet-500 to-sky-600",
    songs: ["russian-bandana", "karan", "closer"]
  },
  {
    slug: "global-pop",
    name: "Global Pop Catalog",
    description: "Taylor Swift, The Weeknd, Ariana Grande, Dua Lipa, and more.",
    cover,
    gradient: "from-orange-400 via-rose-500 to-purple-700",
    songs: [
      "we-rollin",
      "baba-ji",
      "taylor-swift-anti-hero",
      "the-weeknd-blinding-lights",
      "ariana-grande-positions",
      "dua-lipa-levitating",
      "ed-sheeran-shape-of-you",
      "billie-eilish-bad-guy"
    ]
  },
  {
    slug: "r-and-b-after-dark",
    name: "R&B After Dark",
    description: "A polished R&B and late-night pop rotation.",
    cover,
    gradient: "from-indigo-500 via-fuchsia-500 to-rose-500",
    songs: [
      "sheesha",
      "bairan",
      "the-weeknd-save-your-tears",
      "sza-kill-bill",
      "the-weeknd-die-for-you",
      "sza-snooze",
      "bruno-mars-that-s-what-i-like"
    ]
  }
];
