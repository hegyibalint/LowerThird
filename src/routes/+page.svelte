<script lang="ts">
	import EventScheduler from '$lib/components/EventScheduler.svelte';
</script>

<EventScheduler />

<style lang="scss">
	:global(body) {
		margin: 0;
		padding: 20px;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
			sans-serif;
		background: #1e1e1e;
		color: #fff;
	}

	:global(*) {
		box-sizing: border-box;
	}
</style>
