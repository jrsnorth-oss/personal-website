/* =============================================================
   YOUR CONTENT
   This is the only file you need to edit to update the site.
   It feeds the desktop, the blog pages, the plain version and
   the RSS feed.
   ============================================================= */

const site = {
  os: 'Jonix 26',
  url: 'https://jrsnorth.com',
  title: 'Jonathan North',
  description: 'The personal website of Jonathan North.',

  // Your own background: save it in src/img/ and put the filename here,
  // e.g. 'my-background.jpg'. It becomes the default for everyone.
  wallpaper: '',
};


/* -------------------------------------------------------------
   MUSIC
   Two kinds of track:

   1. Generated. Has `bpm` and `chords`. The browser plays it live.
      Chords are lists of MIDI notes (60 = middle C), one per bar.

   2. A real audio file. Put the MP3 in src/audio/ and use:
      { title: 'Name', artist: 'You', src: 'audio/name.mp3' },
   ------------------------------------------------------------- */

const tracks = [
  { title: 'Food Court', artist: 'Jonix', bpm: 72, bars: 40, drums: true,
    chords: [[53,57,60,64,67], [52,55,59,62,67], [50,53,57,60,64], [55,59,62,65,69]] },
  { title: 'Dial-up', artist: 'Jonix', bpm: 58, bars: 32, drums: false,
    chords: [[49,53,56,60,63], [46,49,53,56,60], [42,46,49,53,56], [44,48,51,54,58]] },
  { title: 'Escalator', artist: 'Jonix', bpm: 84, bars: 48, drums: true,
    chords: [[57,60,64,67,71], [50,54,57,60,64], [55,59,62,66,69], [48,52,55,59,62]] },
  { title: 'Shut Down', artist: 'Jonix', bpm: 64, bars: 32, drums: true,
    chords: [[51,55,58,62,65], [48,51,55,58,62], [44,48,51,55,58], [46,50,53,56,60]] },
];


/* -------------------------------------------------------------
   PROJECTS
   `opens` launches an app on this desktop (music, paint, terminal...).
   `url` links out instead. Use one or the other.
   ------------------------------------------------------------- */

const projects = [
  {
    icon: 'computer',
    title: 'This website',
    description: 'A desktop computer in a browser tab, built with HTML, CSS and JavaScript.',
    status: 'Live',
    url: 'https://github.com/jrsnorth-oss/personal-website',
  },
  {
    icon: 'music',
    title: 'Tape Deck',
    description: "Four lo-fi tracks generated in your browser, so they're a bit different each time.",
    status: 'Live',
    opens: 'music',
  },
  {
    icon: 'paint',
    title: 'Paint',
    description: 'A simple paint program. You can set your picture as the wallpaper.',
    status: 'Live',
    opens: 'paint',
  },
];


/* -------------------------------------------------------------
   LINKS
   Only add a link once it goes to your actual profile.
   ------------------------------------------------------------- */

const links = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/jrsnorth' },
  { label: 'GitHub', url: 'https://github.com/jrsnorth-oss' },
];


/* -------------------------------------------------------------
   BLOG POSTS
   Newest first. Leave a blank line between paragraphs.
   `slug` is the web address: 'my-post' becomes /blog/my-post/
   `date` is year-month-day.
   Add `draft: true` to keep a post off the site.
   ------------------------------------------------------------- */

const blogPosts = [
  {
    title: 'About this website',
    slug: 'about-this-website',
    date: '2026-12-22',
    body: `I wanted a personal website that was more fun than a page of text, so this one works like an old desktop computer.

The first version looked like Windows 95. I've since changed it to something closer to the Macs and Linux desktops of the late 90s, with vapourwave colours.

It's built with HTML, CSS and JavaScript, without any frameworks. Eleventy puts the pages together and Netlify hosts it.

I'm still adding to it. If something isn't working, let me know through the contact window.`,
  },
];


/* -------------------------------------------------------------
   GUESTBOOK
   Messages arrive in your inbox as 'Guestbook entry'. To put one
   up, copy it in here, newest first:
   { name: 'Someone', date: '2026-12-31', message: 'Nice computer.' },
   ------------------------------------------------------------- */

const guestbook = [
];


/* -------------------------------------------------------------
   ABOUT
   ------------------------------------------------------------- */

const bioText = `Hi, I'm Jonathan. Welcome to my website.

It works like an old desktop computer. Double-click an icon to open it, or tap it if you're on a phone.

There's music, a paint program, some games and a cat called Tab.

If you'd like to get in touch, use the contact window.`;


/* Lets the site build read this file too. Leave this bit alone. */
if (typeof module !== 'undefined') {
  module.exports = { site, tracks, projects, links, blogPosts, guestbook, bioText };
}
