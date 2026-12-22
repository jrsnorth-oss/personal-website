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
  description: 'A small desktop computer that lives in a browser tab. Music that writes itself, a paint program, a terminal and some writing.',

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
  { title: 'Food Court, 2am', artist: 'Jonix', bpm: 72, bars: 40, drums: true,
    chords: [[53,57,60,64,67], [52,55,59,62,67], [50,53,57,60,64], [55,59,62,65,69]] },
  { title: 'Dial-up Weather', artist: 'Jonix', bpm: 58, bars: 32, drums: false,
    chords: [[49,53,56,60,63], [46,49,53,56,60], [42,46,49,53,56], [44,48,51,54,58]] },
  { title: 'Escalator to Nowhere', artist: 'Jonix', bpm: 84, bars: 48, drums: true,
    chords: [[57,60,64,67,71], [50,54,57,60,64], [55,59,62,66,69], [48,52,55,59,62]] },
  { title: 'It Is Now Safe to Turn Off', artist: 'Jonix', bpm: 64, bars: 32, drums: true,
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
    description: 'A desktop operating system in a browser tab. Plain HTML, CSS and JavaScript, no frameworks.',
    status: 'Live',
    url: 'https://github.com/jrsnorth-oss/personal-website',
  },
  {
    icon: 'music',
    title: 'Tape Deck',
    description: 'Four lo-fi tracks with no recordings behind them. Your browser plays the chords live and improvises the tune, so it comes out different every time.',
    status: 'Live',
    opens: 'music',
  },
  {
    icon: 'paint',
    title: 'Paint',
    description: 'Eight tools, sixteen colours. Hang whatever you make on the desktop as the wallpaper.',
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
    title: 'Why my website is a fake computer',
    slug: 'fake-computer',
    date: '2026-12-22',
    body: `Most personal websites have a big photo, a paragraph about being curious, and a grid of cards. I wanted one you could poke around in.

So this one's a computer. The windows drag, the bin has something in it, and there's a file on the desktop called melissa that you shouldn't open.

It started out looking like Windows 95. Navy title bars, battleship grey, the lot. It worked, but it looked like everyone else's Windows 95 joke. Late-nineties Macs and Linux desktops were odder and prettier, so it went that way instead: platinum, lavender, pink, and nothing ending in .exe.

The first version was one enormous HTML file. Day two was mostly spent finding out why none of the windows would drag. The code was looking for a window called one thing and the page had named it another.

There's still no framework. It's HTML, CSS and JavaScript, the way you'd have done it at the time, except the time didn't have a browser that could improvise lo-fi.

If you find something broken, tell me. There's a contact app.`,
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

const bioText = `Hi. I'm Jonathan.

I make things, and I find it hard to do just one kind of thing. This is where some of them live.

Have a poke around. Double-click an icon, or tap it if you're on a phone. The Tape Deck makes music, Paint does what you'd expect, and the terminal knows more commands than it lets on. The cat's called Tab. She lives here.

If something here is broken, that's probably on purpose. Probably.`;


/* Lets the site build read this file too. Leave this bit alone. */
if (typeof module !== 'undefined') {
  module.exports = { site, tracks, projects, links, blogPosts, guestbook, bioText };
}
