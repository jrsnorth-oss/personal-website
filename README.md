# jrsnorth.com

A desktop computer in a browser tab. Plain HTML, CSS and JavaScript. Eleventy puts the pieces together and Netlify publishes whatever lands on `main`.

## Run it

```
npm install
npm start
```

Then open http://localhost:8080.

## Change the content

Everything you'd normally edit is in **`src/js/content.js`**: bio, projects, links, blog posts and tracks. One edit updates the desktop, the blog pages, `/plain/` and the RSS feed.

| I want to... | Do this |
|---|---|
| Use my own background | Save it in `src/img/`, put the filename in `wallpaper` at the top of `content.js` |
| Write a post | Add to `blogPosts`. It gets its own page at `/blog/your-slug/` |
| Hide a post | Add `draft: true` |
| Put a guestbook message up | They arrive by email as 'Guestbook entry'. Copy it into `guestbook` |
| Add my own music | MP3 in `src/audio/`, then `{ title, artist, src: 'audio/name.mp3' }` in `tracks` |
| Change the domain | `url` at the top of `content.js` |
| Swap an icon | `src/_includes/icons.svg`, one `<symbol>` each |

## Keeping it light

Only `content.js`, `desktop.js` and `extras.js` load with the page. Each app's script is fetched the first time somebody opens it: see `needs` in the list at the top of `desktop.js`.

## Where things are

```
src/index.html          the desktop
src/_includes/          one file per window, plus icons and overlays
src/pages/              blog post pages, plain version, feed, sitemap, 404
src/css/style.css       desktop styles, colours at the top
src/js/desktop.js       windows, menus, taskbar, wallpaper
src/js/music.js         the tape deck
src/js/beats.js  paint.js  terminal.js  today.js
src/js/snake.js  mines.js  solitaire.js  arcade.js (bricks and ping)
src/js/screensaver.js  cat.js
src/js/extras.js        easter eggs and first load
```

Fonts are Jersey 15 and VT323, both under the SIL Open Font Licence (`src/fonts/LICENCES.txt`).
