<script>
  import FlatActions from './FlatActions.svelte';

  export let flat;
  export let favorites = [];
  export let config = {};
  export let onOpen = () => {};
  export let onFavorite = () => {};

  const names = ['Studio', '1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms'];
  const statuses = { reserved: 'Reserved', sold: 'Sold' };

  $: title = names[flat.rooms] + ', ' + flat.area + ' m², floor ' + flat.floor;
  $: note = flat.building + ', ' + flat.aspect.toLowerCase();
  $: price = '£' + Number(flat.price).toLocaleString('en-GB');
  $: status = statuses[flat.status] || '';
</script>

<div class="flat flat-compact" class:flat-off={status}>
  {#if flat.planType}
    <img class="flat-plan" src={'/media/plans/' + flat.planType + '.png'} alt="" />
  {/if}
  <div class="flat-main">
    <p class="flat-title">
      <button class="flat-open" type="button" aria-label={'Home ' + flat.id + ', ' + title}
        on:click={() => onOpen(flat)}>{title}</button>
    </p>
    <p class="flat-note">
      {note}
    </p>
  </div>
  <div class="flat-side">
    {#if status}
      <span class="flat-status">{status}</span>
    {:else}
      <span class="flat-price">{price}</span>
    {/if}
  </div>
  <FlatActions {flat} {favorites} {config} {onFavorite} />
</div>

<style>
  .flat {
    position: relative;
    display: flex;
    align-items: center;
    margin: 0 -16px;
    padding: 10px 16px;
    cursor: pointer;
    transition: background-color 180ms ease;
  }

  .flat:hover {
    background-color: var(--bg);
  }

  .flat-plan {
    flex: none;
    width: 72px;
    height: 54px;
    margin-right: 18px;
    object-fit: cover;
    background: var(--surface);
  }

  .flat-main {
    flex: 1;
    min-width: 0;
  }

  .flat-title {
    font-size: var(--step-body);
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .flat-note {
    margin-top: 2px !important;
    font-size: var(--step-small);
    line-height: 1.4;
    color: var(--muted);
  }

  .flat-side {
    flex: none;
    padding-left: 20px;
    font-size: var(--step-body);
    line-height: 1.4;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .flat-off .flat-title,
  .flat-off .flat-status {
    color: var(--muted);
  }

  .flat-open {
    border: 0;
    padding: 0;
    background: transparent;
    text-align: left;
  }

  .flat-open::after {
    position: absolute;
    inset: 0;
    content: '';
  }

  .flat :global(.flat-actions) {
    position: relative;
  }

  @media (max-width: 1023px) {
    .flat {
      margin: 0;
      padding-inline: 0;
    }

    .flat-side {
      padding-left: 8px;
      font-size: var(--step-small);
    }
  }

  @media (max-width: 479px) {
    .flat {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: start;
      column-gap: 8px;
    }

    .flat-plan {
      display: none;
    }

    .flat-side {
      grid-column: 1;
      padding-left: 0;
      text-align: left;
    }

    .flat :global(.flat-actions) {
      grid-column: 2;
      grid-row: 1 / 3;
      margin-inline: 0;
    }
  }
</style>
