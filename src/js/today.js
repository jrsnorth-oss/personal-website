/* Today: the date, a fact, on this day, and the weather. Nothing here is fetched
   until somebody opens the window. Add facts to the end of the list. */
{
  const facts = [
    "Wombat poo is cube-shaped.",
    "Octopuses have three hearts.",
    "Teaching at Oxford started before the Aztecs founded their capital.",
    "Scotland's national animal is the unicorn.",
    "A day on Venus is longer than its year.",
    "Sharks have been around longer than trees.",
    "Botanically, a banana is a berry and a strawberry isn't.",
    "The first webcam was pointed at a coffee pot in Cambridge, so people could see if it was empty.",
    "The dot over an i is called a tittle.",
    "The Eiffel Tower gets about 15 cm taller in summer.",
    "Cleopatra lived closer to the Moon landing than to the building of the Great Pyramid.",
    "A group of flamingos is called a flamboyance.",
    "Nintendo started in 1889, making playing cards.",
    "The shortest war on record lasted under an hour, between Britain and Zanzibar in 1896.",
    "The first computer mouse had a wooden case.",
    "Sea otters sometimes hold paws while they sleep, so they don't drift apart.",
    "Some of the ashes of the man who designed the Pringles tube are buried in a Pringles tube.",
    "Hawaii drifts a few centimetres closer to Japan every year.",
    "Saturn is less dense than water.",
    "Cows have best friends, and are calmer when they're together.",
    "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch has 58 letters.",
    "You can take four letters off the end of 'queue' and still say it the same way.",
    "The first farmed carrots were purple and yellow.",
    "More than half of the London Underground is above ground.",
    "There's no Q in the name of any US state.",
    "Lego makes more tyres each year than any tyre company.",
    "Big Ben is the bell, not the tower.",
    "The cigarette lighter was invented before the friction match.",
    "Crows remember the faces of people who've been unkind to them.",
    "In 1947, engineers at Harvard found a moth in their computer and taped it into the logbook.",
    "Australia is wider than the Moon.",
    "London's first traffic light went up in 1868. It ran on gas, and exploded within weeks.",
    "Apples float because about a quarter of an apple is air.",
    "The fax machine was patented before the telephone.",
    "Britain's first speeding fine was in 1896, for doing 8 miles an hour.",
    "Sloths can hold their breath for longer than dolphins.",
    "Butterflies taste with their feet.",
    "Brian Eno wrote the Windows 95 startup sound. He did it on a Mac.",
    "The people who made the first Macintosh signed the inside of its case.",
    "Comic Sans was inspired by the speech bubbles in a program with a cartoon dog.",
    "The first .com address was symbolics.com, registered in 1985.",
    "The first big banner advert on the web ran in 1994.",
    "Male Adélie penguins win partners over with pebbles.",
    "Neptune has only gone round the Sun once since it was discovered.",
    "Astronauts say space smells a bit like burnt steak.",
    "There's a cash machine in Vatican City with instructions in Latin.",
    "The Moon moves nearly 4 cm further away every year.",
    "Bluetooth is named after a Viking king, Harald Bluetooth.",
    "Junk email is called spam because of a Monty Python sketch.",
    "Wi-Fi doesn't stand for anything.",
    "The ampersand used to be counted as the 27th letter of the alphabet.",
    "You can type 'typewriter' using only the top row of letters.",
  ];
  const now = () => new Date();
  // Steps through the list in a jumbled order, the same for everyone on the same day
  window.factOfTheDay = () => { const d = now(), day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; return facts[day * 23 % facts.length]; };

  // Fahrenheit for people in the US, going by time zone. Plenty of browsers outside it are set to US English
  const zoneNow = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const inUS = /^(America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Menominee|Indiana\/.*|Kentucky\/.*|North_Dakota\/.*|Indianapolis|Louisville)|Pacific\/Honolulu|US\/.*)$/.test(zoneNow);
  const unit = () => store.get('unit') || (inUS ? 'F' : 'C');
  const kinds = [[0, 'sun', 'Clear'], [1, 'part', 'Mostly clear'], [2, 'part', 'Some cloud'], [3, 'cloud', 'Cloudy'], [48, 'fog', 'Foggy'], [57, 'rain', 'Drizzle'], [67, 'rain', 'Rain'], [77, 'snow', 'Snow'], [82, 'rain', 'Showers'], [86, 'snow', 'Snow showers'], [99, 'storm', 'Thunderstorms']];
  const kind = code => kinds.find(([top]) => code <= top) || kinds[3];
  const cloud = c => `<path d="M9 23q-5 0-5-4.500t5-4.500q1-5.500 6.500-5.500 5 0 6.300 5Q28 13.500 28 18.300 28 23 23 23z" fill="${c}"/>`;
  const art = {
    sun: '<circle cx="16" cy="16" r="6.500" fill="#ffd98a"/><path d="M16 3v3.500M16 25.500V29M3 16h3.500M25.500 16H29M6.800 6.800l2.500 2.500M22.700 22.700l2.500 2.500M25.200 6.800l-2.500 2.500M9.300 22.700l-2.500 2.500"/>',
    moon: '<path d="M20 5a11.500 11.500 0 1 0 7 15.500A9.500 9.500 0 0 1 20 5z" fill="#d3b0ea"/>',
    part: '<circle cx="21" cy="10" r="5.500" fill="#ffd98a"/>' + cloud('#fff'), cloud: cloud('#dcd2e4'),
    fog: cloud('#e9e3e8') + '<path d="M6 26.500h14M11 29.500h15"/>', rain: cloud('#c9bfe0') + '<path d="M10 26l-1.500 3.500M16 26l-1.500 3.500M22 26l-1.500 3.500" stroke="#2f86c4"/>',
    snow: cloud('#fff') + '<path d="M10 27.500h.1M16 29h.1M22 27.500h.1" stroke="#2f86c4" stroke-width="3"/>', storm: cloud('#a396ab') + '<path d="M17 20l-4 5h4l-2 5" stroke="#d98a00" stroke-width="2"/>',
  };
  const picture = (name, size) => el('span', { className: 'sky', innerHTML: `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="#3b1f5c" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round">${art[name]}</svg>` });
  const box = $('today-weather'), note = text => box.replaceChildren(el('p', { className: 'date', textContent: text }));

  async function ask(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout?.(9000) });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }
  async function find(name, zone) {
    const { results = [] } = await ask('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&name=' + encodeURIComponent(name));
    const r = results.find(x => x.timezone === zone) || results[0];
    return r && { name: r.name, lat: r.latitude, lon: r.longitude };
  }
  let turn = 0, last = null;
  async function show(getPlace, remember) {
    const mine = ++turn;
    note('Looking out of the window...');
    try {
      const place = await getPlace();
      if (mine !== turn) return;
      if (!place) return note("Couldn't find that one. Check the spelling, or try somewhere bigger nearby.");
      last = place;
      const w = await ask(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat.toFixed(2)}&longitude=${place.lon.toFixed(2)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=4&wind_speed_unit=mph${unit() === 'F' ? '&temperature_unit=fahrenheit' : ''}`);
      if (mine !== turn) return;
      if (remember) store.set('place', JSON.stringify(place));
      const c = w.current, d = w.daily, [, look, words] = kind(c.weather_code), deg = n => Math.round(n) + '°';
      box.replaceChildren(
        el('div', { className: 'now' }, picture(look === 'sun' && !c.is_day ? 'moon' : look, 84), el('div', {}, el('b', { textContent: deg(c.temperature_2m) + unit() }), el('span', { textContent: `${words} ${place.name === 'you' ? 'near you' : 'in ' + place.name}` }), el('small', { textContent: `Feels like ${deg(c.apparent_temperature)}, wind ${Math.round(c.wind_speed_10m)} mph` }))),
        el('div', { className: 'next' }, ...d.time.map((day, i) => el('div', {}, el('span', { textContent: i ? new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today' }), picture(kind(d.weather_code[i])[1], 38), el('span', { textContent: `${deg(d.temperature_2m_max[i])} / ${deg(d.temperature_2m_min[i])}` }), el('small', { textContent: `${d.precipitation_probability_max[i] ?? 0}% rain` })))));
      seen = Date.now();
    } catch { if (mine === turn) note("The weather didn't load. You could try an actual window."); }
  }

  // First guess is the big city in your time zone, so nobody gets a permission pop-up
  const saved = () => { try { const p = JSON.parse(store.get('place')); return p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && typeof p.name === 'string' ? p : null; } catch { return null; } };
  function home() {
    const place = saved(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (place) return show(async () => place);
    if (!zone.includes('/') || zone.startsWith('Etc/')) return note('Type a town to see its weather.');
    show(() => find(zone.split('/').pop().replace(/_/g, ' '), zone));
  }
  $('today-form').onsubmit = e => { e.preventDefault(); const name = $('today-place').value.trim(); $('today-place').value = ''; if (name) show(() => find(name), true); };
  $('today-near').onclick = () => {
    if (!navigator.geolocation) return note("Your browser won't say where you are. Type a town instead.");
    note('Waiting for your browser to say where you are...');
    navigator.geolocation.getCurrentPosition(p => show(async () => ({ name: 'you', lat: p.coords.latitude, lon: p.coords.longitude }), true), () => note('No problem. Type a town instead.'), { timeout: 10000, maximumAge: 3600000 });
  };

  // On this day, from Wikipedia. History's mostly wars and disasters, so
  // anything grim is dropped and the cheerful stuff goes to the front.
  const grim = /kill|dead|death|\bdie[ds]?\b|dying|murder|massacre|\bwars?\b|warfare|battle|bomb|attack|terror|assassin|execut(ed|ion)|hang(ed|ing)|crash|disaster|earthquake|tsunami|flood|wildfire|explo[ds]|shoot|\bshot\b|\bgun|troops|army|armies|military|militant|militia|rebel|revolt|uprising|invad|invasion|siege|nazi|holocaust|genocide|slave|suicide|\brap(e|ed|ist)\b|abuse|assault|hostage|hijack|kidnap|abduct|coup|\briot|epidemic|pandemic|plague|famine|victim|injur|wound|\bsank\b|sunk|sinking|wreck|missile|nuclear|atomic|conquer|surrender|persecut|convicted|prison|arrest|racis|segregat|apartheid|lynch|burned|collaps|spill|weapon|captur|occupied|occupation|overthr|depos|exile/i;
  const fun = /film|movie|music|song|album|opera|symphony|ballet|theatre|theater|\bplay\b|novel|book|comic|cartoon|television|radio|broadcast|computer|software|website|internet|video game|telephone|invent|patent|photograph|space|moon|mars|comet|planet|telescope|orbit|fly|flight|balloon|aircraft|mountain|summit|polar|discover|fossil|species|animal|monkey|\bcats?\b|\bdogs?\b|zoo|museum|bridge|tunnel|railway|tallest|longest|first|record|olympic|football|cricket|tennis|chess|marathon|cup\b/gi;
  const dull = /president|minister|government|parliament|congress|senat|election|treaty|constitution|court|\blaw\b|\bact\b|party|republic|king|queen|emperor|bishop|pope/gi;
  function choose(items) {
    const about = e => [e.text, ...(e.pages || []).map(p => p.normalizedtitle + ' ' + (p.description || ''))].join(' ');
    return items.filter(e => e.text && e.year && !grim.test(about(e)))
      .map(e => ({ e, score: (e.text.match(fun) || []).length * 2 - (e.text.match(dull) || []).length * 3 - e.text.length / 200 }))
      .sort((a, b) => b.score - a.score)[0]?.e;
  }
  let shown = '';
  async function history() {
    const d = now(), date = [d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('/');
    if (shown === date) return;
    let pick = null;
    try { const kept = JSON.parse(store.get('history')); if (kept.date === date && kept.v === 2) pick = kept; } catch { /* nothing kept from today */ }
    if (!pick) {
      try {
        const e = choose((await ask('https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/' + date)).selected || []);
        if (!e) return;
        // Link to the article that's most about this: the most specific title that isn't just where it happened
        const isPlace = p => p.normalizedtitle.includes(',') || /^(capital|city|town|township|village|country|state|county|region|province|continent|island)\b/i.test(p.description || '');
        const page = [...e.pages || []].sort((a, b) => isPlace(a) - isPlace(b) || b.normalizedtitle.length - a.normalizedtitle.length)[0];
        pick = { v: 2, date, year: e.year, text: e.text.replace(/\s*\([^()]*pictured[^()]*\)/g, ''), link: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(page?.title || d.toLocaleDateString('en-GB', { month: 'long' }) + '_' + d.getDate()) };
        store.set('history', JSON.stringify(pick));
      } catch { return; }          // no internet, no history
    }
    const year = pick.year < 0 ? -pick.year + ' BC' : pick.year;
    $('today-history').querySelector('p').replaceChildren(el('b', { textContent: year + ': ' }), pick.text + ' ', outside({ href: pick.link, textContent: 'Read more' }));
    $('today-history').hidden = false; shown = date;
  }

  let seen = 0;
  onOpen.today = () => {
    $('today-date').textContent = now().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('today-fact').textContent = factOfTheDay();
    history();
    if (Date.now() - seen > 1800000) home();
  };
  const use = u => () => { store.set('unit', u); if (last) show(async () => last); };
  setMenus('today', { File: [close('today')], Units: [['Celsius', use('C')], ['Fahrenheit', use('F')]] });
}
