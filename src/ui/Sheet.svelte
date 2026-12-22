<script>
  let { title, close, children } = $props();
  let el;
  $effect(() => { el.showModal(); });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={el} onclose={close} onclick={(e) => e.target === el && el.close()} aria-label={title}>
  <div class="dlg-h"><h2>{title}</h2><button class="x" onclick={() => el.close()} aria-label="Close">✕</button></div>
  <div class="dlg-b">{@render children()}</div>
</dialog>
