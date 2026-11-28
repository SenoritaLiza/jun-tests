<script>
  import { onMount } from 'svelte';
  import { getJSON } from '../lib/api.js';
  import { uiStore } from '../lib/store.js';

  export let texts = {};
  export let config = {};

  let name = '';
  let phone = '';
  let sent = false;
  let message = '';
  let pending = false;
  let dialog;
  let closeButton;

  $: fields = texts.fields || {};

  function close() {
    uiStore.update((s) => ({ ...s, callbackOpen: false }));
  }

  async function submit() {
    if (pending) return;

    pending = true;
    try {
      const res = await getJSON('/api/lead.json');
      window.appState.user = { name, phone };
      sent = res.ok;
      message = res.message || texts.success;
    } catch {
      sent = false;
      message = 'Could not send your request. Please try again.';
    } finally {
      pending = false;
    }
  }

  function keepFocusInside(event) {
    if (event.key !== 'Tab') return;

    const controls = dialog.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled)');
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  onMount(() => {
    const modal = dialog;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = 'hidden';
    closeButton.focus({ preventScroll: true });

    return () => {
      modal.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  });
</script>

<dialog class="popup" aria-labelledby="callback-title" bind:this={dialog}
  on:cancel|preventDefault={close} on:click|self={close} on:keydown={keepFocusInside}>
  <div class="popup-box">
    <button class="popup-close" type="button" bind:this={closeButton} on:click={close} style="top: 22px; right: 28px">
      Close <i class="fa-solid fa-xmark"></i>
    </button>

    <h2 class="popup-title" id="callback-title">{texts.title || ''}</h2>
    <p class="popup-phone" style="margin-top: 14px">
      <a class="link-line" href={'tel:' + (config.phone || '').replace(/\s/g, '')}>{config.phone || ''}</a>
    </p>

    <form class="popup-form" on:submit|preventDefault={submit} style="margin-top: 32px">
      <input class="popup-field" type="text" name="name" placeholder={fields.name} bind:value={name} />
      <input class="popup-field" type="tel" name="phone" placeholder={fields.phone} bind:value={phone} />
      <button class="btn btn-accent popup-btn" type="submit" disabled={pending}>{texts.button || ''}</button>
    </form>

    {#if sent || message}
      <p class="popup-done" role="status">{message}</p>
    {/if}
  </div>
</dialog>

<style>
  .popup {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: clamp(12px, 4vw, 32px);
    border: 0;
    background: rgba(51, 50, 49, 0.72);
    animation: popup-in 0.35s var(--ease-out);
    will-change: opacity;
  }

  .popup[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .popup::backdrop {
    background: transparent;
  }

  .popup-box {
    position: relative;
    width: 420px;
    max-height: 100%;
    overflow-y: auto;
    padding: 64px clamp(20px, 5vw, 40px) 40px;
    background: var(--paper);
    animation: popup-up 0.5s var(--ease-out);
    will-change: transform, opacity;
  }

  .popup-close {
    position: absolute;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    border: 0;
    background: transparent;
    font-size: 15px;
    cursor: pointer;
    transition: left 0.3s ease, opacity 0.2s ease;
  }

  .popup-close:hover {
    opacity: 0.7;
  }

  .popup-title {
    font-size: clamp(2rem, 1.3rem + 2vw, 3rem) !important;
  }

  .popup-phone {
    margin-top: 14px !important;
    font-size: var(--step-body);
    font-variant-numeric: tabular-nums;
  }

  .popup-form {
    display: grid;
    gap: 8px;
  }

  .popup-field {
    display: block;
    width: 100%;
    height: 52px;
    padding: 0 16px;
    border: 0;
    border-radius: 0;
    background: var(--surface);
    color: var(--ink);
    font-family: var(--font);
    font-size: var(--step-body);
    transition: background-color 160ms ease;
  }

  .popup-field::placeholder {
    color: #a9a49e;
    opacity: 1;
  }

  .popup-field:hover {
    background-color: #dcd8d3;
  }

  .popup-field:focus {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }

  .popup-btn {
    width: 100%;
    margin-top: 16px;
  }

  .popup-done {
    margin-top: 16px !important;
    font-size: var(--step-small);
    line-height: 1.45;
  }

  @keyframes popup-in {
    from {
      opacity: 0;
    }
  }

  @keyframes popup-up {
    from {
      opacity: 0;
      transform: translateY(24px);
    }
  }
</style>
