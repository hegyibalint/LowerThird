<script lang="ts">
	import { onMount } from 'svelte';
	import type { Schedule } from '$lib/types/schedule';
	import ScheduleDay from '$lib/components/ScheduleDay.svelte';
	import { websocketService } from '$lib/services/websocket';

	let schedule: Schedule | null = null;
	let error: string | null = null;

	onMount(async () => {
		try {
			const response = await fetch('/schedule.json');
			if (!response.ok) {
				throw new Error(`Failed to load: ${response.statusText}`);
			}

			schedule = await response.json();
			websocketService.connect();
		} catch (err) {
			console.error('[EventScheduler] Error:', err);
			error = 'Failed to load schedule. Please refresh.';
		}
	});
</script>

{#if error}
	<div class="error">{error}</div>
{:else if schedule}
	{#each schedule as group (group.name)}
		<ScheduleDay {group} />
	{/each}
{:else}
	<div class="loading">Loading schedule...</div>
{/if}

<style lang="scss">
	.error {
		padding: 20px;
		background: var(--color-brand-coral);
		color: var(--color-text-primary);
		border-radius: 8px;
		text-align: center;
		font-size: 16px;
		font-weight: 500;
	}

	.loading {
		padding: 20px;
		text-align: center;
		color: #aaa;
	}
</style>
