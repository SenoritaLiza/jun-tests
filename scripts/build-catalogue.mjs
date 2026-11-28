import { readFile, writeFile } from 'node:fs/promises';

const api = new URL('../public/api/', import.meta.url);
const readJSON = async (path) => JSON.parse(await readFile(new URL(path, api), 'utf8'));
const flats = await readJSON('flats.json');
const fields = ['id', 'building', 'floor', 'rooms', 'area', 'price', 'status', 'aspect'];

const summary = await Promise.all(flats.map(async (flat) => {
  const { description, planImage } = await readJSON(`flats/${flat.id}.json`);

  return {
    ...Object.fromEntries(fields.map((field) => [field, flat[field]])),
    planType: planImage === null ? null : flat.planType,
    description: description?.split('. ')[0] || '',
  };
}));

await writeFile(new URL('flats-summary.json', api), '[' + summary.map((flat) => '\n' + JSON.stringify(flat)).join(',') + '\n]\n');
