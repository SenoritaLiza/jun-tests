export { updatedDate as formatUpdated } from './format.js';

export async function getJSON(url, options) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Could not load ${url} (HTTP ${response.status})`);
  }

  return response.json();
}
