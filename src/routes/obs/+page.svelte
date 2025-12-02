<script lang="ts">
	import { onMount } from 'svelte';
	import type { LowerThirdMessage } from '$lib/types/message';

	let visible = false;
	let message: LowerThirdMessage | null = null;
	let timeoutId: number | null = null;
	let asciiSpinnerIndex = 0;
	const spinnerFrames = ['\\', '|', '/', '-'];

	onMount(() => {
		const ws = new WebSocket('ws://localhost:5173/ws');

		ws.onmessage = (event) => {
			const receivedMessage: LowerThirdMessage = JSON.parse(event.data);
			console.log('Received:', receivedMessage);

			if (receivedMessage.action === 'clear') {
				hideMessage();
			} else if (receivedMessage.action === 'show') {
				// If a message is currently showing, hide it first
				if (visible) {
					visible = false;
					setTimeout(() => {
						showMessage(receivedMessage);
					}, 500); // Wait for hide animation to complete
				} else {
					showMessage(receivedMessage);
				}
			}
		};

		ws.onopen = () => console.log('Connected');
		ws.onerror = (error) => console.error('Error:', error);

		// Spinner animation
		const spinnerInterval = setInterval(() => {
			asciiSpinnerIndex = (asciiSpinnerIndex + 1) % spinnerFrames.length;
		}, 100);

		return () => {
			if (timeoutId !== null) clearTimeout(timeoutId);
			clearInterval(spinnerInterval);
			ws.close();
		};
	});

	function showMessage(msg: LowerThirdMessage) {
		message = msg;
		visible = true;

		if (timeoutId !== null) {
			clearTimeout(timeoutId);
			timeoutId = null;
		}

		if (msg.timeout) {
			timeoutId = window.setTimeout(() => {
				hideMessage();
			}, msg.timeout * 1000);
		}
	}

	function hideMessage() {
		visible = false;

		if (timeoutId !== null) {
			clearTimeout(timeoutId);
			timeoutId = null;
		}
	}
</script>

<div class="container" class:visible>
	<div class="bar-wrapper">
		<div class="animated-bar" class:slow={message?.speed === 'slow'} class:fast={message?.speed === 'fast'}></div>
		<div class="bar-glow" class:slow={message?.speed === 'slow'} class:fast={message?.speed === 'fast'}></div>
	</div>
	<div class="message" class:has-second-line={!!message?.secondLine}>
		{#if message}
			<div class="line">
				<span class="spinner">{spinnerFrames[asciiSpinnerIndex]}</span>
				<span>{message.firstLine}</span>
			</div>
			{#if message.secondLine}
				<div class="line second-line">
					<span>{message.secondLine}</span>
				</div>
			{/if}
		{/if}
	</div>
</div>

<style lang="scss">
	@font-face {
		font-family: 'Upheaval';
		src: url('/upheaval-tt-brk.woff2') format('woff2');
		font-weight: normal;
		font-style: normal;
		font-display: swap;
	}

	@keyframes borderAnimation {
		0% {
			background-position: 0% 0%;
		}
		100% {
			background-position: -200% 0%;
		}
	}

	:global(body) {
		margin: 0;
		background: transparent;
	}

	.container {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;

		transform: translateY(100%);
		transition: transform 0.5s ease;

		/* Background with scanline effect */
		background:
			repeating-linear-gradient(
				0deg,
				rgba(0, 0, 0, 0.3) 0px,
				rgba(0, 0, 0, 0.3) 2px,
				transparent 2px,
				transparent 4px
			),
			linear-gradient(180deg, #0a0a0a, #1a1a1a);

		&.visible {
			transform: translateY(0);
		}
	}

	.animated-bar {
		position: relative;
		height: 100%;
		background: repeating-linear-gradient(
			90deg,
			color-mix(in srgb, var(--color-brand-lime) 15%, transparent) 0%,
			color-mix(in srgb, var(--color-brand-lime) 15%, transparent) 2%,
			color-mix(in srgb, var(--color-brand-teal) 15%, transparent) 2%,
			color-mix(in srgb, var(--color-brand-teal) 15%, transparent) 4%,
			color-mix(in srgb, var(--color-brand-coral) 15%, transparent) 4%,
			color-mix(in srgb, var(--color-brand-coral) 15%, transparent) 6%
		);
		background-size: 200% 100%;
		animation: borderAnimation 10s linear infinite;
		image-rendering: pixelated;
		z-index: 2;

		/* Sharp top border */
		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			height: 2px;
			background: repeating-linear-gradient(
				90deg,
				var(--color-brand-lime) 0%,
				var(--color-brand-lime) 2%,
				var(--color-brand-teal) 2%,
				var(--color-brand-teal) 4%,
				var(--color-brand-coral) 4%,
				var(--color-brand-coral) 6%
			);
			background-size: 200% 100%;
			animation: borderAnimation 10s linear infinite;
		}

		/* Sharp bottom border */
		&::after {
			content: '';
			position: absolute;
			bottom: 0;
			left: 0;
			right: 0;
			height: 2px;
			background: repeating-linear-gradient(
				90deg,
				var(--color-brand-lime) 0%,
				var(--color-brand-lime) 2%,
				var(--color-brand-teal) 2%,
				var(--color-brand-teal) 4%,
				var(--color-brand-coral) 4%,
				var(--color-brand-coral) 6%
			);
			background-size: 200% 100%;
			animation: borderAnimation 10s linear infinite;
		}

		/* Speed modifier classes */
		&.slow {
			animation-duration: 20s;

			&::before,
			&::after {
				animation-duration: 20s;
			}
		}

		&.fast {
			animation-duration: 5s;

			&::before,
			&::after {
				animation-duration: 5s;
			}
		}
	}

	.bar-wrapper {
		position: relative;
		height: 8px;
		box-shadow: 0 -5px 15px rgba(0, 0, 0, 0.7);
	}

	.bar-glow {
		position: absolute;
		top: -2px;
		left: 0;
		right: 0;
		height: calc(100% + 4px);
		background: repeating-linear-gradient(
			90deg,
			var(--color-brand-lime) 0%,
			var(--color-brand-lime) 2%,
			var(--color-brand-teal) 2%,
			var(--color-brand-teal) 4%,
			var(--color-brand-coral) 4%,
			var(--color-brand-coral) 6%
		);
		background-size: 200% 100%;
		animation: borderAnimation 10s linear infinite;
		filter: blur(2px);
		opacity: 0;
		z-index: 1;
		transition: opacity 0.5s ease;

		&.slow {
			animation-duration: 20s;
		}

		&.fast {
			animation-duration: 5s;
		}
	}

	.container.visible .bar-glow {
		opacity: 0.3;
	}

	.message {
		font-family: 'Upheaval', sans-serif;
		font-size: 36px;
		color: white;
		padding: 16px;
		margin: 0;
		display: flex;
		flex-direction: column;

		&.has-second-line .line:first-child {
			opacity: 0.6;
		}
	}

	.line {
		display: flex;
		align-items: center;
	}

	.spinner {
		margin-right: 20px;
		display: inline-block;
		width: 1ch;
		text-align: center;
	}
</style>
