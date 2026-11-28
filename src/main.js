import 'bootstrap/dist/css/bootstrap-reboot.min.css';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import './styles/global.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { getJSON, formatUpdated } from './lib/api.js';

window.CHAT_WIDGET_KEY = import.meta.env.VITE_CHAT_WIDGET_KEY;

const target = document.getElementById('app');

Promise.all([getJSON('/api/config.json'), getJSON('/api/sections.json')])
  .then(([config, sections]) => {
    config.updatedLabel = formatUpdated(config.updatedAt);
    window.appConfig = config;
    window.appState = { flats: [], favorites: [], filters: {}, user: null };

    mount(App, { target, props: { config, sections } });
  })
  .catch((error) => {
    console.error('Could not start Larch Quay', error);
    target.textContent = 'Larch Quay could not load. Please refresh to try again.';
  });
