/* Terminal. Add a command by adding a function to `commands`. Return text to print it. */
{
  const out = $('term-out'), input = $('term-in'), past = [];
  let at = 0;
  const print = (text, cls = '') => { out.append(el('div', { className: cls, textContent: text })); $('term').scrollTop = 1e9; };

  const files = {
    'about.txt': () => bioText,
    'links.txt': () => links.map(l => l.label + '  ' + l.url).join('\n'),
    'projects.txt': () => projects.map(p => p.title + ' [' + p.status + ']\n  ' + p.description).join('\n\n'),
    'tab.txt': () => 'name:   Tab\njob:    site mascot\nlikes:  windows, sitting on them\ngood at: ping, when she can be bothered',
    'melissa': () => "cat: melissa: it looked back at you",
  };
  posts.forEach(p => { files['blog/' + p.slug + '.txt'] = () => p.title + '\n' + longDate(p.date) + '\n\n' + p.body; });

  const appFor = name => Object.keys(apps).find(id => id === name || apps[id].label.replace(' ', '') === name || apps[id].label === name);

  const fortunes = [
    'You will find the thing you lost. It will be in the first place you looked.',
    'A great opportunity is coming. It will want a cover letter.',
    'Back up your files. No reason.',
    'Someone is thinking about you. They want their charger back.',
    'Today is a good day to close some tabs.',
    'You will soon be asked to accept cookies.',
    'The answer is yes, but not to that question.',
    'Turn it off and on again. This applies more widely than you think.',
  ];

  const commands = {
    help: () => `ls            list files
cat FILE      read one
open APP      ${Object.keys(apps).filter(id => !apps[id].hidden).join(', ')}
play, pause, next
wallpaper     ${Object.keys(wallpapers).join(', ')}
neofetch      show off
clear, date, echo, history, whoami, exit

There are others.`,
    ls: () => Object.keys(files).join('\n'),
    cat: name => !name ? (setCat(true), 'here she is. her name is Tab.') : files[name] ? files[name]() : `cat: ${name}: no such file`,
    open: (...name) => { name = name.join(' '); const id = appFor(name); if (!id) return `open: can't find "${name}"`; openApp(id); },
    play: () => { deck.play(); return 'playing: ' + deck.song.title; },
    pause: () => { deck.pause(); return 'paused'; },
    next: () => { deck.go(1); return 'playing: ' + deck.song.title; },
    wallpaper: name => setWallpaper(name) ? 'done' : 'try: ' + Object.keys(wallpapers).join(', '),
    whoami: () => "guest. but you're doing really well",
    date: () => new Date().toString(),
    echo: (...words) => words.join(' '),
    history: () => past.map((c, i) => String(i + 1).padStart(3) + '  ' + c).join('\n'),
    clear: () => out.replaceChildren(),
    exit: () => closeWindow('terminal'),
    neofetch: () => {
      print(`   ._________.    guest@jonix
   |  o   o  |    -----------
   |   \\_/   |    OS:      ${site.os}
   |_________|    Shell:   mostly held together
   |_______=_|    Screen:  ${innerWidth}x${innerHeight}
    /_______\\     Uptime:  ${clockTime(performance.now() / 1000)}
                  Theme:   ${document.documentElement.dataset.accent}
                  Packages: 0
                  Cats:    1`, 'hi');
    },
    sudo: () => 'guest is not in the sudoers file. this incident will be mentioned at dinner.',
    rm: (...a) => { if (a.join(' ').includes('-rf')) { setTimeout(triggerBSOD, 900); return 'rm: ok. you asked.'; } return "rm: let's not"; },
    vim: () => "you're in vim now. there is no way out.\n\n(just kidding. it isn't installed.)",
    make: (...a) => a.join(' ') === 'me a sandwich' ? 'make it yourself.' : 'make: *** no rule to make target. no rules at all, really.',
    cd: () => "you're already where you need to be",
    pwd: () => '/home/guest',
    secrets: () => { $('secrets').classList.add('on'); },
    melissa: () => triggerMelissa(),
    snake: () => { openApp('snake'); },
    hello: () => 'hello',
    tab: () => (setCat(true), callTab(), ['mrrp', 'she heard you. she is thinking about it.', 'on her way'][Math.floor(Math.random() * 3)]),
    fact: () => { load('today').then(() => print(factOfTheDay())); },
    weather: () => { openApp('today'); },
    pet: () => { openApp('pet'); return petReport(); },
    screensaver: () => { setTimeout(startSaver, 300); },
    flip: () => Math.random() < .5 ? 'heads' : 'tails',
    fortune: () => fortunes[Math.floor(Math.random() * fortunes.length)],
    cowsay: (...words) => { const t = words.join(' ') || 'moo'; const bar = '-'.repeat(t.length + 2); return ` ${bar}\n< ${t} >\n ${bar}\n    \\  ^__^\n     \\ (oo)\\_______\n       (__)\\       )\\/\\\n           ||----w |\n           ||     ||`; },
  };

  function run(line) {
    print('guest@jonix:~$ ' + line, 'cmd');
    const [name, ...args] = line.trim().split(/\s+/);
    if (!name) return;
    past.push(line); at = past.length;
    const command = Object.hasOwn(commands, name.toLowerCase()) && commands[name.toLowerCase()];
    const reply = command ? command(...args) : `${name}: command not found. try help`;
    if (typeof reply === 'string') print(reply);
  }
  $('term-form').onsubmit = e => { e.preventDefault(); const line = input.value; input.value = ''; run(line); };
  input.onkeydown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = past[at] || '';
    }
    if (e.key === 'Tab' && input.value) {       // finish file, app and command names
      e.preventDefault();
      const words = input.value.split(' '), stub = words.pop();
      const options = words.length ? [...Object.keys(files), ...Object.keys(apps), ...Object.keys(wallpapers)] : Object.keys(commands);
      const hit = options.find(o => o.startsWith(stub));
      if (hit) input.value = [...words, hit].join(' ');
    }
  };
  $('term').onclick = () => { if (!String(getSelection())) input.focus(); };
  onOpen.terminal = () => { if (!isPhone()) input.focus(); };
  setMenus('terminal', { File: [['Clear', commands.clear], close('terminal')], Help: [['List commands', () => run('help')]] });
  print(`${site.os}\nType help to get started.\n\n`, 'hi');
}
