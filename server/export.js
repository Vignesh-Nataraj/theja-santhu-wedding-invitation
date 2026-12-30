import { openDatabase, exportCsv } from './database.js';
const db = openDatabase();
try { process.stdout.write(exportCsv(db)); } finally { db.close(); }
