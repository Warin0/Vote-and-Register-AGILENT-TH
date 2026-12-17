/**
 * Backend for the party app. Attach to the existing Google Sheet
 * (Extensions > Apps Script) and deploy as a Web app. See README.md.
 */
var REG_SHEET = 'Form Responses 1';
var VOTE_SHEET = 'Form Responses 2';
var EMAIL_RE = /^[^@\s,;]+@agilent\.com$/;

function doGet(e) {
  return handle_(function () {
    var p = (e && e.parameter) || {};
    requireSecret_(p.secret);
    return getData_();
  });
}

function doPost(e) {
  return handle_(function () {
    var body = JSON.parse(e.postData.contents);
    requireSecret_(body.secret);
    if (body.action === 'check') return check_(body);
    if (body.action === 'vote') return withLock_(function () { return vote_(body); });
    if (body.action === 'register') return withLock_(function () { return register_(body); });
    fail_('bad_request', 'Unknown action.');
  });
}

/* ---------- actions ---------- */

function getData_() {
  var regs = readRegistrations_();
  var votes = countedVotes_(regs);
  var scores = {};
  Object.keys(votes).forEach(function (email) {
    scores[votes[email]] = (scores[votes[email]] || 0) + 1;
  });

  var list = regs.people.map(function (p) {
    return {
      id: p.label,
      characterName: p.character,
      fullName: p.fullName,
      photoUrl: p.photoUrl,
      score: scores[p.key] || 0
    };
  });
  list.sort(function (a, b) {
    return b.score - a.score ||
      a.characterName.localeCompare(b.characterName) ||
      a.fullName.localeCompare(b.fullName);
  });
  // Tied scores share a rank (1, 1, 3, ...).
  list.forEach(function (c, i) {
    c.rank = i > 0 && list[i - 1].score === c.score ? list[i - 1].rank : i + 1;
  });

  return {
    candidates: list,
    totalRegistered: list.length,
    totalVotes: Object.keys(votes).length
  };
}

function check_(body) {
  var email = validEmail_(body.email);
  var regs = readRegistrations_();
  requireRegistered_(regs, email);
  return { hasVoted: Boolean(countedVotes_(regs)[email]) };
}

function vote_(body) {
  var email = validEmail_(body.email);
  var regs = readRegistrations_();
  requireRegistered_(regs, email);
  if (countedVotes_(regs)[email]) fail_('duplicate', 'This email has already voted.');

  var choice = clean_(body.choice);
  var person = regs.people.filter(function (p) { return p.label === choice; })[0];
  if (!person) fail_('bad_choice', 'That character was not found. Refresh the page and try again.');

  append_(VOTE_SHEET, voteColumns_, {
    timestamp: new Date(),
    email: email,
    choice: person.label
  });
  return { choice: person.label };
}

function register_(body) {
  var email = validEmail_(body.email);
  var fullName = clean_(body.fullName);
  var character = clean_(body.characterName);
  if (!fullName || !character) fail_('bad_request', 'Full name and character name are required.');
  if (readRegistrations_().emails[email]) {
    fail_('duplicate', 'This email is already registered. Ask the organiser if you need a change.');
  }

  append_(REG_SHEET, regColumns_, {
    timestamp: new Date(),
    fullName: fullName,
    character: character,
    email: email,
    selfie: clean_(body.selfieFilename),
    photoUrl: ''
  });
  return {};
}

/* ---------- reading the sheet ---------- */

/** Columns are found by header text, so reordering or adding questions is safe. */
function regColumns_(headers) {
  return requireColumns_(REG_SHEET, {
    timestamp: find_(headers, /timestamp/),
    fullName: find_(headers, /full\s*name/),
    character: find_(headers, /character/),
    email: find_(headers, /e-?mail/),
    selfie: find_(headers, /selfie/),
    photoUrl: find_(headers, /photo\s*url/)
  }, ['fullName', 'character', 'email']);
}

function voteColumns_(headers) {
  return requireColumns_(VOTE_SHEET, {
    timestamp: find_(headers, /timestamp/),
    email: find_(headers, /e-?mail/),
    choice: find_(headers, /popular|character|choice|^vote/)
  }, ['email', 'choice']);
}

function find_(headers, re) {
  for (var i = 0; i < headers.length; i++) {
    if (re.test(String(headers[i]).trim().toLowerCase())) return i;
  }
  return -1;
}

function requireColumns_(sheet, cols, required) {
  required.forEach(function (name) {
    if (cols[name] < 0) fail_('config', 'Column "' + name + '" not found in "' + sheet + '".');
  });
  return cols;
}

function sheet_(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) fail_('config', 'Sheet tab "' + name + '" not found.');
  return sheet;
}

function rows_(name, columnsFn) {
  var values = sheet_(name).getDataRange().getValues();
  var cols = columnsFn(values[0]);
  return values.slice(1).map(function (row) {
    var out = {};
    Object.keys(cols).forEach(function (k) {
      out[k] = cols[k] < 0 ? '' : String(row[cols[k]]).trim();
    });
    return out;
  });
}

/**
 * One person per email. If someone submitted the form twice, the latest row wins,
 * and votes cast under an earlier character name still count for them.
 */
function readRegistrations_() {
  var byKey = {};
  var order = [];
  var history = [];
  rows_(REG_SHEET, regColumns_).forEach(function (r) {
    if (!r.character && !r.fullName) return;
    var email = r.email.toLowerCase();
    var key = email || 'name:' + r.fullName.toLowerCase();
    if (!byKey[key]) order.push(key);
    var previous = byKey[key];
    byKey[key] = {
      key: key,
      email: email,
      fullName: r.fullName,
      character: r.character || r.fullName,
      photoUrl: r.photoUrl || (previous ? previous.photoUrl : '')
    };
    history.push({ key: key, character: r.character || r.fullName, fullName: r.fullName });
  });

  var people = order.map(function (key) { return byKey[key]; });
  var emails = {};
  var aliases = {};
  var byCharacter = {};
  people.forEach(function (p) {
    p.label = label_(p.character, p.fullName);
    if (p.email) emails[p.email] = true;
  });
  history.forEach(function (h) {
    aliases[label_(h.character, h.fullName).toLowerCase()] = h.key;
    var c = h.character.toLowerCase();
    byCharacter[c] = byCharacter[c] === undefined || byCharacter[c] === h.key ? h.key : null;
  });
  // A bare character name (e.g. a vote from the old Google Form) counts only if unambiguous.
  Object.keys(byCharacter).forEach(function (c) {
    if (byCharacter[c] && !aliases[c]) aliases[c] = byCharacter[c];
  });
  return { people: people, emails: emails, aliases: aliases };
}

function label_(character, fullName) {
  return fullName && fullName !== character ? character + ' (' + fullName + ')' : character;
}

/** email -> person key. First valid vote per registered email. */
function countedVotes_(regs) {
  var counted = {};
  rows_(VOTE_SHEET, voteColumns_).forEach(function (v) {
    var email = v.email.toLowerCase();
    var key = regs.aliases[v.choice.toLowerCase()];
    if (regs.emails[email] && key && !counted[email]) counted[email] = key;
  });
  return counted;
}

/* ---------- writing and helpers ---------- */

function append_(name, columnsFn, record) {
  var sheet = sheet_(name);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var cols = columnsFn(headers);
  var row = headers.map(function () { return ''; });
  Object.keys(record).forEach(function (k) {
    if (cols[k] >= 0) row[cols[k]] = safeCell_(record[k]);
  });
  sheet.appendRow(row);
  SpreadsheetApp.flush();
}

/** Stops typed text such as "=IMPORTXML(...)" being run as a spreadsheet formula. */
function safeCell_(value) {
  return typeof value === 'string' && /^[=+\-@]/.test(value) ? "'" + value : value;
}

function clean_(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, 120);
}

function validEmail_(value) {
  var email = clean_(value).toLowerCase();
  if (!EMAIL_RE.test(email)) fail_('bad_email', 'Please use your @agilent.com email.');
  return email;
}

function requireRegistered_(regs, email) {
  if (!regs.emails[email]) fail_('not_registered', 'This email is not registered for the party. Register first.');
}

function requireSecret_(secret) {
  var expected = PropertiesService.getScriptProperties().getProperty('API_SECRET');
  if (!expected || secret !== expected) fail_('unauthorized', 'Unauthorized.');
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) fail_('busy', 'The server is busy. Please try again.');
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function fail_(code, message) {
  var err = new Error(message);
  err.code = code;
  throw err;
}

function handle_(fn) {
  var out;
  try {
    out = fn() || {};
    out.ok = true;
  } catch (err) {
    console.error(err);
    out = { ok: false, code: err.code || 'server', error: err.code ? err.message : 'Something went wrong.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
