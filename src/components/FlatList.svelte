<script>
  import FlatCard from './FlatCard.svelte';

  export let groups = [];
  export let total = 0;
  export let activeId;
  export let favorites = [];
  export let config = {};
  export let onOpen = () => {};
  export let onFavorite = () => {};

  const pageSize = 12;
  let visibleLimit = pageSize;

  $: if (groups) visibleLimit = pageSize;
  $: resultCount = groups.reduce((count, group) => count + group.flats.length, 0);
  $: visibleGroups = takeHomes(groups, visibleLimit);

  function takeHomes(buildings, limit) {
    let remaining = limit;
    const visible = [];

    for (const building of buildings) {
      if (remaining <= 0) break;

      const flats = building.flats.slice(0, remaining);
      if (flats.length) visible.push({ ...building, flats });
      remaining -= flats.length;
    }

    return visible;
  }
</script>

<div class="catalogue-results">
  <div class="sheet">
    <p class="sheet-note">
      {total} homes in four buildings. Three- and four-bedroom homes include a parking space.
    </p>

    <p class="visually-hidden" role="status">{resultCount} matching homes.</p>
    {#if !resultCount}
      <p class="sheet-empty">No homes match your filters.</p>
    {/if}

    {#each visibleGroups as group (group.name)}
      <div class="sheet-group">
        <h3 class="sheet-group-title">{group.title}</h3>
        <div class="sheet-items">
          {#each group.flats as flat (flat.id)}
            <FlatCard {flat} current={flat.id === activeId} {favorites} {config} {onOpen} {onFavorite} />
          {/each}
        </div>
      </div>
    {/each}

    {#if resultCount > visibleLimit}
      <button type="button" class="btn btn-accent sheet-more-desktop" on:click={() => (visibleLimit = resultCount)}>
        Show all {resultCount} homes
      </button>
    {/if}
    <p class="sheet-end">
      Sales office open daily, 10:00 to 19:00<br />
      {config.address || '1 Crane Walk, Larch Quay'}
    </p>
  </div>

  {#if resultCount > visibleLimit}
    <button type="button" class="btn btn-accent sheet-more-phone" on:click={() => (visibleLimit = resultCount)}>
      Show all {resultCount} homes
    </button>
  {/if}
</div>

<style>
  .sheet {
    position: relative;
    width: min(100%, 760px);
    margin: 0 0 0 auto;
    padding: 72px 64px 76px;
    background: var(--paper);
  }

  .sheet::before,
  .sheet::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 7px;
    background: var(--paper);
    -webkit-mask: radial-gradient(circle 16px at 50% 16px, #000 98%, transparent 100%) 0 0 / 26px 7px repeat-x;
    mask: radial-gradient(circle 16px at 50% 16px, #000 98%, transparent 100%) 0 0 / 26px 7px repeat-x;
  }

  .sheet::before {
    top: -7px;
  }

  .sheet::after {
    bottom: -7px;
    transform: scaleY(-1);
  }

  .sheet-note {
    max-width: 46ch;
    margin: 0 auto !important;
    font-size: var(--step-body);
    line-height: 1.5;
    text-align: center;
  }

  .sheet-group {
    margin-top: 64px;
  }

  .sheet-group-title {
    margin-bottom: 28px !important;
    font-size: var(--step-lead) !important;
    line-height: 1.2 !important;
    letter-spacing: -0.01em;
    text-align: center;
  }

  .sheet-items {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .sheet-end {
    margin-top: 72px !important;
    font-size: var(--step-body);
    line-height: 1.6;
    text-align: center;
  }

  .sheet-more-desktop {
    display: flex !important;
    width: max-content;
    max-width: 100%;
    margin: 40px auto 0;
  }

  .sheet-more-phone {
    display: none !important;
  }

  .sheet-empty {
    padding-top: 24px;
    text-align: center;
  }

  @media (max-width: 1023px) {
    .sheet {
      padding: 32px 24px;
    }

    .sheet-group,
    .sheet-end {
      margin-top: 32px !important;
    }
  }

  @media (max-width: 767px) {
    .sheet {
      padding: 28px clamp(16px, 5vw, 24px);
    }

    .sheet-note {
      font-size: 16px;
    }

    .sheet-group-title {
      margin-bottom: 32px !important;
      font-size: 22px !important;
    }

    .sheet-end {
      color: var(--muted);
      font-size: 14px;
    }

    .sheet-more-desktop {
      display: none !important;
    }

    .sheet-more-phone {
      display: flex !important;
      width: 100%;
      margin-top: 32px;
    }
  }
</style>
