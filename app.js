'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true
});
function setTime() {
  const now = new Date();
  $('#time').dateTime = now.toISOString();
  $('#time').textContent = clock.format(now) + ' IST';
}
setTime();
setInterval(setTime, 10000);

const menu = $('.menu-button');
function changeMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#navigation').classList.toggle('open', open);
}
menu.addEventListener('click', e => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  changeMenu(open);
  if (open && e.detail === 0) $('#navigation a').focus();
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) changeMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.mast')) changeMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    changeMenu(false);
    menu.focus();
  }
});

const viewOptions = $$('[data-view]');
function setLayout(mode) {
  $('.projects').classList.toggle('list', mode === 'list');
  for (const option of viewOptions) {
    option.setAttribute('aria-pressed', String(option.dataset.view === mode));
  }
}
try {
  if (localStorage.getItem('ma-work-layout') === 'list') setLayout('list');
} catch { /* The default layout also works without storage. */ }
for (const option of viewOptions) {
  option.addEventListener('click', () => {
    setLayout(option.dataset.view);
    try { localStorage.setItem('ma-work-layout', option.dataset.view); } catch {}
  });
}

const email = $('.contact-line a');
let feedbackTimer;
$('#copy').addEventListener('click', async () => {
  const status = $('#copy-status');
  try {
    await navigator.clipboard.writeText(email.textContent);
    status.textContent = 'Copied to clipboard';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(email);
    status.textContent = 'Email selected. Use Copy to save it.';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { status.textContent = ''; }, 3200);
});

const intro = $('.intro');
const face = $('.face');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
intro.addEventListener('pointermove', event => {
  if (prefersStill.matches || event.pointerType !== 'mouse') return;
  const box = $('.screen').getBoundingClientRect();
  const dx = event.clientX - box.left - box.width / 2;
  const dy = event.clientY - box.top - box.height / 2;
  const distance = Math.max(200, Math.hypot(dx, dy));
  face.style.transform = 'translate(' + 5 * dx / distance + 'px,' + 4 * dy / distance + 'px)';
});
intro.addEventListener('pointerleave', () => { face.style.transform = ''; });

const projects = {
  tracediff: {
    name: 'TraceDiff',
    date: 'September 2026',
    demo: 'https://trace-diff-hosted.net-maaz.workers.dev/',
    summary: 'Two checkout requests follow the same steps. One succeeds and one fails. How do you find the first meaningful change when every request ID is different?',
    decision: 'Skipping the branches that match',
    notes: [
      'I built the engine around a tree of execution events. Before comparing trees, the rules can ignore timestamps, normalize IDs and account for operations that finish in a different order.',
      'A Merkle hash summarizes each branch. When two hashes match, the comparison skips that whole branch. When they differ, it walks down to the changed nodes and reports each one once.',
      'The trade-off is in the rules. Timing can be the bug in a slow request, so the CLI lets you choose which differences to ignore.'
    ],
    tools: 'TypeScript / Bun / AWS Lambda / Step Functions / S3 / DynamoDB',
    setup() {
      $('#filter-noise').addEventListener('change', e => {
        const filtered = e.target.checked;
        for (const row of $$('.noise')) row.hidden = filtered;
        $('#example output').textContent = filtered
          ? 'One meaningful change. The payment returned a server error.'
          : 'Three fields changed. Filter noise to isolate the failed payment.';
      });
    }
  },
  volid: {
    name: 'Volid',
    date: 'May 2026',
    demo: 'https://volid.vercel.app/',
    summary: 'Open a project, change a file and run the development server without installing Node.js. Volid puts the editor, terminal and preview in one browser tab.',
    decision: 'Giving edits two destinations',
    notes: [
      'The editor and the running project need to agree about what is in a file. I connected Monaco to a WebContainer so a keystroke can update the project’s local file system immediately.',
      'A second path saves files to Convex after a pause in typing. That keeps the preview responsive without sending a database write for every character. The trade-off is a short window before the remote copy catches up.',
      'The coding agent runs separately in Inngest. It can search, read and edit files across multiple steps while the editor stays usable.'
    ],
    tools: 'Next.js / TypeScript / WebContainers / Monaco / Convex / Inngest',
    setup() {
      const field = $('.editor input');
      const preview = $('.demo-preview');
      const saved = $('#saved');
      const state = $('#save-state');
      let timer;
      const snapshot = () => {
        saved.textContent = field.value;
        state.textContent = 'In sync';
        state.classList.remove('pending');
      };
      field.addEventListener('input', () => {
        preview.textContent = field.value;
        clearTimeout(timer);
        if (saved.textContent === field.value) return snapshot();
        state.textContent = 'Waiting…';
        state.classList.add('pending');
        timer = setTimeout(snapshot, 1500);
      });
      $('#example button').addEventListener('click', () => {
        clearTimeout(timer);
        preview.textContent = field.value = field.defaultValue;
        snapshot();
        field.select();
      });
      return () => clearTimeout(timer);
    }
  },
  onlydraw: {
    name: 'OnlyDraw',
    date: 'August 2025',
    demo: 'https://only-draw.vercel.app/',
    summary: 'Two people should be able to sketch the same diagram from different parts of a canvas. When one moves a shape, the line attached to it needs to follow.',
    decision: 'Separating the drawing from the view',
    notes: [
      'I used viewport transforms to translate between screen positions and canvas coordinates. This lets each person pan and zoom independently while working on the same shapes.',
      'Connectors snap to anchor points on each shape. The example above recalculates the line as you drag, so you can see the difference between attaching it to a shape and leaving it at a fixed position.',
      'Yjs merges concurrent changes, WebSockets carry them between browsers, and IndexedDB keeps a local copy. Cursor positions travel as temporary presence data.'
    ],
    tools: 'Next.js / TypeScript / Yjs / WebSockets / Rough.js / ELK.js',
    setup: setupDiagram
  }
};

// Keep positions relative to the drawing area as the window changes size.
function setupDiagram() {
  const area = $('.diagram');
  const nodes = $$('.node', area);
  const path = $('path', area);
  const origins = [[.23, .32], [.77, .68]];
  let positions;
  let selected = -1;
  function select(index) {
    selected = index;
    nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
  }
  const bound = (v, min, max) => Math.min(max, Math.max(min, v));

  function paint() {
    const w = area.clientWidth, h = area.clientHeight;
    if (!w || !h) return;
    const half = nodes[0].offsetWidth / 2;
    const [[x1, y1], [x2, y2]] = positions.map(([rx, ry], i) => {
      const x = bound(rx * w, half + 5, w - half - 5);
      const y = bound(ry * h, 27, h - 27);
      nodes[i].style.left = x + 'px';
      nodes[i].style.top = y + 'px';
      return [x, y];
    });
    const mid = (x1 + x2) / 2;
    path.setAttribute('d', ['M', x1, y1, 'C', mid, y1, mid, y2, x2, y2].join(' '));
  }
  function reset() {
    select(-1);
    positions = origins.map(p => p.slice());
    paint();
  }
  function move(i, dx, dy) {
    const node = nodes[i];
    const padding = node.offsetWidth / 2 + 5;
    const x = bound(node.offsetLeft + dx, padding, area.clientWidth - padding);
    const y = bound(node.offsetTop + dy, 27, area.clientHeight - 27);
    const other = nodes[1 - i];
    if (Math.abs(x - other.offsetLeft) < node.offsetWidth + 2 &&
        Math.abs(y - other.offsetTop) < node.offsetHeight + 2) return;
    positions[i] = [x / area.clientWidth, y / area.clientHeight];
    paint();
  }
  area.addEventListener('click', e => {
    if (selected < 0 || e.target.closest('.node')) return;
    const box = area.getBoundingClientRect();
    const node = nodes[selected];
    move(selected, e.clientX - box.left - node.offsetLeft, e.clientY - box.top - node.offsetTop);
    select(-1);
  });
  const keys = {ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10]};
  nodes.forEach((node, i) => {
    let offset;
    let dragged = false;
    node.addEventListener('click', e => {
      if (!dragged || e.detail === 0) select(selected === i ? -1 : i);
    });
    node.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      dragged = false;
      node.setPointerCapture(e.pointerId);
      offset = [e.clientX - node.offsetLeft, e.clientY - node.offsetTop];
    });
    node.addEventListener('pointermove', e => {
      if (!node.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - offset[0] - node.offsetLeft;
      const dy = e.clientY - offset[1] - node.offsetTop;
      if (!dragged && Math.hypot(dx, dy) < 4) return;
      dragged = true;
      select(-1);
      move(i, dx, dy);
    });
    node.addEventListener('keydown', e => {
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      move(i, ...keys[e.key]);
    });
  });
  $('.example-head button').addEventListener('click', reset);
  reset();
  const observer = new ResizeObserver(paint);
  observer.observe(area);
  return () => observer.disconnect();
}

const detail = $('#detail');
const terminal = $('#terminal');
const projectIds = Object.keys(projects);
let tearDown;
function showProject(id) {
  const project = projects[id];
  const next = projectIds[(projectIds.indexOf(id) + 1) % projectIds.length];
  if (terminal.open) terminal.close();
  tearDown?.();
  $('#project-date').textContent = project.date;
  $('#project-name').textContent = project.name;
  $('.summary').textContent = project.summary;
  $('#live').href = project.demo;
  $('#source').href = 'https://github.com/marsyg/' + project.name;
  $('#decision').textContent = project.decision;
  $('#notes').replaceChildren(...project.notes.map(text => {
    const note = document.createElement('p');
    note.textContent = text;
    return note;
  }));
  $('#tools').textContent = project.tools;
  $('#example').replaceChildren($('#' + id + '-example').content.cloneNode(true));
  $('#next').href = '#' + next;
  $('#next').textContent = 'Next project — ' + projects[next].name;
  if (!detail.open) detail.showModal();
  tearDown = project.setup();
  detail.scrollTop = 0;
  $('.dismiss', detail).focus({preventScroll: true});
}

// One history entry per visit to the projects, even when using Next.
function navigateProject(id) {
  if (detail.open) history.replaceState(history.state, '', '#' + id);
  else history.pushState({fromPortfolio: true}, '', '#' + id);
  showProject(id);
}
for (const link of $$('.project, #next')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    navigateProject(link.hash.slice(1));
  });
}
function syncProject() {
  const id = location.hash.slice(1);
  if (Object.hasOwn(projects, id)) showProject(id);
  else if (detail.open) detail.close();
}
window.addEventListener('hashchange', syncProject);
syncProject();
detail.addEventListener('close', () => {
  tearDown?.();
  tearDown = null;
  if (!Object.hasOwn(projects, location.hash.slice(1))) return;
  if (history.state?.fromPortfolio) history.back();
  else {
    history.replaceState(null, '', '#work');
    $('#work').scrollIntoView();
  }
});
for (const modal of [detail, terminal]) {
  $('.dismiss', modal).addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    const bounds = modal.getBoundingClientRect();
    if (e.target === modal && (e.clientX < bounds.left || e.clientX > bounds.right ||
        e.clientY < bounds.top || e.clientY > bounds.bottom)) modal.close();
  });
}

// This is a local navigation prompt. Input only selects commands from this list.
const log = $('#log');
const input = $('#input');
const commands = [];
let historyIndex = 0;
function line(text, className = '') {
  const item = document.createElement('p');
  item.textContent = text;
  item.className = className;
  log.append(item);
  return item;
}
function commandOption(row, label, value) {
  const button = document.createElement('button');
  button.textContent = label;
  button.addEventListener('click', () => run(value));
  row.append(button);
}
function terminalLink(label, url) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = label;
  line('').append(link);
}
function welcome() {
  line('Hello, world!  :)');
  line('I’m Maaz. This is my portfolio terminal.');
  line('Type a command or choose one below. Esc closes this window.');
  const row = line('Try ');
  commandOption(row, 'work', 'work');
  row.append(' to explore projects or ');
  commandOption(row, 'help', 'help');
  row.append(' for all commands.');
}
function run(raw) {
  const value = raw.trim().toLowerCase();
  input.value = '';
  if (!value) return;
  commands.push(raw);
  if (commands.length > 50) commands.shift();
  historyIndex = commands.length;
  line('❯ ' + raw, 'echo');
  if (Object.hasOwn(projects, value)) {
    navigateProject(value);
    return;
  }
  switch (value) {
    case 'help':
      line('work        Explore projects\nabout       Meet Maaz\nexperience  Read about my internship\ncontact     Find my email and profiles\nresume      Open my résumé\ndate        Check Delhi time\nclear       Clear the screen\nexit        Close this terminal');
      line('Use ↑ and ↓ for command history.');
      break;
    case 'work':
    case 'projects':
    case 'ls':
      line('Select a project or type its name.');
      for (const [i, id] of projectIds.entries()) {
        const row = line('0' + (i + 1) + '  ');
        commandOption(row, projects[id].name, id);
        row.append('  /  ' + projects[id].date);
      }
      break;
    case 'experience':
    case 'about':
    case 'whoami':
      terminal.close();
      document.getElementById(value === 'whoami' ? 'about' : value).scrollIntoView();
      break;
    case 'contact':
      terminalLink(email.textContent, email.href);
      terminalLink('GitHub ↗', $('.icon-link').href);
      terminalLink('LinkedIn ↗', $$('.icon-link')[1].href);
      break;
    case 'resume':
    case 'résumé':
      terminalLink('Maaz Ahmad — Résumé (PDF) ↗', $('.actions .outline').href);
      break;
    case 'date':
      line('Delhi, India — ' + clock.format(new Date()) + ' IST');
      break;
    case 'hello':
    case 'hi':
      line('Hello from Delhi! Thanks for stopping by.');
      break;
    case 'clear':
      log.replaceChildren();
      break;
    case 'exit':
      terminal.close();
      return;
    default:
      line('Unknown command. Type help to see what’s available.');
  }
  if (terminal.open) {
    input.focus({preventScroll: true});
    const body = $('.term-body');
    body.scrollTop = body.scrollHeight;
  }
}
function openTerminal() {
  if (detail.open) return;
  changeMenu(false);
  if (!log.childElementCount) welcome();
  terminal.showModal();
  input.focus();
}
$('.computer').addEventListener('click', openTerminal);
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !detail.open) {
    e.preventDefault();
    if (terminal.open) terminal.close();
    else openTerminal();
  }
});
$('#command').addEventListener('submit', e => {
  e.preventDefault();
  run(input.value);
});
input.addEventListener('keydown', e => {
  if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  historyIndex = Math.min(commands.length, Math.max(0, historyIndex + (e.key === 'ArrowUp' ? -1 : 1)));
  input.value = commands[historyIndex] ?? '';
});
for (const button of $$('.shortcuts button')) {
  button.addEventListener('click', () => run(button.textContent));
}
