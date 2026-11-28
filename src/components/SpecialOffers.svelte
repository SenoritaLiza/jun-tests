<script>
  import quayside from '../assets/offers/QS-1209.webp?no-inline';
  import craneHouse from '../assets/offers/CH-907.webp?no-inline';
  import yard from '../assets/offers/YD-708.webp?no-inline';
  import terrace from '../assets/offers/TR-609.webp?no-inline';
  import { area, pounds } from '../lib/format.js';

  let { config, onBook } = $props();

  const offers = [
    {
      id: 'QS-1209', building: 'Quayside', floor: 12, rooms: 2, size: 58.1, price: 389000,
      aspect: 'Water side, no balcony', image: quayside, alt: 'Living room overlooking the water',
    },
    {
      id: 'CH-907', building: 'Crane House', floor: 9, rooms: 2, size: 58.4, price: 334500,
      aspect: 'North-west corner, balcony over the courtyard', image: craneHouse,
      alt: 'Living room looking out towards a crane and the courtyard',
    },
    {
      id: 'YD-708', building: 'Yard', floor: 7, rooms: 2, size: 70.3, price: 365500,
      aspect: 'South-east corner, balcony over the courtyard', image: yard,
      alt: 'Dining room facing a courtyard with trees',
    },
    {
      id: 'TR-609', building: 'Terrace', floor: 6, rooms: 2, size: 74.8, price: 411000,
      aspect: 'Old town side, balcony facing the old town', image: terrace,
      alt: 'Living room and balcony overlooking the old town',
    },
  ];

  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', timeZone: 'UTC',
  });

  let featured = $derived(config.specialOffers.map((id) => offers.find((offer) => offer.id === id)).filter(Boolean));
  let discount = $derived(config.specialOfferDiscount);
  let until = $derived(config.specialOfferUntil);
</script>

<section class="offers" id="special-offers" aria-labelledby="offers-title">
  <header class="offers-header" data-mobile-reveal>
    <h2 id="offers-title">Special offers</h2>
    <p>Four homes at {discount}% off the list price until <time datetime={until}>{dateFormat.format(new Date(until))}</time>.</p>
  </header>

  <ul class="offers-list">
    {#each featured as offer (offer.id)}
      <li class="offer">
        <img src={offer.image} alt={offer.alt} width="680" height="850" loading="lazy" decoding="async" />
        <p class="offer-meta">{offer.building}, floor {offer.floor}</p>
        <h3>{offer.rooms} bedrooms, {area(offer.size)}</h3>
        <p class="offer-aspect">{offer.aspect}</p>
        <p class="offer-prices">
          <span class="visually-hidden">Offer price</span>
          <strong>{pounds(Math.round(offer.price * (1 - discount / 100) / 100) * 100)}</strong>
          <span class="visually-hidden">List price</span>
          <s>{pounds(offer.price)}</s>
        </p>
        <button type="button" aria-label={'Book a viewing for ' + offer.id} onclick={onBook}>Book a viewing</button>
      </li>
    {/each}
  </ul>
</section>

<style>
  .offers {
    --offers-inset: 32px;
    padding: 160px var(--offers-inset);
    background: var(--bg);
  }

  .offers-header {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 64px;
  }

  .offers-header h2 {
    font-size: 64px;
  }

  .offers-header p {
    width: min(100%, 420px);
    max-inline-size: 29ch;
    font-size: 24px;
    line-height: 1.35;
  }

  .offers-list {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 24px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .offer img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 5;
    margin-bottom: 18px;
    object-fit: cover;
  }

  .offer-meta,
  .offer-aspect,
  .offer-prices s {
    color: var(--muted);
    font-size: 14px;
    line-height: 1.4;
  }

  .offer h3 {
    margin-block: 9px 10px !important;
    font-size: 24px;
    line-height: 1.1 !important;
    letter-spacing: 0;
  }

  .offer-prices {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    padding-top: 16px;
  }

  .offer-prices strong {
    font-size: 24px;
    font-weight: 500;
  }

  .offer button {
    display: inline-block;
    margin-top: 14px;
    padding: 2px 0;
    border: 0;
    background: transparent;
    font-size: 18px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .offer button:focus-visible,
  .offers-list:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (min-width: 1024px) {
    .offers-header p {
      flex: 0 1 420px;
      width: auto;
      max-inline-size: none;
      padding-right: min(68px, 5vw);
    }
  }

  @media (max-width: 1023px) {
    .offers {
      padding-block: 120px;
    }

    .offers-header {
      flex-direction: column;
      gap: 20px;
      margin-bottom: 48px;
    }

    .offers-header h2 {
      font-size: 48px;
    }

    .offers-header p {
    }

    .offer img {
      aspect-ratio: 5 / 6;
    }

    .offers-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      row-gap: 48px;
    }
  }

  @media (max-width: 599px) {
    .offers {
      --offers-inset: 16px;
      padding-block: 96px;
    }

    .offers-header {
      gap: 12px;
      margin-bottom: 32px;
    }

    .offers-header h2 {
      font-size: 34px;
    }

    .offers-header p {
      max-inline-size: none;
      font-size: 20px;
    }

    .offers-list {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: min(280px, 100%);
      gap: 12px;
      margin-inline: calc(-1 * var(--offers-inset));
      padding: 0 var(--offers-inset) 6px;
      overflow-x: auto;
      scroll-padding-inline: var(--offers-inset);
      scroll-snap-type: x mandatory;
    }

    .offer {
      scroll-snap-align: start;
    }

    .offer img {
      aspect-ratio: 35 / 51;
    }

    .offer h3 {
      font-size: 20px;
    }
  }
</style>
