/* Terminal. Add a command by adding a function to `commands`. Return text to print it. */
{
  const out = $('term-out'), input = $('term-in'), past = [];
  let at = 0;
  const print = (text, cls = '') => { out.append(el('div', { className: cls, textContent: text })); $('term').scrollTop = 1e9; };

  const files = {
    'about.txt': () => bioText,
    'links.txt': () => links.map(l => l.label + '  ' + l.url).join('\n'),
    'projects.txt': () => projects.map(p => p.title + ' [' + p.status + ']\n  ' + p.description).join('\n\n'),
    'melissa': () => "cat: melissa: permission denied",
  };
  posts.forEach(p => { files['blog/' + p.slug + '.txt'] = () => p.title + '\n' + longDate(p.date) + '\n\n' + p.body; });

  const appFor = name => Object.keys(apps).find(id => id === name || apps[id].label.replace(' ', '') === name || apps[id].label === name);

  const commands = {
    help: () => `ls            list files
cat FILE      read one
open APP      ${Object.keys(apps).filter(id => !apps[id].hidden).join(', ')}
play, pause, next
wallpaper     ${Object.keys(wallpapers).join(', ')}
neofetch      show off
clear, date, echo, history, whoami, exit`,
    ls: () => Object.keys(files).join('\n'),
    cat: name => !name ? (setCat(true), 'cat: which file?') : files[name] ? files[name]() : `cat: ${name}: no such file`,
    open: (...name) => { name = name.join(' '); const id = appFor(name); if (!id) return `open: can't find "${name}"`; openApp(id); },
    play: () => { deck.play(); return 'playing: ' + deck.song.title; },
    pause: () => { deck.pause(); return 'paused'; },
    next: () => { deck.go(1); return 'playing: ' + deck.song.title; },
    wallpaper: name => setWallpaper(name) ? 'done' : 'try: ' + Object.keys(wallpapers).join(', '),
    whoami: () => 'guest',
    date: () => new Date().toString(),
    echo: (...words) => words.join(' '),
    history: () => past.map((c, i) => String(i + 1).padStart(3) + '  ' + c).join('\n'),
    clear: () => out.replaceChildren(),
    exit: () => closeWindow('terminal'),
    neofetch: () => {
      print(`   ._________.    guest@jonix
   |  o   o  |    -----------
   |   \\_/   |    OS:      ${site.os}
   |_________|    Shell:   jsh
   |_______=_|    Screen:  ${innerWidth}x${innerHeight}
    /_______\\     Uptime:  ${clockTime(performance.now() / 1000)}
                  Theme:   ${document.documentElement.dataset.accent}`, 'hi');
    },
    sudo: () => 'guest is not in the sudoers file.',
    rm: (...a) => { if (a.join(' ').includes('-rf')) { setTimeout(triggerBSOD, 900); return; } return 'rm: permission denied'; },
    cd: () => '',
    pwd: () => '/home/guest',
    secrets: () => { $('secrets').classList.add('on'); },
    melissa: () => triggerMelissa(),
    snake: () => { openApp('snake'); },
    hello: () => 'hello',
    tab: () => (setCat(true), callTab(), 'mrrp'),
    fact: () => { load('today').then(() => print(factOfTheDay())); },
    weather: () => { openApp('today'); },
    pet: () => { openApp('pet'); return petReport(); },
    screensaver: () => { setTimeout(startSaver, 300); },
    flip: () => Math.random() < .5 ? 'heads' : 'tails',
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
