// Exact line identities and compact Myers frontiers; no input-dependent caches.
function lines(text, dictionary) {
  const raw = [];
  const ids = [];
  let start = 0;
  while (start < text.length) {
    const newline = text.indexOf('\n', start);
    const end = newline < 0 ? text.length : newline + 1;
    const line = text.slice(start, end);
    let id = dictionary.get(line);
    if (id === undefined) {
      id = dictionary.size;
      dictionary.set(line, id);
    }
    raw.push(line);
    ids.push(id);
    start = end;
  }
  return { raw, ids: Int32Array.from(ids) };
}

// A frontier at distance d has d+1 entries: entry j is diagonal 2*j-d.
// -1 marks an unreachable diagonal; all other values count consumed old lines.
function script(a, b, offset, n, m) {
  const history = [new Int32Array([0])];
  let distance = 0;
  search: for (let d = 1; d <= n + m; d++) {
    const previous = history[d - 1];
    const current = new Int32Array(d + 1);
    current.fill(-1);
    history.push(current);
    for (let j = 0; j <= d; j++) {
      const k = 2 * j - d;
      const left = j > 0 ? previous[j - 1] : -1;
      const right = j < d ? previous[j] : -1;
      const deletion = left >= 0 && left < n ? left + 1 : -1;
      const insertion = right >= 0 && right - k - 1 < m ? right : -1;
      let x = deletion >= insertion ? deletion : insertion;
      if (x < 0) continue;
      let y = x - k;
      while (x < n && y < m && a[offset + x] === b[offset + y]) {
        x++;
        y++;
      }
      current[j] = x;
      if (x === n && y === m) {
        distance = d;
        break search;
      }
    }
  }
  const reversed = new Int8Array(n + m);
  let length = 0;
  let x = n;
  let y = m;
  for (let d = distance; d > 0; d--) {
    const k = x - y;
    const j = (k + d) / 2;
    const previous = history[d - 1];
    const left = j > 0 ? previous[j - 1] : -1;
    const right = j < d ? previous[j] : -1;
    const deletion = left >= 0 && left < n ? left + 1 : -1;
    const insertion = right >= 0 && right - k - 1 < m ? right : -1;
    const remove = deletion >= insertion;
    const stepX = remove ? deletion : insertion;
    const stepY = stepX - k;
    while (x > stepX) {
      reversed[length++] = 0;
      x--;
      y--;
    }
    reversed[length++] = remove ? -1 : 1;
    x = stepX - (remove ? 1 : 0);
    y = stepY - (remove ? 0 : 1);
  }
  return { reversed, length };
}

export function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const dictionary = new Map();
  const a = lines(input.old, dictionary);
  const b = lines(input.new, dictionary);
  const n = a.ids.length;
  const m = b.ids.length;
  let prefix = 0;
  while (prefix < n && prefix < m && a.ids[prefix] === b.ids[prefix]) prefix++;
  let suffix = 0;
  while (suffix < n - prefix && suffix < m - prefix && a.ids[n - suffix - 1] === b.ids[m - suffix - 1]) suffix++;
  const middleN = n - prefix - suffix;
  const middleM = m - prefix - suffix;
  const changes = [];
  let oldAt = prefix;
  let newAt = prefix;
  let deleted = 0;
  let inserted = 0;
  if (middleN || middleM) {
    const { reversed, length } = script(a.ids, b.ids, prefix, middleN, middleM);
    let change;
    for (let i = length - 1; i >= 0; i--) {
      const op = reversed[i];
      if (op === 0) {
        oldAt++;
        newAt++;
        change = undefined;
      } else {
        if (change === undefined) {
          change = { oldAt, newAt, removed: 0, added: 0 };
          changes.push(change);
        }
        if (op < 0) {
          change.removed++;
          oldAt++;
          deleted++;
        } else {
          change.added++;
          newAt++;
          inserted++;
        }
      }
    }
  }
  const groups = [];
  for (let i = 0; i < changes.length;) {
    const start = i++;
    while (i < changes.length && changes[i].oldAt - changes[i - 1].oldAt - changes[i - 1].removed <= 6) i++;
    groups.push([start, i]);
  }
  const out = ['makefun-diff/1 old=' + n + ' new=' + m + ' hunks=' + groups.length + ' deleted=' + deleted + ' inserted=' + inserted + '\n'];
  const emit = (op, line) => {
    out.push(op, line);
    if (line.charCodeAt(line.length - 1) !== 10) out.push('\n%\n');
  };
  for (const [start, end] of groups) {
    const first = changes[start];
    const last = changes[end - 1];
    const begin = Math.max(0, first.oldAt - 3);
    const newBegin = first.newAt - first.oldAt + begin;
    const after = Math.min(3, n - last.oldAt - last.removed);
    const finish = last.oldAt + last.removed + after;
    const newFinish = last.newAt + last.added + after;
    out.push('@ ' + (begin + 1) + ' ' + (finish - begin) + ' ' + (newBegin + 1) + ' ' + (newFinish - newBegin) + '\n');
    let at = begin;
    for (let i = start; i < end; i++) {
      const c = changes[i];
      while (at < c.oldAt) emit('=', a.raw[at++]);
      for (let j = 0; j < c.removed; j++) emit('-', a.raw[at++]);
      for (let j = 0; j < c.added; j++) emit('+', b.raw[c.newAt + j]);
    }
    while (at < finish) emit('=', a.raw[at++]);
  }
  return out.join('');
}
