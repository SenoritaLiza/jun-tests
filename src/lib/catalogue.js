import { getJSON } from './api.js';

let catalogue;

export function getCatalogue() {
  catalogue ??= getJSON('/api/flats-summary.json').catch((error) => {
    catalogue = undefined;
    throw error;
  });

  return catalogue;
}
