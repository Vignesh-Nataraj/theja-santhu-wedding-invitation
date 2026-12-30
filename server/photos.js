import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const photoSlots = [
  'groom-portrait', 'bride-portrait',
  'story-01-first-meeting', 'story-02-first-conversation',
  'story-03-falling-in-love', 'story-04-engagement',
  'gallery-01', 'gallery-02', 'gallery-03', 'gallery-04', 'gallery-05', 'gallery-06',
  'closing-couple'
];
const extensions = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

// Only known filenames are exposed. Empty slots keep their designed placeholders.
export function findPhotos(directory) {
  let files;
  try { files = new Set(readdirSync(directory, {withFileTypes:true}).filter(entry => entry.isFile()).map(entry => entry.name)); }
  catch { return {}; }
  const result = {};
  for (const slot of photoSlots) {
    const filename = extensions.map(ext => slot + '.' + ext).find(name => files.has(name));
    if (filename) result[slot] = '/photos/' + filename;
  }
  return result;
}
