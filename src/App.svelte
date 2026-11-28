<script>
  import { onMount, tick } from 'svelte';
  import Swiper from 'swiper';
  import { FreeMode } from 'swiper/modules';
  import 'swiper/css';
  import 'swiper/css/free-mode';
  import { slide } from 'svelte/transition';
  import { getJSON } from './lib/api.js';
  import { getCatalogue } from './lib/catalogue.js';
  import { uiStore, flatsStore, favoritesStore } from './lib/store.js';
  import { monthlyPayment } from './lib/mortgage.js';
  import { newsDate, monthTitle, pounds, perMonth, area } from './lib/format.js';
  import Lightbox from './components/Lightbox.svelte';
  import FlatList from './components/FlatList.svelte';
  import FlatModal from './components/FlatModal.svelte';
  import ModalLead from './components/ModalLead.svelte';
  import ModalCallback from './components/ModalCallback.svelte';
  import SpecialOffers from './components/SpecialOffers.svelte';

  import quayAerial from './assets/about/quay-aerial.webp';
  import interior1 from './assets/about/interior-1.webp';
  import interior2 from './assets/about/interior-2.webp';
  import iconPier from './assets/icons/pier.webp';
  import iconCrane from './assets/icons/crane.webp';
  import iconWarehouse from './assets/icons/warehouse.webp';
  import iconTree from './assets/icons/tree.webp';
  import iconHeight from './assets/icons/height.webp';
  import iconWave from './assets/icons/wave.webp';
  import iconBoard from './assets/icons/board.webp';

  export let config;
  export let sections;

  $: title = config.siteName || 'Larch Quay';
  $: phone = config.phone || '+44 131 496 0418';
  $: phoneHref = 'tel:' + phone.replace(/\s/g, '');

  $: about = sections.about || {};
  $: aboutParts = (about.html || '')
    .split('</p>')
    .filter((p) => p.trim())
    .map((p) => p + '</p>');
  $: facts = about.facts || [];
  $: film = about.film || {};
  $: advantages = sections.advantages || [];
  $: places = sections.infrastructure || [];
  $: construction = sections.construction || [];
  $: faq = sections.faq || [];
  $: visit = sections.visit || {};
  $: visitFields = visit.fields || {};
  $: footer = sections.footer || {};
  $: contact = footer.contact || {};
  $: cookie = sections.cookie || {};
  $: callback = sections.callback || {};

  const icons = {
    pier: iconPier,
    crane: iconCrane,
    warehouse: iconWarehouse,
    tree: iconTree,
    height: iconHeight,
    wave: iconWave,
    board: iconBoard,
  };

  const featurePhotos = [
    { src: '/media/gallery/render-08.webp', alt: 'The pier with the water tram' },
    { src: '/media/photos/crane-dusk.webp', alt: 'The cranes lit at dusk' },
    { src: '/media/gallery/render-06.webp', alt: 'The arched windows of the Larch Store' },
    { src: '/media/gallery/render-03.webp', alt: 'The courtyard with young birches' },
    { src: '/media/gallery/render-05.webp', alt: 'A living room in Quayside with windows from floor to ceiling' },
    { src: '/media/photos/water-pilings.webp', alt: 'The water and pilings along the granite edge' },
    { src: interior2, alt: 'Larch boards on a facade, amber turning silver' },
  ];
  const photoSizes = [
    { w: 320, ratio: '4 / 5' },
    { w: 440, ratio: '3 / 2' },
    { w: 280, ratio: '1 / 1' },
  ];

  const gallery = [
    { src: '/media/gallery/render-07.webp', alt: 'Terrace, with roof gardens on every step' },
    { src: '/media/gallery/render-06.webp', alt: 'The Larch Store, built in 1912' },
    { src: '/media/gallery/render-08.webp', alt: 'The pier and the water tram' },
    { src: '/media/gallery/render-01.webp', alt: 'Quayside and Crane House from the water on an overcast morning' },
    { src: '/media/gallery/render-03.webp', alt: 'The courtyard with young birches' },
    { src: '/media/gallery/render-02.webp', alt: 'The three cranes at dusk' },
    { src: '/media/gallery/render-05.webp', alt: 'A living room in Quayside looking at the cranes' },
    { src: '/media/gallery/render-09.webp', alt: 'A bedroom with a larch floor' },
    { src: '/media/gallery/render-04.webp', alt: 'The promenade along the granite edge' },
  ];
  const galleryModules = [
    { type: 'tall', items: [0] },
    { type: 'pair', items: [1, 2] },
    { type: 'wide', items: [3] },
    { type: 'tall', items: [4] },
    { type: 'wide', items: [5] },
    { type: 'tall', items: [6] },
    { type: 'wide', items: [7] },
    { type: 'tall', items: [8] },
  ];

  const phoneGalleryModules = [
    { type: 'tall', items: [8] },
    { type: 'pair', items: [2, 5] },
    { type: 'wide', items: [3] },
    { type: 'tall', items: [0] },
    { type: 'pair', items: [1, 4] },
    { type: 'tall', items: [6] },
    { type: 'wide', items: [7] },
  ];
  const galleryWidths = {
    tall: 'calc(68vh * 3 / 4)',
    pair: 'calc((68vh - 12px) / 2 * 4 / 3)',
    wide: 'calc(68vh * 16 / 10)',
  };

  const buildings = [
    { name: 'Quayside', title: 'Quayside, 21 floors, keys in Q4 2027' },
    { name: 'Crane House', title: 'Crane House, 16 floors, keys in Q2 2028' },
    { name: 'Yard', title: 'Yard, 12 floors, keys in Q3 2028' },
    { name: 'Terrace', title: 'Terrace, 9 floors, keys in Q3 2028' },
  ];
  const sorts = [
    { value: 'price', label: 'Price, low to high' },
    { value: 'price-desc', label: 'Price, high to low' },
    { value: 'area', label: 'Area' },
    { value: 'floor', label: 'Floor' },
  ];

  let flats = [];
  let catalogueStatus = 'idle';
  let catalogEl;
  let mortgageEl;
  let disposed = false;
  let favorites = readFavorites();
  let activeFlat = null;
  let groups = [];
  let rooms = [];
  let areaFrom = null;
  let areaTo = null;
  let priceFrom = null;
  let priceTo = null;
  let floorFrom = null;
  let floorTo = null;
  let query = '';
  let sort = 'price';

  $: roomOptions = (config.filters && config.filters.rooms) || [0, 1, 2, 3, 4];

  $: {
    const search = query.trim().toUpperCase();
    const list = flats.filter((flat) =>
      (!rooms.length || rooms.includes(flat.rooms)) &&
      (areaFrom == null || flat.area >= areaFrom) &&
      (areaTo == null || flat.area <= areaTo) &&
      (priceFrom == null || flat.price >= priceFrom) &&
      (priceTo == null || flat.price <= priceTo) &&
      (floorFrom == null || flat.floor >= floorFrom) &&
      (floorTo == null || flat.floor <= floorTo) &&
      (!search || flat.id.includes(search))
    );

    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => a[sort] - b[sort]);

    groups = buildings.map((building) => ({
      ...building, flats: list.filter((flat) => flat.building === building.name),
    }));
    window.appState.filters = { rooms, areaFrom, areaTo, priceFrom, priceTo, floorFrom, floorTo, query, sort };
  }

  $: resultCount = groups.reduce((count, group) => count + group.flats.length, 0);
  $: resultLabel = resultCount === 1 ? '1 home' : resultCount + ' homes';
  $: window.appState.favorites = favorites;

  async function loadCatalogue() {
    if (catalogueStatus === 'loading' || catalogueStatus === 'ready') return;
    catalogueStatus = 'loading';

    try {
      const [list, prices] = await Promise.all([
        getCatalogue(),
        getJSON('/api/prices.json').catch(() => ({ items: [] })),
      ]);
      if (disposed) return;

      const priceById = new Map(prices.items.map(({ id, price }) => [id, price]));
      flats = list.map((flat) => ({ ...flat, price: priceById.get(flat.id) ?? flat.price }));
      flatsStore.set(flats);
      window.appState.flats = flats;
      calcFlats = flats;
      onCalc();
      catalogueStatus = 'ready';
    } catch (error) {
      if (!disposed) catalogueStatus = 'error';
    }
  }

  let heroEl;
  let heroVideo;
  let heroPosterScale = 1;
  let videoEnabled = false;
  let videoReady = false;
  let lastSeek = -Infinity;
  let lastY = 0;
  let nextFrame = 0;
  let headerHidden = false;
  let headerSolid = false;
  let menuOpen = false;
  const quayVideo = '/media/hero-720.mp4';
  let filmOpen = false;
  let filmPlayer;
  let filterDialog;
  let menuToggle;

  async function openFilm() {
    filmOpen = true;
    await tick();
    filmPlayer?.focus({ preventScroll: true });
  }

  function closeMenuOnEscape(event) {
    if (event.key === 'Escape' && menuOpen) {
      menuOpen = false;
      menuToggle.focus();
    }
  }
  let galleryEl;
  let gallerySwiper;
  let openingEl;
  let mobileOpeningProgress = 0;
  let openingWindow;
  let openingImg;
  let lightboxIndex = -1;

  const canScrubVideo = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  const mobileMotion = window.matchMedia('(width < 1024px) and (prefers-reduced-motion: no-preference)');
  const phoneViewport = window.matchMedia('(max-width: 767px)');
  let phoneLayout = phoneViewport.matches;
  $: shownGallery = phoneLayout ? phoneGalleryModules : galleryModules;

  function onScroll(time) {
    nextFrame = 0;
    if (document.hidden) return;

    const y = window.scrollY;
    const viewport = window.innerHeight;
    const heroEnd = heroEl.getBoundingClientRect().bottom;

    headerHidden = y > lastY && y > viewport && !menuOpen;
    headerSolid = y > 48;
    lastY = y;

    if (mobileMotion.matches) {
      if (heroEnd > 0) {
        const progress = Math.max(0, Math.min(y / (viewport * 0.55), 1));
        heroPosterScale = 1 + 0.24 * progress;
      }

      const openingTop = (phoneLayout ? galleryEl : openingEl).getBoundingClientRect().top;
      mobileOpeningProgress = Math.max(0, Math.min((viewport * 0.35 - openingTop) / (viewport * 0.75), 1));
    }

    const scrollRange = canScrubVideo.matches ? heroEl.offsetHeight - viewport : 0;
    if (scrollRange > 0 && y > 2 && heroEnd > 0 && canScrubVideo.matches && !navigator.connection?.saveData) {
      videoEnabled = true;

      if (heroVideo?.readyState >= 2 && !heroVideo.seeking && time - lastSeek >= 80) {
        const progress = Math.min(y / scrollRange, 1);
        const frame = Math.min(progress * heroVideo.duration, heroVideo.duration - 0.04);

        if (Math.abs(heroVideo.currentTime - frame) > 0.06) {
          heroVideo.currentTime = frame;
          lastSeek = time;
        }
      }
    }

    if (!phoneLayout && newsEl && newsRows.length) {
      const bounds = newsEl.getBoundingClientRect();
      if (bounds.bottom >= 0 && bounds.top <= viewport) {
        newsActive = newsRows.findLastIndex((row) => row?.getBoundingClientRect().top < viewport / 2);
        if (newsActive === -1) newsActive = 0;
      }
    }
  }

  function queueScroll() {
    if (!nextFrame && !document.hidden) nextFrame = requestAnimationFrame(onScroll);
  }

  function openLightbox(i) {
    uiStore.update((s) => ({ ...s, lightboxIndex: i }));
  }

  function openFlat(flat) {
    uiStore.update((s) => ({ ...s, modalOpen: true, activeFlat: flat }));
  }

  function readFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem('favorites') ?? '[]');
      return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  function toggleFavorite(id) {
    if (favorites.indexOf(id) > -1) {
      favorites = favorites.filter((x) => x !== id);
    } else {
      favorites = [...favorites, id];
    }
    favoritesStore.set(favorites);
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }

  function toggleRooms(r) {
    rooms = rooms.indexOf(r) > -1 ? rooms.filter((x) => x !== r) : [...rooms, r];
  }

  function clearFilters() {
    rooms = [];
    areaFrom = null;
    areaTo = null;
    priceFrom = null;
    priceTo = null;
    floorFrom = null;
    floorTo = null;
    query = '';
    sort = 'price';
  }

  function openCallback() {
    uiStore.update((s) => ({ ...s, callbackOpen: true }));
  }

  function reveal(gsap, targets, trigger, vars) {
    const list = typeof targets === 'string' ? document.querySelectorAll(targets) : targets;
    if (!list || !list.length) return;
    gsap.from(list, {
      opacity: 0,
      y: 24,
      duration: 0.75,
      ease: 'power3.out',
      stagger: 0.08,
      immediateRender: false,
      scrollTrigger: { trigger: trigger || list[0], start: 'top 92%', once: true },
      ...vars,
    });
  }

  function motion(gsap) {
    reveal(gsap, '#about .section-title, #about .about-lead', '#about');
    reveal(gsap, '#about .about-photo', '#about .about-mosaic', { y: 0, clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power4.inOut' });
    reveal(gsap, '#about .about-paper, #about .about-tile', '#about .about-mosaic', { delay: 0.35 });
    reveal(gsap, '#about .about-fact', '#about .about-facts', { y: 0, top: 20, stagger: 0.07 });
    reveal(gsap, '#about .about-film > div', '#about .about-film');

    reveal(gsap, '#features .features-head', '#features');
    document.querySelectorAll('#features .feature-row').forEach((row) => {
      reveal(gsap, row.querySelectorAll('.feature-title, .feature-text'), row);
      reveal(gsap, row.querySelectorAll('.feature-photo'), row, { y: 0, clipPath: 'inset(100% 0 0 0)', duration: 1, ease: 'power4.inOut', delay: 0.12 });
    });

    gsap
      .timeline({ scrollTrigger: { trigger: openingEl, start: 'top top', end: 'bottom bottom', scrub: true } })
      .fromTo(openingWindow, { clipPath: 'inset(12% 30%)' }, { clipPath: 'inset(0%)', ease: 'none', duration: 0.75 })
      .fromTo(openingImg, { scale: 1.15 }, { scale: 1, ease: 'none', duration: 0.75 }, 0)
      .to({}, { duration: 0.25 });

    reveal(gsap, '#gallery .gallery-head > *', '#gallery .gallery-head');
    reveal(gsap, '#gallery .gallery-shot', '#gallery .gallery-row', { y: 0, x: 120, stagger: 0.07, duration: 1, ease: 'expo.out' });

    reveal(gsap, '#catalog .section-title', '#catalog');
    reveal(gsap, '#catalog .filter, #catalog .catalog-clear', '#catalog', { y: 0, top: 18, stagger: 0.06, delay: 0.1 });

    reveal(gsap, '#location .location-card', '#location', { y: 40, duration: 0.9 });
    reveal(gsap, '#location .location-place', '#location', { y: 0, x: -16, stagger: 0.04, delay: 0.3 });

    reveal(gsap, '#mortgage .section-title, #mortgage .mortgage-line', '#mortgage');
    reveal(gsap, '#mortgage .calc-control, #mortgage .mortgage-ask', '#mortgage .calc', { stagger: 0.09 });
    reveal(gsap, '#mortgage .mortgage-group, #mortgage .mortgage-photo', '#mortgage .mortgage-list', { stagger: 0.08 });

    reveal(gsap, '#questions .section-title, #questions .questions-facts li', '#questions', { stagger: 0.06 });
    reveal(gsap, '#questions .faq-item', '#questions .faq', { y: 0, top: 16, stagger: 0.05 });
    reveal(gsap, '#questions .questions-tall', '#questions', { y: 0, clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power4.inOut' });
    reveal(gsap, '#questions .questions-square', '#questions .questions-pics', { y: 60, delay: 0.5 });

    reveal(gsap, '#visit .visit-card', '#visit', { y: 56, duration: 1 });

    reveal(gsap, '#footer .footer-mark, #footer .footer-menu a', '#footer', { y: 0, top: 28, stagger: 0.06 });
    reveal(gsap, '#footer .footer-info > div, #footer .footer-legal p', '#footer .footer-info', { delay: 0.3 });
  }

  let callbackOpen = false;
  let leadOpen = false;
  let cookieVisible = false;
  let chatDock;

  const footerMenu = [
    { label: 'Homes', href: '#catalog' },
    { label: 'Location', href: '#location' },
    { label: 'Mortgage', href: '#mortgage' },
    { label: 'Progress', href: '#progress' },
    { label: 'News', href: '#news' },
    { label: 'Questions', href: '#questions' },
  ];

  const officeFacts = [
    'Sales office, 1 Crane Walk, Larch Quay',
    'Open daily, 10:00 to 19:00',
    'Water tram to Larch Quay Pier, or bus 14 to Crane Walk',
  ];

  function openLead() {
    uiStore.update((s) => ({ ...s, leadOpen: true }));
  }

  function closeCookies(value) {
    localStorage.setItem('cookies', value);
    cookieVisible = false;
  }

  // map
  let mapEl;
  let map;
  let maplibregl;
  let mapPending;
  let mapUnavailable = false;
  let mapReady = false;
  let mapMarkers = [];
  let mapActive = -1;

  function mapPadding() {
    return {
      left: window.innerWidth >= 1024 ? Math.round(window.innerWidth * 0.4) : 0,
      top: phoneViewport.matches ? Math.round(mapEl.clientHeight * 0.26) : 0,
    };
  }

  async function loadMap() {
    if (map || mapPending || mapUnavailable) return mapPending;

    mapPending = import('./lib/map.js').then((library) => {
      if (disposed) return;

      maplibregl = library;
      map = new maplibregl.Map({
        container: mapEl,
        style: config.mapStyle,
        center: config.mapCenter,
        zoom: config.mapZoom - (phoneLayout ? 0.45 : 0),
        scrollZoom: false,
        attributionControl: { compact: false },
        padding: mapPadding(),
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
      map.on('resize', () => map.setPadding(mapPadding()));
      map.once('load', () => {
        paintMap();
        addMarkers(places);
        mapReady = true;
        mapUnavailable = false;
      });
      map.on('error', () => {
        if (!mapReady && !map.isStyleLoaded()) mapUnavailable = true;
      });
    }).catch(() => {
      if (!disposed) mapUnavailable = true;
    }).finally(() => {
      mapPending = null;
    });

    return mapPending;
  }

  function paintLayer(id, property, value) {
    if (map.getLayer(id)) map.setPaintProperty(id, property, value);
  }

  function paintMap() {
    paintLayer('background', 'background-color', '#eeecea');
    paintLayer('landuse_residential', 'fill-color', '#e8e5e1');
    paintLayer('park', 'fill-color', '#dcdfd5');
    paintLayer('landcover_wood', 'fill-color', '#d6dacf');
    paintLayer('water', 'fill-color', '#c5cbc1');
    paintLayer('waterway', 'line-color', '#c5cbc1');
    paintLayer('building', 'fill-color', '#e1ddd8');
    paintLayer('building', 'fill-outline-color', '#d6d1cb');
    paintLayer('road_area_pier', 'fill-color', '#eeecea');
    paintLayer('road_pier', 'line-color', '#eeecea');
    paintLayer('water_name_point_label', 'text-color', '#6b6763');
    paintLayer('water_name_line_label', 'text-color', '#6b6763');
    ['highway-name-minor', 'highway-name-major', 'label_other', 'label_village', 'label_town', 'label_city'].forEach((id) => {
      paintLayer(id, 'text-color', '#4a4846');
      paintLayer(id, 'text-halo-color', '#eeecea');
    });
  }

  function addMarkers(list) {
    if (mapMarkers.length) return;
    const quay = document.createElement('div');
    quay.className = 'map-quay';
    new maplibregl.Marker({ element: quay })
      .setLngLat(config.mapCenter)
      .setPopup(new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML('<strong>Larch Quay</strong><br>' + (config.address || '')))
      .addTo(map);
    list.forEach((place) => {
      const dot = document.createElement('div');
      dot.className = 'map-dot';
      const marker = new maplibregl.Marker({ element: dot })
        .setLngLat(place.lngLat)
        .setPopup(new maplibregl.Popup({ offset: 10, closeButton: false }).setHTML('<strong>' + place.name + '</strong><br>' + place.distance))
        .addTo(map);
      mapMarkers.push(marker);
    });
  }

  function flyToPlace(i) {
    if (!mapMarkers[i]) return;

    mapMarkers.forEach((marker, n) => {
      if (n !== i && marker.getPopup().isOpen()) marker.togglePopup();
    });
    mapActive = i;
    map.flyTo({ center: places[i].lngLat, zoom: 15.2, speed: 0.9, padding: mapPadding() });
    if (!mapMarkers[i].getPopup().isOpen()) mapMarkers[i].togglePopup();
  }

  // mortgage
  const mortgage = config.mortgage;
  const rates = mortgage.rates;
  const terms = mortgage.terms;
  const deposits = mortgage.downPayments;
  let deposit = mortgage.defaults.deposit;
  let term = mortgage.defaults.term;
  let rateIndex = rates.indexOf(mortgage.defaults.rate);
  let calcFlats = [];
  let calcRows = [];
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  function figure(value) {
    return perMonth(value).replace(' a month', '').split('');
  }

  const calcGroups = [
    { rooms: 0, title: 'Studios', label: 'Studio' },
    { rooms: 1, title: 'One bedroom', label: '1 bedroom' },
    { rooms: 2, title: 'Two bedrooms', label: '2 bedrooms' },
    { rooms: 3, title: 'Three bedrooms', label: '3 bedrooms' },
    { rooms: 4, title: 'Four bedrooms', label: '4 bedrooms' },
  ];

  function pickFlats(list) {
    const best = {};
    list.forEach((flat) => {
      if (flat.status !== 'free') return;
      const key = flat.rooms + '-' + flat.building;
      if (!best[key] || flat.price < best[key].price) {
        best[key] = flat;
      }
    });
    return Object.values(best).sort((a, b) => a.rooms - b.rooms || a.price - b.price);
  }

  function onCalc(e) {
    if (e) {
      const el = e.target;
      if (el.name === 'deposit') deposit = Number(el.value);
      if (el.name === 'term') term = Number(el.value);
      if (el.name === 'rate') rateIndex = Number(el.value);
    }
    const rate = rates[rateIndex];
    calcRows = pickFlats(calcFlats).map((flat) => {
      const loan = flat.price * (1 - deposit / 100);

      return { ...flat, loan, monthly: Math.round(monthlyPayment(loan, rate, term) * 100) / 100 };
    });
    window.appState.mortgage = { deposit, term, rate, flats: calcRows };
  }

  // progress
  const phoneProgressMonths = new Set(['2026-03', '2026-07', '2026-10']);
  const phoneProgressCover = '/media/construction/2026-10/01.png';
  let progressAir = [];

  function showShot(i, air) {
    progressAir[i] = air;
    progressAir = progressAir;
  }

  // news
  let news = [];
  let newsEl;
  let newsActive = 0;
  let newsRows = [];

  async function loadNews() {
    try {
      const items = await getJSON('/api/news.json');
      if (!disposed) news = items;
    } catch (error) {
      console.error('Could not load news', error);
    }
  }

  // questions
  let faqOpen = 0;

  function toggleFaq(i) {
    faqOpen = faqOpen === i ? -1 : i;
  }

  // visit
  let visitName = '';
  let visitPhone = '';
  let visitTime = '';
  let visitSent = false;
  let visitMessage = '';

  async function sendVisit() {
    try {
      const res = await getJSON('/api/lead.json');
      window.appState.user = { name: visitName, phone: visitPhone, time: visitTime };
      visitSent = res.ok;
      visitMessage = res.message || visit.success;
    } catch {
      visitSent = false;
      visitMessage = 'Could not send your request. Please try again.';
    }
  }

  function hoursDays(line) {
    return line.slice(0, line.lastIndexOf(' '));
  }

  function hoursTime(line) {
    return line.slice(line.lastIndexOf(' ') + 1);
  }

  onMount(() => {
    const unsubscribe = uiStore.subscribe((state) => {
      lightboxIndex = state.lightboxIndex;
      activeFlat = state.activeFlat;
      callbackOpen = state.callbackOpen;
      leadOpen = state.leadOpen;
    });

    const whenNear = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        observer.unobserve(entry.target);
        if (entry.target === mapEl) loadMap();
        else if (entry.target === newsEl) loadNews().then(tick).then(syncMobileMotion);
        else loadCatalogue();
      }
    }, { rootMargin: '400px 0px' });

    [catalogEl, mortgageEl, mapEl, newsEl].forEach((element) => whenNear.observe(element));

    const mobileReveals = new IntersectionObserver((entries, observer) => {
      if (!mobileMotion.matches) return;

      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        entry.target.classList.add('mobile-revealed');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });

    function syncMobileMotion() {
      if (disposed) return;
      mobileReveals.disconnect();
      if (mobileMotion.matches) {
        queueScroll();
        document.querySelectorAll('[data-mobile-reveal]:not(.mobile-revealed)')
          .forEach((element) => mobileReveals.observe(element));
      }
    }

    let desktopMotion;
    let motionPending = false;

    async function loadDesktopMotion() {
      if (desktopMotion || motionPending || !canScrubVideo.matches) return;

      motionPending = true;
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (disposed || !canScrubVideo.matches) return;

        gsap.registerPlugin(ScrollTrigger);
        desktopMotion = gsap.matchMedia();
        desktopMotion.add(canScrubVideo.media, () => { motion(gsap); });
      } catch (error) {
        console.error('Could not load desktop animations', error);
      } finally {
        motionPending = false;
      }
    }

    gallerySwiper = new Swiper(galleryEl, {
      modules: [FreeMode],
      slidesPerView: 'auto',
      spaceBetween: 12,
      slidesOffsetBefore: 16,
      slidesOffsetAfter: 16,
      breakpoints: { 768: { slidesOffsetBefore: 32, slidesOffsetAfter: 32 } },
      freeMode: { enabled: true, momentumRatio: 0.6 },
      grabCursor: true,
      speed: 500,
    });

    function syncVideoMode() {
      if (canScrubVideo.matches) loadDesktopMotion();
      else {
        videoEnabled = false;
        videoReady = false;
      }
      queueScroll();
    }

    async function syncPhoneLayout() {
      phoneLayout = phoneViewport.matches;
      await tick();
      if (disposed) return;

      gallerySwiper.update();
      gallerySwiper.slideTo(0, 0);
      syncMobileMotion();
      queueScroll();
    }

    const chatTimer = setTimeout(() => {
      const chat = document.querySelector('.cw-btn');
      if (chat) chatDock.appendChild(chat);
    }, 3000);

    cookieVisible = !localStorage.getItem('cookies');

    canScrubVideo.addEventListener('change', syncVideoMode);
    mobileMotion.addEventListener('change', syncMobileMotion);
    phoneViewport.addEventListener('change', syncPhoneLayout);
    document.addEventListener('visibilitychange', queueScroll);
    window.addEventListener('scroll', queueScroll, { passive: true });
    window.addEventListener('resize', queueScroll, { passive: true });
    syncVideoMode();
    syncMobileMotion();

    return () => {
      disposed = true;
      unsubscribe();
      whenNear.disconnect();
      mobileReveals.disconnect();
      desktopMotion?.revert();
      gallerySwiper.destroy();
      map?.remove();
      clearTimeout(chatTimer);
      cancelAnimationFrame(nextFrame);
      canScrubVideo.removeEventListener('change', syncVideoMode);
      mobileMotion.removeEventListener('change', syncMobileMotion);
      phoneViewport.removeEventListener('change', syncPhoneLayout);
      document.removeEventListener('visibilitychange', queueScroll);
      window.removeEventListener('scroll', queueScroll);
      window.removeEventListener('resize', queueScroll);
    };
  });
</script>

{#if cookieVisible}
  <div class="cookie">
    <p class="cookie-text">{cookie.text || ''}</p>
    <div class="cookie-actions">
      <button class="cookie-btn" type="button" on:click={() => closeCookies('accepted')}>{cookie.accept || 'Accept'}</button>
      <button class="cookie-link" type="button" on:click={() => closeCookies('settings')}>{cookie.settings || 'Settings'}</button>
    </div>
  </div>
{/if}

<svelte:window on:keydown={closeMenuOnEscape} />

<header class="top" class:top-solid={headerSolid || menuOpen} class:top-hidden={headerHidden}>
  <a class="top-logo" href="#hero" on:click={() => (menuOpen = false)}>{title}</a>
  <a class="top-phone-mobile" href={phoneHref} aria-label="Call the sales office">
    <i class="fa-solid fa-phone" aria-hidden="true"></i>
  </a>
  <button class="top-toggle" type="button" bind:this={menuToggle} aria-expanded={menuOpen} aria-controls="top-nav"
    aria-label={menuOpen ? 'Close' : 'Menu'} on:click={() => (menuOpen = !menuOpen)}>
    <span class="top-toggle-icon" aria-hidden="true"></span>
  </button>
  <nav class="top-nav" class:top-nav-open={menuOpen} id="top-nav" aria-label="Main navigation">
    <a class="link-line" href="#catalog" on:click={() => (menuOpen = false)}>Homes</a>
    <a class="link-line" href="#location" on:click={() => (menuOpen = false)}>Location</a>
    <a class="link-line" href="#progress" on:click={() => (menuOpen = false)}>Progress</a>
    <a class="link-line" href="#questions" on:click={() => (menuOpen = false)}>Questions</a>
    <a class="link-line top-phone" href={phoneHref}>{phone}</a>
    <a class="link-line top-call" href="#visit" on:click|preventDefault={() => { menuOpen = false; openCallback(); }}>Call me back</a>
    <a class="btn btn-accent top-btn" href="#visit" on:click={() => (menuOpen = false)}>Book a viewing</a>
  </nav>
</header>

{#snippet catalogueFilters()}
  <div data-mobile-reveal class="filter" style="margin-top: 44px">
    <p class="filter-label">Bedrooms</p>
    <div class="chips">
      {#each roomOptions as r}
        <button type="button" class="chip" class:chip-on={rooms.includes(r)} aria-pressed={rooms.includes(r)} on:click={() => toggleRooms(r)}>
          {r === 0 ? 'Studio' : r}
        </button>
      {/each}
    </div>
  </div>

  <div data-mobile-reveal class="filter">
    <p class="filter-label">Area, m²</p>
    <div class="pair">
      <input class="field" type="number" placeholder="from" aria-label="Minimum area in square metres" bind:value={areaFrom} />
      <input class="field" type="number" placeholder="to" aria-label="Maximum area in square metres" bind:value={areaTo} />
    </div>
  </div>

  <div data-mobile-reveal class="filter">
    <p class="filter-label">Price, £</p>
    <div class="pair">
      <input class="field" type="number" placeholder="from" aria-label="Minimum price in pounds" bind:value={priceFrom} />
      <input class="field" type="number" placeholder="to" aria-label="Maximum price in pounds" bind:value={priceTo} />
    </div>
  </div>

  <div data-mobile-reveal class="filter">
    <p class="filter-label">Floor</p>
    <div class="pair">
      <input class="field" type="number" placeholder="from" aria-label="Minimum floor" bind:value={floorFrom} />
      <input class="field" type="number" placeholder="to" aria-label="Maximum floor" bind:value={floorTo} />
    </div>
  </div>

  <div data-mobile-reveal class="filter filter-search" style="margin-top: 28px">
    <input class="field" type="text" placeholder="Home number, for example QS-1204" aria-label="Home number" bind:value={query} />
    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
  </div>

  <div data-mobile-reveal class="filter" style="margin-top: 8px">
    <select class="field field-select" bind:value={sort} aria-label="Sort">
      {#each sorts as s}
        <option value={s.value}>{s.label}</option>
      {/each}
    </select>
  </div>
{/snippet}

<main>
  <section id="hero" class="hero" bind:this={heroEl}>
    <div class="hero-stage">
      <picture class="hero-media" style:--hero-poster-scale={heroPosterScale}>
        <source media="(max-width: 767px)" srcset="/media/gallery/hero-mobile.webp" />
        <img src="/media/gallery/hero-desktop.webp" alt="" width="1600" height="905" fetchpriority="high" />
      </picture>
      {#if videoEnabled}
        <video
          class="hero-video"
          bind:this={heroVideo}
          src={quayVideo}
          muted
          playsinline
          preload="auto"
          on:loadeddata={() => { videoReady = true; queueScroll(); }}
          style="opacity: {videoReady ? 1 : 0}"
        ></video>
      {/if}
      <div class="hero-scrim hero-scrim-top"></div>
      <div class="hero-scrim hero-scrim-bottom"></div>
      <h1 class="hero-title">
        <span class="hero-line hero-line-1">Larch</span>
        <span class="hero-line hero-line-2">Quay</span>
      </h1>
      <div class="hero-copy">
        <p style="max-width: 36ch">Homes on the old timber quay, nine minutes by water tram from the old town.</p>
        <a class="btn btn-accent" href="#catalog" style="margin-top: 28px">See the homes</a>
      </div>
    </div>
  </section>

  <section id="about" class="about wrap">
    <h2 data-mobile-reveal class="section-title">{about.title || ''}</h2>
    <div data-mobile-reveal class="about-lead" style="margin-top: 24px">{@html aboutParts[0] || ''}</div>

    <div class="row g-3 about-mosaic" style="margin-top: 72px">
      <div class="col-8">
        <div data-mobile-reveal="photo" class="about-photo" style="aspect-ratio: 16 / 10">
          <img loading="lazy" decoding="async" src={quayAerial} alt="Larch Quay from the air: four buildings, the Larch Store and three cranes on the granite edge" />
          <div class="about-paper" style="width: 320px">{@html aboutParts[1] || ''}</div>
        </div>
      </div>
      <div class="col-4">
        <div data-mobile-reveal class="about-tile" style="aspect-ratio: 448 / 342">
          <svg viewBox="0 0 440 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label={about.mapLabel || ''}>
            <path
              class="about-water"
              fill-rule="evenodd"
              d="M0 164C22 160 44 172 70 176C96 180 118 168 150 170C176 172 190 186 214 182L292 170L290 140L326 136L330 158L372 150L388 120C404 108 420 118 440 112V256C420 262 400 252 372 258C330 266 300 248 262 252L214 256C172 262 150 248 110 258C70 268 40 252 0 262ZM400 126C396 154 378 182 348 202L342 196C370 178 386 152 390 126Z"
            />
            <circle class="about-dot" cx="252" cy="160" r="8" />
          </svg>
        </div>
        <dl class="about-facts" style="margin-top: 28px">
          {#each facts as fact}
            <div data-mobile-reveal class="about-fact">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          {/each}
        </dl>
      </div>
    </div>

    <div class="row g-3 about-film" style="margin-top: 120px">
      <div class="col-8">
        <div class="ratio ratio-16x9">
          {#if filmOpen}
            <video bind:this={filmPlayer} src={quayVideo}
              poster={phoneLayout ? '/media/photos/crane-dusk.webp' : '/media/photos/quay-arrival.webp'}
              aria-label={film.title} controls autoplay muted playsinline preload="metadata"></video>
          {:else}
            <button class="film-play" type="button" aria-label={'Play ' + (film.title || 'the film')} on:click={openFilm}>
              <picture>
                <source media="(max-width: 767px)" srcset="/media/photos/crane-dusk.webp" />
                <img src="/media/photos/quay-arrival.webp" alt="" width="1400" height="788" loading="lazy" decoding="async" />
              </picture>
              <span class="film-play-icon" aria-hidden="true"></span>
            </button>
          {/if}
        </div>
      </div>
      <div class="col-4 about-film-text">
        <p class="about-film-title"><em>{film.title || ''}</em></p>
        <p class="about-film-caption" style="margin-top: 20px">{film.caption || ''}</p>
      </div>
    </div>
  </section>

  <section id="features" class="features wrap">
    <div class="row">
      <div class="col-4">
        <div data-mobile-reveal class="features-head">
          <h2 class="section-title features-title">Built around <br />the water</h2>
        </div>
      </div>
      <div class="col-8">
        {#each advantages as adv, i}
          <div class="row feature-row">
            <div class="col-6">
              <h3 data-mobile-reveal class="feature-title">
                <img loading="lazy" decoding="async" class="feature-icon" src={icons[adv.icon]} alt="" style="width: 24px; height: 24px" />
                {adv.title}
              </h3>
              <p data-mobile-reveal class="feature-text">{@html adv.text}</p>
            </div>
            <div class="col-6 feature-side">
              <div data-mobile-reveal="photo-up" class="feature-photo" style:--feature-width={photoSizes[i % 3].w + 'px'} style:--feature-ratio={photoSizes[i % 3].ratio}>
                <img loading="lazy" decoding="async"
                  src={featurePhotos[i] ? featurePhotos[i].src : ''}
                  alt={featurePhotos[i] ? featurePhotos[i].alt : ''}
                />
              </div>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <SpecialOffers {config} onBook={openCallback} />

  <section id="gallery" class="gallery">
    <div class="opening" bind:this={openingEl} style:--mobile-opening-progress={mobileOpeningProgress}>
      <div class="opening-stage">
        <div class="opening-window" bind:this={openingWindow}>
          <img loading="lazy" decoding="async" src="/media/photos/crane-dusk.webp" alt="A restored portal crane lit on the quay at dusk" bind:this={openingImg} />
        </div>
      </div>
    </div>
    <div data-mobile-reveal class="gallery-head" style="padding: 0 32px">
      <h2 class="section-title">The quay in pictures</h2>
      <span class="gallery-count">{gallery.length} views</span>
    </div>
    <div class="swiper gallery-row" bind:this={galleryEl} style:--mobile-opening-progress={mobileOpeningProgress}>
      <div class="swiper-wrapper">
        {#each shownGallery as module (module.items[0])}
          <div class="swiper-slide gallery-module gallery-{module.type}" style:--gallery-width={galleryWidths[module.type]}>
            {#each module.items as index (index)}
              <button data-mobile-reveal="gallery" class="gallery-shot" type="button" on:click={() => openLightbox(index)}>
                <img loading="lazy" decoding="async" src={gallery[index].src} alt={gallery[index].alt} />
              </button>
            {/each}
          </div>
        {/each}
      </div>
    </div>
  </section>

  <section id="catalog" class="catalog wrap" bind:this={catalogEl}>
    <div class="row">
      <div class="col-4">
        <h2 data-mobile-reveal class="section-title">Choose a home</h2>
        <div class="catalog-side">
          {#if phoneLayout}
            <button type="button" class="mobile-filter-toggle" on:click={() => filterDialog.showModal()}>
              <span class="filter-toggle-label"><i class="fa-solid fa-sliders" aria-hidden="true"></i> Filters</span>
              <span>{resultLabel}</span>
            </button>
            <dialog class="mobile-filter-dialog" aria-labelledby="filter-title" bind:this={filterDialog}>
              <div class="mobile-filter-header">
                <h3 id="filter-title">Filters</h3>
                <button type="button" class="mobile-filter-close" aria-label="Close filters" on:click={() => filterDialog.close()}>
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </div>
              <div class="mobile-filter-fields">
                {@render catalogueFilters()}
              </div>
              <div class="mobile-filter-actions">
                <button type="button" class="mobile-filter-clear" on:click={clearFilters}>Clear filters</button>
                <button type="button" class="btn btn-accent" on:click={() => filterDialog.close()}>Show {resultLabel}</button>
              </div>
            </dialog>
          {:else}
            {@render catalogueFilters()}
            <a data-mobile-reveal class="catalog-clear link-line" href="#catalog" on:click|preventDefault={clearFilters}>Clear filters</a>
          {/if}
        </div>
      </div>
      <div class="col-8">
        {#if catalogueStatus === 'ready'}
          <FlatList {groups} total={flats.length} activeId={activeFlat?.id} {favorites} {config} onOpen={openFlat} onFavorite={toggleFavorite} />
        {:else if catalogueStatus === 'error'}
          <p role="status">Homes could not load.</p>
          <button type="button" class="btn btn-accent" on:click={loadCatalogue}>Try again</button>
        {:else}
          <p class="catalogue-loading" role="status">Loading homes…</p>
        {/if}
      </div>
    </div>
  </section>
  <section id="location" class="location">
    <div class="location-map-frame" class:location-map-ready={mapReady}>
      <div class="location-map" bind:this={mapEl}></div>
      {#if !mapReady}
        <picture class="location-preview">
          <source media="(max-width: 767px)" srcset="/media/photos/location-mobile.webp" />
          <img src="/media/photos/location-desktop.webp" alt="Map of the docks around Larch Quay" width="1440" height="900" loading="lazy" decoding="async" />
        </picture>
        <p class="location-credit"><a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></p>
      {/if}
    </div>
    {#if mapUnavailable}
      <p class="map-message" role="status">The map is temporarily unavailable.</p>
    {/if}
    <div data-mobile-reveal class="location-card">
      <h2 class="location-title">Around the quay</h2>
      <ul class="location-list" style="margin-top: 28px">
        {#each places as place, i}
          <li>
            <button data-mobile-reveal class="location-place" class:location-place-on={mapActive === i} type="button"
              disabled={!mapReady} on:click={() => flyToPlace(i)}>
              <span class="location-name">{place.name}</span>
              <span class="location-time">{place.distance}</span>
            </button>
          </li>
        {/each}
      </ul>
    </div>
  </section>

  <section id="mortgage" class="mortgage wrap" bind:this={mortgageEl}>
    <div class="row">
      <div class="col-3 mortgage-side">
        <h2 data-mobile-reveal class="section-title">Monthly payments</h2>
        <p class="mortgage-line" style="margin-top: 28px">Prices from the catalogue, shown as a monthly repayment. Rates are indicative.</p>

        <div class="calc" style="margin-top: 56px">
          <label data-mobile-reveal class="calc-control">
            <span class="calc-label">Deposit</span>
            <span class="calc-value">{deposit} %</span>
            <input
              class="calc-range"
              type="range"
              name="deposit"
              min={deposits[0]}
              max={deposits[deposits.length - 1]}
              step="1"
              value={deposit}
              on:input={onCalc}
            />
          </label>
          <label data-mobile-reveal class="calc-control">
            <span class="calc-label">Term</span>
            <span class="calc-value">{term} years</span>
            <input class="calc-range" type="range" name="term" min={terms[0]} max={terms[terms.length - 1]} step="1" value={term} on:input={onCalc} />
          </label>
          <label data-mobile-reveal class="calc-control">
            <span class="calc-label">Rate</span>
            <span class="calc-value" aria-hidden="true">{rates[rateIndex]} %</span>
            <input class="calc-range" type="range" name="rate" min="0" max={rates.length - 1} step="1"
              value={rateIndex} aria-label="Rate" aria-valuetext={rates[rateIndex] + '%'} on:input={onCalc} />
          </label>
        </div>

        <a data-mobile-reveal class="link-line mortgage-ask" href="#visit" on:click|preventDefault={openCallback}>Ask about a mortgage</a>
      </div>

      <div class="offset-1 col-8">
        <div class="mortgage-list">
          {#each calcGroups as group}
            <div class="mortgage-group">
              <h3 class="mortgage-group-title">{group.title}</h3>
              {#each calcRows as row, i}
                {#if row.rooms === group.rooms}
                  <div class="mortgage-row">
                    <div class="mortgage-row-main">
                      <span>{group.label}, {area(row.area)}</span>
                      <span class="mortgage-pay" aria-label={perMonth(row.monthly)}>
                        {#each figure(row.monthly) as ch, k}
                          {#if digits.indexOf(ch) > -1}
                            <span class="roll-col" aria-hidden="true"><span class="roll-strip" style="top: -{Number(ch) * 1.4}em; transition-delay: {k * 45}ms">{#each digits as d}<span>{d}</span>{/each}</span></span>
                          {:else}
                            <span aria-hidden="true">{ch}</span>
                          {/if}
                        {/each}
                        <span aria-hidden="true">&nbsp;a month</span>
                      </span>
                    </div>
                    <p class="mortgage-row-note">{pounds(row.price)} in {row.building}</p>
                  </div>
                {/if}
              {/each}
            </div>
          {/each}
          <div class="mortgage-photo">
            <img loading="lazy" decoding="async" src={interior1} alt="A kitchen with windows from floor to ceiling, looking into the courtyard birches" />
          </div>
        </div>
      </div>
      <a class="link-line mortgage-ask-phone" href="#visit" on:click|preventDefault={openCallback}>Ask about a mortgage</a>
    </div>
  </section>

  <section id="progress" class="progress-section">
    <div class="progress-panel">
      {#if construction.length}
        {@const coverPhoto = construction[construction.length - 1].photos[0]}
        <picture>
          {#if coverPhoto === phoneProgressCover}
            <source media="(max-width: 767px)" srcset={coverPhoto.replace(/\.png$/, '-mobile.webp')} />
          {/if}
          <img loading="lazy" decoding="async" class="progress-img progress-img-on" src={coverPhoto.replace(/\.png$/, '.webp')} alt="" />
        </picture>
      {/if}
      <div class="progress-shade"></div>
      <div class="progress-band">
        <span class="progress-month">2026</span>
        <h2 data-mobile-reveal class="progress-title">Construction</h2>
        <span class="progress-fact">March to October</span>
      </div>
    </div>
    {#each construction as item, i}
      <div class="progress-panel" class:progress-phone-hidden={!phoneProgressMonths.has(item.month)}>
        {#each item.photos as photo, n}
          <picture>
            {#if phoneProgressMonths.has(item.month)}
              <source media="(max-width: 767px)" srcset={photo.replace(/\.png$/, '-mobile.webp')} />
            {/if}
            <img loading="lazy" decoding="async"
              class="progress-img"
              class:progress-img-on={progressAir[i] ? n === 0 : n === 1}
              src={photo.replace(/\.png$/, '.webp')}
              alt={monthTitle(item.month) + ', ' + (n === 0 ? 'from the air' : 'on the ground')}
            />
          </picture>
        {/each}
        <div class="progress-shade"></div>
        <div class="progress-band">
          <span class="progress-month">{monthTitle(item.month)}</span>
          <h3 class="progress-title">{item.title}</h3>
          <div class="progress-fact">{@html item.html}</div>
        </div>
        <div class="progress-switch">
          <button type="button" class:progress-switch-on={!progressAir[i]} on:click={() => showShot(i, false)}>On the ground</button>
          <button type="button" class:progress-switch-on={progressAir[i]} on:click={() => showShot(i, true)}>From the air</button>
        </div>
      </div>
    {/each}
  </section>

  <section id="news" class="news wrap" bind:this={newsEl}>
    <div class="row">
      {#if !phoneLayout}
        <div class="col-5">
          <div class="news-photo">
            {#each news as item, i}
              <img loading="lazy" decoding="async" class:news-photo-on={i === newsActive} src={item.image.replace(/\.png$/, '.webp')} alt={item.title} />
            {/each}
          </div>
        </div>
      {/if}
      <div class="offset-1 col-6">
        <h2 data-mobile-reveal class="section-title">News from the quay</h2>
        <div class="news-list" style="margin-top: 48px">
          {#each (phoneLayout ? news.slice(0, 4) : news) as item, i}
            <div
              class="news-item"
              class:news-item-on={i === newsActive}
              bind:this={newsRows[i]}
              on:mouseenter={() => (newsActive = i)}
            >
              {#if phoneLayout}
                <img data-mobile-reveal="photo" class="news-mobile-photo" loading="lazy" decoding="async"
                  src={i === 0 ? '/media/photos/crane-dusk.webp' : item.image.replace(/\.png$/, '.webp')} alt="" />
              {/if}
              <p class="news-date">{newsDate(item.date)}</p>
              <h3 class="news-title">{item.title}</h3>
              <div class="news-text">
                {#if phoneLayout}
                  {item.html.replace(/<[^>]*>/g, ' ').trim().match(/^.*?[.!?](?=\s|$)/)?.[0] || item.title}
                {:else}
                  {@html item.html}
                {/if}
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </section>

  <section id="questions" class="questions">
    <div class="row questions-field">
      <div class="col-5 questions-side">
        <h2 data-mobile-reveal class="section-title">Questions</h2>
        <ul class="questions-facts" style="margin-top: 32px">
          {#each officeFacts as fact}
            <li data-mobile-reveal>{fact}</li>
          {/each}
        </ul>

        <div class="faq" style="margin-top: 36px">
          {#each faq as item, i}
            <div data-mobile-reveal class="faq-item" class:faq-item-open={faqOpen === i}>
              <button class="faq-q" type="button" aria-expanded={faqOpen === i} on:click={() => toggleFaq(i)}>
                <span>{item.q}</span>
                <span class="faq-chevron" aria-hidden="true"></span>
              </button>
              {#if faqOpen === i}
                <div class="faq-a" transition:slide={{ duration: 320 }}>{@html item.a}</div>
              {/if}
            </div>
          {/each}
        </div>

        <div class="questions-actions" style="margin-top: 40px">
          <button class="btn btn-accent" type="button" on:click={openLead}>Book a viewing</button>
          <a class="link-line" href="#visit" on:click|preventDefault={openCallback} style="margin-left: 28px">Call me back</a>
        </div>
      </div>

      <div class="offset-1 col-6">
        <div class="questions-pics">
          <div data-mobile-reveal="photo" class="questions-tall">
            <img loading="lazy" decoding="async" src="/media/photos/interior-living.webp" alt="A living room in Quayside looking out over the water" />
          </div>
          <div data-mobile-reveal class="questions-square">
            <img loading="lazy" decoding="async" src="/media/photos/facade-detail.webp" alt="" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="visit" class="visit">
    <img loading="lazy" decoding="async" class="visit-photo" src="/media/photos/dusk-promenade.webp" alt="The promenade along the granite edge at dusk" />
    <div data-mobile-reveal class="visit-card">
      <h2 class="visit-title">{visit.title || ''}</h2>
      <p class="visit-address" style="margin-top: 18px">{visit.address || ''}</p>
      <dl class="visit-hours" style="margin-top: 20px">
        {#each visit.hours || [] as line}
          <div>
            <dt>{hoursDays(line)}</dt>
            <dd>{hoursTime(line)}</dd>
          </div>
        {/each}
      </dl>
      <p class="visit-phone" style="margin-top: 16px">
        <a class="link-line" href={'tel:' + (visit.phone || '').replace(/\s/g, '')}>{visit.phone || ''}</a>
      </p>

      <form class="visit-form" on:submit|preventDefault={sendVisit} style="margin-top: 28px">
        <input class="visit-field" type="text" name="name" placeholder={visitFields.name} bind:value={visitName} />
        <input class="visit-field" type="tel" name="phone" placeholder={visitFields.phone} bind:value={visitPhone} />
        <select class="visit-field visit-select" name="time" bind:value={visitTime}>
          <option value="">{visitFields.time}</option>
          {#each visitFields.timeOptions || [] as option}
            <option value={option}>{option}</option>
          {/each}
        </select>
        {#if visitSent || visitMessage}
          <p class="visit-done">{visitMessage}</p>
        {:else}
          <p class="visit-note">{visit.note || ''}</p>
        {/if}
        <button class="btn btn-accent visit-btn" type="submit">{visit.button || ''}</button>
      </form>
    </div>
  </section>

  <footer id="footer" class="footer">
    <div class="footer-photo">
      <img loading="lazy" decoding="async" src="/media/photos/cranes-dusk.webp" alt="" />
    </div>
    <div class="footer-side">
      <a data-mobile-reveal class="footer-mark" href="#hero">{title}</a>
      <nav class="footer-menu" style="margin-top: 40px">
        {#each footerMenu as item}
          <a data-mobile-reveal href={item.href}>{item.label}</a>
        {/each}
      </nav>
      <div data-mobile-reveal class="footer-info" style="margin-top: 64px">
        <div class="footer-contact">
          <a class="link-line" href={'tel:' + (contact.phone || '').replace(/\s/g, '')}>{contact.phone || ''}</a>
          <a class="link-line" href={'mailto:' + (contact.email || '')}>{contact.email || ''}</a>
          <span>{contact.address || ''}</span>
        </div>
        <div class="footer-social">
          {#each footer.social || [] as item}
            <a class="link-line" href={item.url}>{item.name}</a>
          {/each}
        </div>
      </div>
      <div class="footer-legal">
        <p>{footer.legal || ''}</p>
        <p>{footer.credits || ''}</p>
        <div class="footer-chat" bind:this={chatDock}></div>
      </div>
    </div>
  </footer>
</main>

{#if lightboxIndex > -1}
  <Lightbox items={gallery} start={lightboxIndex} />
{/if}

{#if activeFlat}
  <FlatModal flat={activeFlat} catalogue={flats} {favorites} {config} onOpen={openFlat} onFavorite={toggleFavorite} />
{/if}

{#if leadOpen}
  <ModalLead texts={visit} {config} />
{/if}

{#if callbackOpen}
  <ModalCallback texts={callback} {config} />
{/if}

<style>
  .top {
    position: fixed;
    inset: 0 0 auto;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: clamp(16px, 2.8vw, 40px);
    height: 84px;
    padding: 0 var(--margin);
    font-size: 15px;
    transition: transform 0.35s var(--ease-out), background-color 0.25s ease;
  }

  .top-solid {
    background: var(--bg);
  }

  .top-hidden:not(:focus-within) {
    transform: translateY(-100%);
  }

  .top-logo {
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .top-nav {
    display: flex;
    align-items: center;
    gap: clamp(12px, 1.7vw, 24px);
  }

  .top-toggle,
  .top-phone-mobile,
  .mobile-filter-toggle,
  .mortgage-ask-phone {
    display: none;
  }

  .hero {
    position: relative;
  }

  .hero-stage {
    position: relative;
    width: 100%;
    height: 100vh;
    height: 100svh;
    overflow: hidden;
    background: #c6c7c6;
  }

  .hero-media,
  .hero-media img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .hero-media img {
    object-fit: cover;
  }

  @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
    .hero {
      height: 210svh;
    }

    .hero-stage {
      position: sticky;
      top: 0;
    }
  }

  .hero-video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 1.2s var(--ease-soft);
    will-change: opacity;
  }

  .hero-scrim {
    position: absolute;
    pointer-events: none;
    will-change: opacity;
  }

  .hero-scrim-top {
    top: 0;
    left: 0;
    width: 62%;
    height: 52%;
    background: radial-gradient(ellipse at 0% 0%, rgba(238, 236, 234, 0.62) 0%, rgba(238, 236, 234, 0) 70%);
  }

  .hero-scrim-bottom {
    right: 0;
    bottom: 0;
    width: 80%;
    height: 52%;
    background: radial-gradient(ellipse at 100% 100%, rgba(238, 236, 234, 0.62) 0%, rgba(238, 236, 234, 0) 70%);
  }

  .hero-title {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2;
    display: grid;
    grid-template-rows: auto 1fr auto;
    font-size: var(--step-display);
  }

  .hero-line {
    position: relative;
    display: block;
    font-size: var(--step-display);
    font-weight: 300 !important;
    font-optical-sizing: auto;
    line-height: 0.9 !important;
    letter-spacing: -0.05em;
    white-space: nowrap;
    will-change: transform;
  }

  .hero-line-1 {
    grid-row: 1;
    padding: 0 var(--margin);
    padding-top: calc(72px + 0.032em);
  }

  .hero-line-2 {
    grid-row: 3;
    padding-left: 28vw;
    padding-bottom: 0;
    margin-bottom: calc(24px - 0.203em);
  }

  .hero-copy {
    position: absolute;
    z-index: 3;
    top: 38%;
    left: var(--margin);
    font-size: var(--step-body);
    line-height: 1.5;
  }

  .hero-copy > * {
    position: relative;
    top: 0;
    will-change: top, opacity;
  }

  .about {
    padding-top: 180px;
  }

  .about-lead {
    max-width: 50%;
    font-size: var(--step-lead);
    line-height: 1.35;
  }

  .about-photo {
    position: relative;
    overflow: hidden;
    background: var(--surface);
    clip-path: inset(0);
    will-change: clip-path;
  }

  .about-photo img {
    position: relative;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 15% 50%;
    transition: opacity 0.9s var(--ease-soft);
    will-change: object-position, opacity;
  }

  .about-paper {
    max-width: 100%;
    position: absolute;
    top: 0;
    right: 0;
    padding: 20px;
    background: var(--paper);
    font-size: var(--step-body);
    line-height: 1.5;
    will-change: transform;
  }

  .about-tile {
    background: var(--field-1);
    overflow: hidden;
    will-change: transform;
  }

  .about-tile svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .about-water {
    fill: var(--ink);
  }

  .about-dot {
    fill: var(--ink);
  }

  .about-facts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px var(--gutter);
  }

  .about-fact {
    position: relative;
    will-change: transform, opacity, top;
  }

  .about-fact dt {
    font-size: var(--step-small);
    color: var(--muted);
  }

  .about-fact dd {
    margin-top: 4px !important;
    font-size: var(--step-body);
    line-height: 1.35;
  }

  .about-film .ratio {
    aspect-ratio: 16 / 9;
  }

  .about-film video,
  .film-play,
  .film-play img {
    display: block;
    width: 100%;
    height: 100%;
  }

  .about-film video {
    object-fit: contain;
    background: var(--ink);
  }

  .film-play {
    position: relative;
    padding: 0;
    border: 0;
    background: var(--surface);
  }

  .film-play img {
    object-fit: cover;
  }

  .film-play-icon {
    position: absolute;
    inset: 50% auto auto 50%;
    display: grid;
    width: 56px;
    height: 56px;
    place-items: center;
    background: var(--paper);
    transform: translate(-50%, -50%);
  }

  .film-play-icon::before {
    width: 0;
    height: 0;
    margin-left: 3px;
    border-block: 7px solid transparent;
    border-left: 11px solid var(--ink);
    content: '';
  }

  .about-film-text {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }

  .about-film-title {
    max-width: 7em;
    font-size: var(--step-head);
    font-weight: 300;
    line-height: 0.95;
    letter-spacing: -0.03em;
  }

  .about-film-caption {
    max-width: 28ch;
    margin-top: 24px !important;
    color: var(--muted);
  }

  .features {
    padding-top: 200px;
    padding-bottom: 160px;
  }

  .features-head {
    position: sticky;
    top: 140px;
    padding-right: 24px;
    will-change: transform, opacity;
  }

  .features-title {
    white-space: nowrap;
  }

  .feature-row {
    margin-bottom: 72px;
    will-change: transform;
  }

  .feature-row:last-child {
    margin-bottom: 0;
  }

  .feature-title {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: var(--step-lead) !important;
    line-height: 1.15 !important;
    letter-spacing: -0.01em;
  }

  .feature-icon {
    flex: none;
    object-fit: contain;
    filter: drop-shadow(0 4px 10px rgba(51, 50, 49, 0.05));
    will-change: transform;
  }

  .feature-text {
    max-width: 34ch;
    margin-top: 14px !important;
  }

  .feature-side {
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
  }

  .feature-photo {
    width: var(--feature-width);
    max-width: 100%;
    aspect-ratio: var(--feature-ratio);
    overflow: hidden;
    background: var(--surface);
    clip-path: inset(0);
    transition: box-shadow 0.5s var(--ease-out);
    will-change: transform, box-shadow, clip-path;
  }

  .feature-photo:hover {
    box-shadow: 0 40px 100px rgba(51, 50, 49, 0.08);
  }

  .feature-photo img {
    position: relative;
    top: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.05);
    will-change: transform, top;
  }

  .gallery {
    padding-top: 0;
    padding-bottom: 180px;
  }

  .opening {
    position: relative;
    height: 200vh;
    margin-bottom: 150px;
  }

  .opening-stage {
    position: sticky;
    top: 0;
    height: 100vh;
    overflow: hidden;
  }

  .opening-window {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    margin: auto;
    overflow: hidden;
    background: var(--ink);
  }

  .opening-window img {
    position: absolute;
    top: 50%;
    left: 50%;
    display: block;
    width: 100vw;
    height: 100vh;
    max-width: none;
    margin: -50vh 0 0 -50vw;
    object-fit: cover;
    object-position: 50% 60%;
    will-change: transform;
  }

  .gallery-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 32px;
  }

  .gallery-count {
    font-size: var(--step-body);
    color: var(--muted);
  }

  .gallery-row {
    width: 100%;
    will-change: transform;
  }

  .gallery-module {
    display: flex;
    width: var(--gallery-width);
    height: 68vh;
    flex-direction: column;
    gap: 12px;
    max-width: 88vw;
  }

  .gallery-shot {
    position: relative;
    padding: 0;
    border: 0;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    cursor: pointer;
    background: var(--surface);
    transition: box-shadow 0.6s var(--ease-out);
    will-change: transform, box-shadow;
  }

  .gallery-shot:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }

  .gallery-shot:hover {
    box-shadow: 0 50px 120px rgba(51, 50, 49, 0.1);
  }

  .gallery-shot img {
    position: relative;
    top: -6px;
    display: block;
    width: 100%;
    height: calc(100% + 12px);
    object-fit: cover;
    transition: transform 0.9s var(--ease-out);
    will-change: transform;
  }

  .gallery-shot:hover img {
    transform: scale(1.04);
  }

  .catalog {
    padding-top: 168px;
    padding-bottom: 176px;
    background: var(--surface);
  }

  .catalogue-loading {
    min-height: 280px;
  }

  .catalog-side {
    position: sticky;
    top: 112px;
  }

  .filter {
    position: relative;
    margin-top: 22px;
    will-change: top, opacity;
  }

  .filter-label {
    margin-bottom: 8px !important;
    font-size: var(--step-small);
    line-height: 1.4;
    color: var(--muted);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .chip {
    min-width: 54px;
    height: 46px;
    padding: 0 16px;
    border: 0;
    border-radius: 0;
    background: var(--paper);
    font-size: var(--step-body);
    line-height: 1;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 140ms var(--ease-out);
    will-change: transform;
  }

  .chip:hover {
    background: var(--bg);
  }

  .chip:active {
    transform: scale(0.95);
  }

  .chip:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }

  .chip-on,
  .chip-on:hover {
    background: var(--accent);
    color: var(--accent-ink);
  }

  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }

  .field {
    display: block;
    min-width: 0;
    width: 100%;
    height: 48px;
    padding: 0 14px;
    border: 0;
    border-radius: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--font);
    font-size: var(--step-body);
    font-variant-numeric: tabular-nums;
    -moz-appearance: textfield;
    appearance: textfield;
    transition: background-color 160ms ease, outline-color 160ms ease;
  }

  .field::placeholder {
    color: var(--muted);
    opacity: 1;
  }

  .field::-webkit-outer-spin-button,
  .field::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  .field:hover {
    background-color: #fbfaf8;
  }

  .field:focus {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }

  .field-select {
    padding-right: 44px;
    appearance: none;
    cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23333231' stroke-width='1.6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
  }

  .filter-search .field {
    padding-right: 40px;
  }

  .filter-search i {
    position: absolute;
    top: 50%;
    right: 16px;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .catalog-clear {
    display: inline-block;
    margin-top: 22px;
    font-size: var(--step-body);
  }

  .cookie {
    position: fixed;
    z-index: 10000;
    right: var(--margin);
    bottom: max(16px, env(safe-area-inset-bottom));
    left: var(--margin);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 24px;
    width: max-content;
    max-width: calc(100% - 2 * var(--margin));
    padding: 12px 16px;
    box-shadow: 0 4px 24px rgb(0 0 0 / 12%);
    background: #ffffff;
    color: #333333;
    font-family: 'Montserrat', Arial, sans-serif;
    font-size: 13px;
    line-height: 1.45;
  }

  .cookie-text {
    max-width: 250px;
  }

  .cookie-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .cookie-btn,
  .cookie-link {
    height: 36px;
    padding: 0 16px;
    border: 0;
    border-radius: 0;
    font-family: 'Montserrat', Arial, sans-serif !important;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, transform 140ms var(--ease-out);
  }

  .cookie-btn {
    background: #333231;
    color: #ffffff;
  }

  .cookie-btn:hover {
    background: #1f1e1d;
  }

  .cookie-link {
    background: #ececec;
    color: #333333;
  }

  .cookie-link:hover {
    background: #e0e0e0;
  }

  .cookie-btn:active,
  .cookie-link:active {
    transform: scale(0.96);
  }

  .location {
    position: relative;
    height: 100vh;
    overflow: hidden;
    background: var(--surface);
  }

  .location-map-frame,
  .location-map,
  .location-preview,
  .location-preview img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .location-preview {
    pointer-events: none;
  }

  .location-preview img {
    object-fit: cover;
  }

  .location-map-frame:not(.location-map-ready) .location-map {
    opacity: 0;
  }

  .location-credit {
    position: absolute;
    right: 0;
    bottom: 0;
    padding: 2px 6px;
    background: var(--paper);
    color: var(--muted);
    font-size: 11px;
  }

  .location-card {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(var(--margin) + (100% - 2 * var(--margin) - 3 * var(--gutter)) / 4 + var(--gutter));
    width: calc((100% - 2 * var(--margin) - 3 * var(--gutter)) / 4);
    height: max-content;
    min-height: 52vh;
    margin: auto 0;
    padding: 36px 24px 32px;
    background: var(--ink);
    color: var(--paper);
    will-change: transform;
  }

  .location-title {
    font-size: var(--step-lead) !important;
    font-weight: 400 !important;
    line-height: 1.1 !important;
    letter-spacing: -0.01em;
    color: var(--paper) !important;
  }

  .location-list {
    display: grid;
    gap: 11px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .map-message {
    position: absolute;
    top: 16px;
    right: var(--margin);
    padding: 8px 12px;
    background: var(--paper);
  }

  .location-place {
    display: flex;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: left;
    justify-content: space-between;
    gap: 16px;
    font-size: 15px;
    line-height: 1.35;
    font-variant-numeric: tabular-nums;
  }

  .location-place:enabled {
    cursor: pointer;
  }

  .location-place:enabled:hover .location-name,
  .location-place-on .location-name {
    text-decoration: underline;
    text-underline-offset: 0.22em;
    text-decoration-thickness: 0.07em;
  }

  .location-time {
    flex: none;
    max-width: 54%;
    text-align: right;
    color: #d4cec7;
  }

  :global(.map-quay) {
    width: 22px;
    height: 22px;
    border: 3px solid var(--paper);
    background: var(--accent);
    cursor: pointer;
  }

  :global(.map-dot) {
    width: 13px;
    height: 13px;
    border: 2px solid var(--paper);
    border-radius: 50%;
    background: var(--ink);
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  :global(.map-dot:hover) {
    background: var(--accent);
  }

  :global(.maplibregl-popup-content) {
    padding: 12px 16px !important;
    border-radius: 0 !important;
    background: var(--paper) !important;
    color: var(--ink);
    font-family: var(--font);
    font-size: 15px;
    line-height: 1.4;
  }

  :global(.maplibregl-popup-content strong) {
    font-weight: 500;
  }

  :global(.maplibregl-popup-tip) {
    display: none;
  }

  .location :global(.maplibregl-ctrl-bottom-right) {
    right: 22px;
    bottom: 14px;
  }

  :global(.maplibregl-ctrl-attrib) {
    font-family: var(--font);
    font-size: 13px;
  }

  .mortgage {
    padding-top: 184px;
    padding-bottom: 184px;
  }

  .mortgage-side {
    position: sticky;
    top: 112px;
    align-self: flex-start;
  }

  .mortgage-line {
    margin-top: 28px !important;
    max-width: 30ch;
    font-size: var(--step-body);
    line-height: 1.55;
  }

  .calc {
    display: grid;
    gap: 34px;
  }

  .calc-control {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    row-gap: 14px;
    cursor: pointer;
  }

  .calc-label {
    font-size: var(--step-small);
    color: var(--muted);
  }

  .calc-value {
    font-size: var(--step-head);
    font-weight: 300;
    line-height: 0.9;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .calc-range {
    grid-column: 1 / -1;
    width: 100%;
    height: 28px;
    margin: 0;
    background: transparent;
    -webkit-appearance: none;
    appearance: none;
    cursor: pointer;
  }

  .calc-range::-webkit-slider-runnable-track {
    height: 4px;
    background: var(--field-1);
  }

  .calc-range::-moz-range-track {
    height: 4px;
    background: var(--field-1);
  }

  .calc-range::-webkit-slider-thumb {
    width: 20px;
    height: 20px;
    margin-top: -8px;
    border: 0;
    border-radius: 0;
    background: var(--ink);
    -webkit-appearance: none;
    appearance: none;
    transition: transform 140ms var(--ease-out), background-color 160ms ease;
  }

  .calc-range::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border: 0;
    border-radius: 0;
    background: var(--ink);
  }

  .calc-range:hover::-webkit-slider-thumb {
    background: var(--accent);
  }

  .calc-range:active::-webkit-slider-thumb {
    transform: scale(1.2);
  }

  .calc-range:focus {
    outline: none;
  }

  .calc-range:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 4px;
  }

  .mortgage-ask {
    display: inline-block;
    margin-top: 40px;
    font-size: var(--step-body);
  }

  .mortgage-photo {
    width: 100%;
    margin-top: 12px;
    break-inside: avoid;
    aspect-ratio: 1 / 1;
    overflow: hidden;
    background: var(--surface);
  }

  .mortgage-photo img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 58% 50%;
  }

  .mortgage-list {
    column-count: 2;
    column-gap: clamp(16px, 4vw, 64px);
    padding-top: 10px;
  }

  .mortgage-group {
    break-inside: avoid;
    padding-bottom: 48px;
  }

  .mortgage-group-title {
    margin-bottom: 14px !important;
    font-size: var(--step-lead) !important;
    line-height: 1.2 !important;
    letter-spacing: -0.01em;
  }

  .mortgage-row {
    position: relative;
    padding: 11px 0;
    will-change: transform;
  }

  .mortgage-row-main {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: var(--step-body);
    line-height: 1.4;
  }

  .mortgage-pay {
    display: inline-flex;
    align-items: flex-start;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .roll-col {
    display: inline-block;
    height: 1.4em;
    overflow: hidden;
  }

  .roll-strip {
    position: relative;
    display: flex;
    flex-direction: column;
    transition: top 0.9s var(--ease-expo);
    will-change: top;
  }

  .roll-strip span {
    display: block;
    height: 1.4em;
    line-height: 1.4em;
  }

  .mortgage-row-note {
    margin-top: 2px !important;
    font-size: var(--step-small);
    line-height: 1.45;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }

  .progress-section {
    position: relative;
  }

  .progress-panel {
    position: sticky;
    top: 0;
    height: 100vh;
    overflow: hidden;
    background: var(--ink);
  }

  .progress-img {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transform: scale(1.08);
    transition: opacity 0.6s var(--ease-soft);
    will-change: opacity, transform;
  }

  .progress-img-on {
    opacity: 1;
  }

  .progress-shade {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #1e1d1c;
    opacity: 0.18;
    pointer-events: none;
  }

  .progress-band {
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    min-height: 90px;
    transform: translateY(-50%);
    padding: 0 var(--margin);
    background: rgba(30, 29, 28, 0.58);
    color: var(--paper);
  }

  .progress-month {
    flex: none;
    width: calc((100% - 11 * var(--gutter)) / 6 + 2 * var(--gutter));
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }

  .progress-title {
    flex: 1;
    font-size: var(--step-lead) !important;
    font-weight: 400 !important;
    line-height: 1.1 !important;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: var(--paper) !important;
  }

  .progress-fact {
    flex: none;
    max-width: 43%;
    font-size: 15px;
    text-align: right;
  }

  .progress-switch {
    position: absolute;
    left: var(--margin);
    bottom: 32px;
    display: flex;
    gap: 4px;
    padding: 6px;
    background: rgba(30, 29, 28, 0.58);
  }

  .progress-switch button {
    height: 40px;
    padding: 0 16px;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: rgba(247, 245, 242, 0.62);
    font-size: 15px;
    cursor: pointer;
    transition: background-color 200ms ease, color 200ms ease, transform 140ms var(--ease-out);
  }

  .progress-switch button:hover {
    color: var(--paper);
  }

  .progress-switch button:active {
    transform: scale(0.96);
  }

  .progress-switch button:focus-visible {
    outline: 2px solid var(--paper);
    outline-offset: 2px;
  }

  .progress-switch .progress-switch-on,
  .progress-switch .progress-switch-on:hover {
    background: var(--paper);
    color: var(--ink);
  }

  .news {
    padding-top: 184px;
    padding-bottom: 184px;
  }

  .news-photo {
    position: sticky;
    top: 12vh;
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: var(--surface);
    clip-path: inset(0);
    will-change: clip-path;
  }

  .news-photo img {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.3s ease;
    will-change: opacity;
  }

  .news-photo .news-photo-on {
    opacity: 1;
  }

  .news-list {
    display: grid;
  }

  .news-item {
    position: relative;
    padding: 22px 0;
    cursor: default;
    will-change: transform, opacity;
  }

  .news-item .news-title {
    color: var(--muted) !important;
    transition: color 0.3s ease;
  }

  .news-item-on .news-title {
    color: var(--ink) !important;
  }

  .news-date {
    font-size: var(--step-small);
    color: #aaa59f;
    font-variant-numeric: tabular-nums;
  }

  .news-title {
    margin-top: 8px !important;
    font-size: var(--step-lead) !important;
    line-height: 1.15 !important;
    letter-spacing: -0.01em;
  }

  .news-text {
    display: -webkit-box;
    max-width: 46ch;
    margin-top: 12px;
    overflow: hidden;
    color: var(--muted);
    font-size: var(--step-body);
    line-height: 1.55;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
  }

  .news-text :global(p) {
    display: inline;
  }

  .news-text :global(p + p)::before {
    content: ' ';
  }

  .questions {
    padding: 0 var(--margin);
    background: var(--field-1);
  }

  .questions-side {
    padding-top: 104px;
    padding-bottom: 72px;
  }

  .questions-facts {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--step-body);
    line-height: 1.45;
  }

  .faq-item {
    position: relative;
    padding: 13px 0;
    will-change: top, opacity;
  }

  .faq-q {
    display: flex;
    width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    text-align: left;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    font-size: var(--step-body);
    line-height: 1.35;
    cursor: pointer;
    user-select: none;
  }

  .faq-chevron {
    position: relative;
    flex: none;
    width: 14px;
    height: 14px;
    transition: transform 0.3s var(--ease-out);
    will-change: transform;
  }

  .faq-chevron::before,
  .faq-chevron::after {
    content: '';
    position: absolute;
    top: 6px;
    width: 9px;
    height: 2px;
    background: var(--ink);
  }

  .faq-chevron::before {
    left: 0;
    transform: rotate(45deg);
  }

  .faq-chevron::after {
    right: 0;
    transform: rotate(-45deg);
  }

  .faq-q:hover .faq-chevron {
    transform: translateY(2px);
  }

  .faq-item-open .faq-chevron,
  .faq-item-open .faq-q:hover .faq-chevron {
    transform: rotate(180deg);
  }

  .faq-a {
    max-width: 52ch;
    padding-top: 10px;
    font-size: var(--step-body);
    line-height: 1.55;
  }

  .faq-a :global(p + p) {
    margin-top: 8px !important;
  }

  .questions-actions {
    display: flex;
    flex-wrap: wrap;
    row-gap: 8px;
    align-items: center;
    font-size: var(--step-body);
  }

  .questions-pics {
    position: relative;
    margin-top: -96px;
    padding-bottom: 80px;
  }

  .questions-tall {
    overflow: hidden;
    background: var(--surface);
    clip-path: inset(0);
    will-change: clip-path;
  }

  .questions-tall img,
  .questions-square img {
    display: block;
    width: 100%;
    height: auto;
  }

  .questions-square {
    position: absolute;
    left: max(-64px, -5vw);
    bottom: 40px;
    width: 33.333%;
    overflow: hidden;
    background: var(--surface);
  }

  .visit {
    position: relative;
    min-height: 100vh;
    padding: 108px max(var(--margin), 4.2vw) 40px;
    overflow: hidden;
    background: var(--ink);
  }

  .visit-photo {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .visit-card {
    position: relative;
    width: min(380px, 100%);
    margin-left: auto;
    padding: 32px 32px 0;
    background: var(--paper);
  }

  .visit-title {
    font-size: var(--step-lead) !important;
    font-weight: 300 !important;
    line-height: 1.1 !important;
    letter-spacing: -0.01em;
  }

  .visit-address {
    margin-top: 18px !important;
  }

  .visit-phone {
    margin-top: 16px !important;
  }

  .visit-address,
  .visit-phone {
    font-size: var(--step-body);
    line-height: 1.4;
  }

  .visit-phone {
    font-variant-numeric: tabular-nums;
  }

  .visit-hours {
    margin-top: 20px !important;
    display: grid;
    gap: 2px;
  }

  .visit-hours div {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: var(--step-body);
    line-height: 1.45;
  }

  .visit-hours dd {
    font-variant-numeric: tabular-nums;
  }

  .visit-form {
    display: grid;
    gap: 8px;
  }

  .visit-field {
    display: block;
    width: 100%;
    height: 48px;
    padding: 0 14px;
    border: 0;
    border-radius: 0;
    background: var(--surface);
    color: var(--ink);
    font-family: var(--font);
    font-size: var(--step-body);
    transition: background-color 160ms ease;
  }

  .visit-field::placeholder {
    color: #aaa59f;
    opacity: 1;
  }

  .visit-field:hover {
    background-color: #dcd8d3;
  }

  .visit-field:focus {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }

  .visit-select {
    appearance: none;
    cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23333231' stroke-width='1.6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
  }

  .visit-note,
  .visit-done {
    margin-top: 6px !important;
    font-size: var(--step-small);
    line-height: 1.45;
  }

  .visit-note {
    color: #aaa59f;
  }

  .visit-btn {
    width: calc(100% + 64px);
    margin: 20px -32px 0;
  }

  .footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    min-height: max(760px, 100svh);
    background: var(--bg);
  }

  .footer-photo {
    position: relative;
    overflow: hidden;
    background: var(--ink);
  }

  .footer-photo img {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 34% 70%;
    transform: scale(1.3);
    transform-origin: 30% 85%;
  }

  .footer-side {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 64px var(--margin) 32px clamp(32px, 9vw, 128px);
  }

  .footer-mark {
    position: relative;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .footer-menu {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 26px;
  }

  .footer-menu a {
    position: relative;
    left: 0;
    font-size: 2.6vw;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.025em;
    transition: left 0.35s var(--ease-out), color 0.2s ease;
    will-change: left;
  }

  .footer-menu:hover a {
    color: var(--muted) !important;
  }

  .footer-menu a:hover {
    left: 12px;
    color: var(--ink) !important;
  }

  .footer-info {
    display: flex;
    flex-wrap: wrap;
    gap: 16px clamp(16px, 4vw, 64px);
    font-size: 15px;
    line-height: 1.6;
  }

  .footer-contact,
  .footer-social {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .footer-contact {
    font-variant-numeric: tabular-nums;
  }

  .footer-legal {
    margin-top: auto;
    padding-top: 24px;
    font-size: var(--step-small);
    line-height: 1.5;
    color: var(--muted);
  }

  .footer-chat {
    min-height: 40px;
    margin-top: 20px;
  }

  :global(.cw-btn) {
    position: relative !important;
    right: auto !important;
    bottom: auto !important;
    height: 40px !important;
    padding: 0 18px !important;
    background: #4a4846 !important;
    box-shadow: none !important;
    font-size: 13px !important;
    line-height: 40px !important;
  }

  :global(.cw-btn:hover) {
    background: var(--ink) !important;
  }

  @media (max-width: 1023px) {
    .top {
      justify-content: flex-end;
      gap: 12px;
      height: 64px;
    }

    .top-logo {
      margin-right: auto;
    }

    .top-toggle,
    .top-phone-mobile {
      display: grid;
      width: 36px;
      height: 44px;
      place-items: center;
      padding: 0;
      border: 0;
      background: transparent;
      font-size: 17px;
    }

    .top:has(.top-nav-open) .top-phone-mobile {
      visibility: hidden;
    }

    .top-toggle-icon {
      position: relative;
      width: 19px;
      height: 14px;
    }

    .top-toggle-icon::before,
    .top-toggle-icon::after {
      position: absolute;
      top: 3px;
      left: 0;
      width: 100%;
      height: 1.5px;
      background: currentColor;
      content: '';
    }

    .top-toggle-icon::after {
      top: 9px;
    }

    .top-toggle[aria-expanded='true'] .top-toggle-icon::before,
    .top-toggle[aria-expanded='true'] .top-toggle-icon::after {
      top: 6px;
      transform: rotate(45deg);
    }

    .top-toggle[aria-expanded='true'] .top-toggle-icon::after {
      transform: rotate(-45deg);
    }

    .top-nav {
      position: absolute;
      top: 100%;
      inset-inline: 0;
      display: none;
      height: calc(100dvh - 64px);
      overflow-y: auto;
      padding: 24px var(--margin) max(20px, env(safe-area-inset-bottom));
      background: var(--bg);
    }

    .top-nav-open {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 0;
    }

    .top-nav a {
      padding-block: 5px;
    }

    .top-nav a:nth-child(-n + 4) {
      font-size: 30px;
      line-height: 1.2;
    }

    .top-nav .top-phone {
      margin-top: auto;
      padding-top: 24px;
    }

    .top-nav .top-call {
      text-decoration: underline !important;
      text-underline-offset: 3px;
    }

    .top-nav .top-btn {
      margin-top: 10px;
      flex: none;
    }

    :global(body:has(.top-nav-open)) {
      overflow: hidden;
    }

    .about,
    .features,
    .catalog,
    .mortgage,
    .news {
      padding-block: 96px;
    }

    .features,
    .about {
      padding-bottom: 0;
    }

    .gallery {
      padding-bottom: 96px;
    }

    .opening {
      height: 65svh;
      margin-bottom: 72px;
    }

    .opening-stage,
    .opening-window {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .opening-window img {
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
    }

    .location {
      height: auto;
    }

    .location-map-frame {
      position: relative;
      min-height: 360px;
      height: 55svh;
    }

    .location-card {
      position: relative;
      inset: auto;
      width: 100%;
      min-height: 0;
      padding-inline: var(--margin);
    }

    .mortgage-side {
      position: static;
    }
  }

  @media (max-width: 767px) {
    .hero-line-1 {
      padding-top: 75px;
    }

    .hero-line-2 {
      justify-self: end;
      padding: 0 var(--margin) 12px 0;
      margin: 0;
    }

    .hero-copy {
      top: 40%;
      right: var(--margin);
    }

    .about,
    .features,
    .catalog,
    .mortgage,
    .news {
      padding-block: 72px;
    }

    .features,
    .about {
      padding-bottom: 0;
    }

    .gallery {
      padding-bottom: 72px;
    }

    .about-lead {
      max-width: none;
    }

    .about-mosaic,
    .about-film {
      margin-top: 36px !important;
    }

    .about-mosaic > div,
    .about-film > div,
    .features > .row > div,
    .feature-row > div,
    .catalog > .row > div,
    .mortgage > .row > div,
    .news > .row > div,
    .questions > .row > div {
      width: 100%;
      margin-left: 0;
    }

    .about-paper {
      position: static;
      width: auto !important;
      margin-top: 12px;
      padding: 0;
      background: var(--bg);
    }

    .about-tile {
      aspect-ratio: 3 / 2 !important;
    }

    .about-photo {
      aspect-ratio: auto !important;
      background: var(--bg);
    }

    .about-photo img {
      aspect-ratio: 4 / 3;
      height: auto;
    }

    .about-film-title {
      max-width: none;
      font-size: 18px;
      line-height: 1.2;
    }

    .about-film-caption {
      max-width: none;
      margin-top: 6px !important;
      font-size: 15px;
    }

    .features-head {
      position: static;
      padding: 0;
      margin-block: 160px 196px;
    }

    .features-title {
      white-space: normal;
    }

    .features-title br {
      display: none;
    }

    .feature-row {
      margin-bottom: 40px;
      row-gap: 16px;
    }

    .feature-side {
      justify-content: flex-start;
    }

    .feature-row:nth-child(3n + 1) .feature-photo {
      width: 100%;
      aspect-ratio: 3 / 2;
    }

    .feature-row:nth-child(3n + 2) .feature-side {
      justify-content: flex-end;
    }

    .feature-row:nth-child(3n + 2) .feature-photo {
      width: 70%;
      aspect-ratio: 4 / 5;
    }

    .feature-row:nth-child(3n) .feature-photo {
      width: 56%;
      aspect-ratio: 1;
    }

    .opening {
      display: none;
    }

    .gallery-head {
      padding-inline: var(--margin) !important;
    }

    .gallery-head .section-title {
      max-width: 10ch;
    }

    .gallery-count {
      font-size: 14px;
    }

    .gallery-module {
      width: 72vw;
      height: min(63svh, 520px);
    }

    .gallery-wide {
      width: 88vw;
    }

    .catalog-side {
      position: static;
      margin: 20px 0 32px;
    }

    .mobile-filter-toggle {
      display: flex;
      width: 100%;
      min-height: 52px;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      border: 0;
      background: var(--paper);
      color: var(--muted);
      font-size: 14px;
    }

    .filter-toggle-label {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--ink);
      font-size: 18px;
    }

    .mobile-filter-dialog[open] {
      position: fixed;
      inset: 0;
      display: flex;
      flex-direction: column;
      width: 100%;
      max-width: none;
      height: 100dvh;
      max-height: none;
      margin: 0;
      padding: 0;
      border: 0;
      background: var(--bg);
      color: var(--ink);
    }

    :global(body:has(.mobile-filter-dialog[open])) {
      overflow: hidden;
    }

    .mobile-filter-header,
    .mobile-filter-actions {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px var(--margin);
    }

    .mobile-filter-header h3 {
      font-size: 24px;
    }

    .mobile-filter-close,
    .mobile-filter-clear {
      padding: 0;
      border: 0;
      background: transparent;
    }

    .mobile-filter-close {
      width: 32px;
      height: 32px;
    }

    .mobile-filter-clear {
      flex: none;
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .mobile-filter-fields {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 0 var(--margin) 16px;
    }

    .mobile-filter-fields .filter:first-child {
      margin-top: 6px !important;
    }

    .mobile-filter-fields .field,
    .mobile-filter-fields .chip {
      background-color: var(--surface);
    }

    .mobile-filter-fields .field {
      height: 52px;
    }

    .mobile-filter-fields .chip-on {
      background-color: var(--accent);
    }

    .mobile-filter-fields .chips {
      flex-wrap: nowrap;
    }

    .mobile-filter-fields .chip {
      flex: 0 1 54px;
      min-width: 0;
      padding-inline: 7px;
    }

    .mobile-filter-fields .chip:first-child {
      flex-basis: 78px;
    }

    .mobile-filter-actions {
      padding-bottom: max(16px, env(safe-area-inset-bottom));
    }

    .mobile-filter-actions .btn {
      flex: 1;
      min-width: 0;
    }

    .mortgage {
      padding-bottom: 104px;
    }

    .mortgage-list {
      margin-top: 40px;
      column-count: 1;
    }

    .mortgage-ask,
    .mortgage-photo {
      display: none;
    }

    .mortgage-ask-phone {
      display: block;
      text-decoration: underline !important;
      text-underline-offset: 3px;
    }

    .mortgage-row-main {
      flex-wrap: wrap;
      gap: 4px 12px;
    }

    .progress-panel {
      position: relative;
      height: auto;
    }

    .progress-panel::before {
      display: block;
      aspect-ratio: 375 / 572;
      content: '';
    }

    .progress-phone-hidden {
      display: none;
    }

    .progress-img,
    .progress-shade {
      height: auto;
      aspect-ratio: 375 / 572;
    }

    .progress-img {
      transform: none;
    }

    .progress-shade {
      opacity: 0;
    }

    .progress-panel:first-child .progress-title {
      text-transform: none;
    }

    .progress-band {
      position: relative;
      top: auto;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 4px 12px;
      min-height: 94px;
      padding-block: 16px;
      background: var(--ink);
      transform: none;
    }

    .progress-title {
      grid-area: 1 / 1 / 2 / -1;
    }

    .progress-month,
    .progress-fact {
      width: auto;
      max-width: none;
    }

    .progress-switch {
      top: 16px;
      right: var(--margin);
      bottom: auto;
      left: auto;
      gap: 0;
      padding: 0;
      background: var(--ink);
    }

    .progress-switch button {
      height: 34px;
      padding-inline: 8px;
      font-size: 13px;
    }

    .news-list {
      gap: 44px;
      margin-top: 36px !important;
    }

    .news-item {
      padding: 0;
    }

    .news-mobile-photo {
      display: block;
      width: min(64%, 280px);
      aspect-ratio: 4 / 3;
      margin-bottom: 14px;
      object-fit: cover;
    }

    .news-text {
      display: block;
      margin-top: 8px;
    }

    .questions-field > :last-child {
      order: -1;
    }

    .questions-side {
      padding-block: 30px 64px;
    }

    .questions-pics {
      margin: 0 calc(-1 * var(--margin));
      padding-bottom: 56px;
    }

    .questions-tall {
      aspect-ratio: 4 / 5;
    }

    .questions-tall img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .questions-square {
      right: var(--margin);
      bottom: 0;
      left: auto;
      width: 39%;
      aspect-ratio: 1;
    }

    .questions-square img {
      height: 100%;
      object-fit: cover;
    }

    .questions-actions {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
      text-align: center;
    }

    .questions-actions .link-line {
      margin-left: 0 !important;
      text-decoration: underline !important;
      text-underline-offset: 3px;
    }

    .visit {
      display: block;
      min-height: 0;
      margin-top: 88px;
      padding: 0 0 40px;
      background: var(--bg);
    }

    .visit-photo {
      position: relative;
      height: auto;
      aspect-ratio: 2 / 3;
      object-position: 39% center;
    }

    .visit-card {
      width: calc(100% - 2 * var(--margin));
      margin: -78px auto 0;
      padding-inline: 24px;
    }

    .visit-btn {
      width: calc(100% + 48px);
      margin-inline: -24px;
    }

    .footer {
      grid-template-columns: minmax(0, 1fr);
      min-height: 0;
    }

    .footer-photo {
      min-height: 0;
      aspect-ratio: 375 / 405;
    }

    .footer-photo img {
      transform: scale(1.08);
      transform-origin: center bottom;
      object-position: 50% 70%;
    }

    .footer-info {
      flex-direction: column;
      margin-top: 40px !important;
    }

    .footer-side {
      padding: 40px var(--margin);
    }

    .footer-menu {
      gap: 16px;
    }

    .footer-menu a {
      font-size: 28px;
    }
  }

  @media (width < 1024px) and (prefers-reduced-motion: no-preference) {
    .hero-media {
      transform: scale(var(--hero-poster-scale, 1));
      transform-origin: 50% 53%;
    }

    .opening {
      height: 105svh;
    }

    .opening-stage {
      position: sticky;
      top: 0;
      height: 65svh;
    }

    .opening-window {
      --opening-remaining: calc(1 - var(--mobile-opening-progress, 0));
      clip-path: inset(calc(12% * var(--opening-remaining)) calc(28% * var(--opening-remaining)));
    }

    .opening-window img {
      transform: scale(calc(1 + 0.15 * var(--opening-remaining)));
    }

    :global([data-mobile-reveal=""].mobile-revealed) {
      animation: mobile-reveal 480ms var(--ease-out) var(--mobile-reveal-delay, 0ms) backwards;
    }

    .catalog-side > .filter:nth-child(3n + 2),
    .calc > .calc-control:nth-child(3n + 2),
    .location-list > li:nth-child(3n + 2) > .location-place,
    .faq > .faq-item:nth-child(3n + 2),
    .footer-menu > a:nth-child(3n + 2) {
      --mobile-reveal-delay: 65ms;
    }

    .catalog-side > .filter:nth-child(3n + 3),
    .calc > .calc-control:nth-child(3n + 3),
    .location-list > li:nth-child(3n + 3) > .location-place,
    .faq > .faq-item:nth-child(3n + 3),
    .footer-menu > a:nth-child(3n + 3) {
      --mobile-reveal-delay: 130ms;
    }

    :global([data-mobile-reveal="photo"].mobile-revealed),
    :global([data-mobile-reveal="photo-up"].mobile-revealed) {
      animation: mobile-photo-reveal 650ms var(--ease-out);
    }

    :global([data-mobile-reveal="photo-up"].mobile-revealed) {
      --mobile-photo-start: inset(100% 0 0 0);
    }

    .gallery-shot:global(.mobile-revealed) img {
      animation: mobile-gallery-reveal 600ms var(--ease-out);
    }
  }

  @media (max-width: 767px) and (prefers-reduced-motion: no-preference) {
    .gallery-tall:first-child .gallery-shot img {
      scale: calc(1 + 0.1 * (1 - var(--mobile-opening-progress, 0)));
    }
  }

  @keyframes mobile-reveal {
    from {
      opacity: 0.4;
      transform: translateY(16px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes mobile-photo-reveal {
    from {
      clip-path: var(--mobile-photo-start, inset(0 0 100% 0));
    }

    to {
      clip-path: inset(0);
    }
  }

  @keyframes mobile-gallery-reveal {
    from {
      opacity: 0.3;
      transform: translateX(40px) scale(1.08);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .top,
    .roll-strip {
      transition: none;
    }
  }
</style>
