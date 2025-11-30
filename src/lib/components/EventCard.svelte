<script lang="ts">
	import { onDestroy } from 'svelte';
	import { activeEvent } from '$lib/stores/activeEvent';
	import type { ScheduleItem } from '$lib/types/schedule';
	import type { LowerThirdMessage } from '$lib/types/message';
	import { websocketService } from '$lib/services/websocket';

	export let eventData: ScheduleItem;
	export let dayName: string;

	let intervalId: number | null = null;
	let activeMode: 'next' | 'now' | null = null;

	$: eventId = `${dayName}-${eventData.startTime}`.replace(/\s+/g, '-').toLowerCase();
	$: isActive = activeMode !== null;

	// Auto-deactivate when another event activates
	$: {
		if ($activeEvent.eventId !== eventId && activeMode !== null) {
			deactivate();
		}
	}

	function handleNextClick() {
		if (activeMode === 'next') {
			deactivate();
		} else {
			activate('next');
		}
	}

	function handleNextCueClick() {
		showMessage('Next Up', 5);
	}

	function handleNowClick() {
		if (activeMode === 'now') {
			deactivate();
		} else {
			activate('now');
		}
	}

	function handleNowCueClick() {
		showMessage('Now', 5);
	}

	function activate(mode: 'next' | 'now') {
		activeEvent.setActive(eventId, mode);
		activeMode = mode;

		if (mode === 'now') {
			startNowInterval();
		} else if (mode === 'next') {
			showMessage('Next Up', 999999);
		}
	}

	function deactivate() {
		clearInterval();
		activeMode = null;
		activeEvent.clearActive(eventId);
		clearMessage();
	}

	function startNowInterval() {
		showMessage('Now', 600);
		intervalId = window.setInterval(() => {
			showMessage('Now', 600);
		}, 10 * 60 * 1000);
	}

	function clearInterval() {
		if (intervalId !== null) {
			window.clearInterval(intervalId);
			intervalId = null;
		}
	}

	function showMessage(prefix: 'Next Up' | 'Now', timeout: number) {
		const message: LowerThirdMessage = {
			action: 'show',
			firstLine: `${prefix}: ${eventData.title}`,
			secondLine: eventData.speakers?.join(', '),
			timeout
		};
		websocketService.send(message);
	}

	function clearMessage() {
		const message: LowerThirdMessage = {
			action: 'clear'
		};
		websocketService.send(message);
	}

	onDestroy(() => {
		clearInterval();
	});
</script>

<div class="event-card-content" class:active={isActive}>
	<div class="event-title">
		<span>{eventData.startTime} - {eventData.endTime} / {eventData.title}</span>
	</div>
	{#if eventData.speakers}
		<div class="event-speakers">{eventData.speakers.join(', ')}</div>
	{/if}

	<div class="event-controls">
		<button
			class="event-button next-btn"
			class:active={activeMode === 'next'}
			on:click={handleNextClick}
		>
			Next
		</button>

		<button
			class="event-button now-btn"
			class:active={activeMode === 'now'}
			on:click={handleNowClick}
		>
			Now
		</button>

		<button class="event-button next-cue-btn" on:click={handleNextCueClick}> Next Cue </button>

		<button class="event-button now-cue-btn" on:click={handleNowCueClick}> Now Cue </button>
	</div>
</div>

<style lang="scss">
	.event-card-content {
		background: #2d2d2d;
		border: 2px solid #444;
		border-radius: 8px;
		padding: 16px;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;

		&.active {
			border-color: #4a9eff;
			box-shadow: 0 0 0 2px rgba(74, 158, 255, 0.2);
		}

		.event-time {
			font-size: 14px;
			color: #888;
			margin-bottom: 6px;
			font-weight: 500;
		}

		.event-title {
			font-size: 20px;
			font-weight: 600;
			margin-bottom: 8px;
			color: #fff;
		}

		.event-speakers {
			font-size: 14px;
			color: #aaa;
			margin-bottom: 16px;
			font-style: italic;
		}

		.event-controls {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 8px;
		}
	}

	.event-button {
		padding: 10px 16px;
		border: 2px solid #555;
		border-radius: 6px;
		background: #3a3a3a;
		color: #fff;
		cursor: pointer;
		font-size: 13px;
		font-weight: 500;
		transition: all 0.2s;
		user-select: none;

		&:hover {
			background: #4a4a4a;
		}

		&:active {
			transform: scale(0.98);
		}

		&.next-btn {
			border-color: #b3d16d;

			&:hover {
				border-color: #c5e085;
			}

			&.active {
				background: #b3d16d;
				border-color: #b3d16d;
				font-weight: 600;

				&:hover {
					background: #a0c05a;
					border-color: #a0c05a;
				}
			}
		}

		&.next-cue-btn {
			border-color: #b3d16d;

			&:hover {
				border-color: #c5e085;
			}
		}

		&.now-btn {
			border-color: #ef4360;

			&:hover {
				border-color: #f26278;
			}

			&.active {
				background: #ef4360;
				border-color: #ef4360;
				font-weight: 600;

				&:hover {
					background: #dc3050;
					border-color: #dc3050;
				}
			}
		}

		&.now-cue-btn {
			border-color: #ef4360;

			&:hover {
				border-color: #f26278;
			}
		}
	}
</style>
