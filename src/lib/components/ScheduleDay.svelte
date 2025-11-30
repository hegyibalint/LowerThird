<script lang="ts">
	import type { ScheduleGroup } from '$lib/types/schedule';
	import EventCard from './EventCard.svelte';

	export let group: ScheduleGroup;
</script>

<div class="schedule-day-container">
	<div class="day-header">{group.name}</div>

	<div class="events-container">
		{#each group.items as item (item.startTime)}
			<EventCard eventData={item} dayName={group.name} />
		{/each}
	</div>
</div>

<style lang="scss">
	.schedule-day-container {
		margin-bottom: 40px;

		.day-header {
			font-size: 28px;
			font-weight: bold;
			margin-bottom: 20px;
			padding-bottom: 12px;
			border-bottom: 2px solid #444;
			color: #4a9eff;
		}

		.events-container {
			display: flex;
			flex-direction: column;
			gap: 16px;
		}
	}
</style>
