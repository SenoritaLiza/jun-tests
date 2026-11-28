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
  let limitByBuilding = {};
  $: resultCount = groups.reduce((count, group) => count + group.flats.length, 0);

  function showMore(name) {
    limitByBuilding = { ...limitByBuilding, [name]: (limitByBuilding[name] ?? pageSize) + pageSize };
  }
</script>

<div class="sheet">
  <p class="sheet-note">
    {total} homes in four buildings. Three- and four-bedroom homes include a parking space.
  </p>

  <p class="visually-hidden" role="status">{resultCount} matching homes.</p>
  {#if !resultCount}
    <p class="sheet-empty">No homes match your filters.</p>
  {/if}

  {#each groups as group (group.name)}
    {@const limit = limitByBuilding[group.name] ?? pageSize}
    {#if group.flats.length}
      <div class="sheet-group">
        <h3 class="sheet-group-title">{group.title}</h3>
        <div class="sheet-items">
          {#each group.flats.slice(0, limit) as flat (flat.id)}
            <FlatCard {flat} current={flat.id === activeId} {favorites} {config} {onOpen} {onFavorite} />
          {/each}
        </div>
        {#if group.flats.length > limit}
          <button type="button" class="sheet-more" on:click={() => showMore(group.name)}>
            Show more homes in {group.name}
          </button>
        {/if}
      </div>
    {/if}
  {/each}

  <p class="sheet-end">
    Sales office open daily, 10:00 to 19:00<br />
    {config.address || '1 Crane Walk, Larch Quay'}
  </p>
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

  .sheet-more {
    margin-top: 14px;
    border: 0;
    background: transparent;
    text-decoration: underline;
    text-underline-offset: 3px;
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

  @media (max-width: 479px) {
    .sheet {
      padding-inline: 16px;
    }
  }
</style>
