import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function openDatabase(path = process.env.RSVP_DATABASE_PATH || './data/rsvps.sqlite') {
  if (path !== ':memory:') {
    path = resolve(path);
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  }
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS rsvps (
      id INTEGER PRIMARY KEY,
      guest_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      attending TEXT NOT NULL CHECK (attending IN ('yes', 'no')),
      guests INTEGER NOT NULL CHECK (guests BETWEEN 0 AND 20),
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `);
  return db;
}

export function validateRsvp(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Invalid response.' };
  const guestName = typeof input.guestName === 'string' ? input.guestName.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const attending = input.attending;
  const guests = input.guests;
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  if (!guestName || guestName.length > 100) return { error: 'Please enter a name of up to 100 characters.' };
  if (phone.length > 30 || !/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15)
    return { error: 'Please enter a valid phone number.' };
  if (!['yes', 'no'].includes(attending)) return { error: 'Please select whether you will attend.' };
  if (!Number.isInteger(guests) || (attending === 'yes' ? guests < 1 || guests > 20 : guests !== 0))
    return { error: 'Please enter a valid number of guests.' };
  if (message.length > 1000) return { error: 'Your message must be 1,000 characters or fewer.' };
  return { value: { guestName, phone, attending, guests, message } };
}

export function saveRsvp(db, value) {
  return db.prepare('INSERT INTO rsvps (guest_name, phone, attending, guests, message) VALUES (?, ?, ?, ?, ?)')
    .run(value.guestName, value.phone, value.attending, value.guests, value.message);
}

export function exportCsv(db) {
  const rows = db.prepare('SELECT id, guest_name, phone, attending, guests, message, created_at FROM rsvps ORDER BY id').all();
  const cell = value => {
    let text = String(value ?? '');
    // Prevent spreadsheet applications from evaluating guest-supplied formulas.
    if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const keys = ['id', 'guest_name', 'phone', 'attending', 'guests', 'message', 'created_at'];
  return [keys.map(cell).join(','), ...rows.map(row => keys.map(key => cell(row[key])).join(','))].join('\r\n') + '\r\n';
}
