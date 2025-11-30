<script lang="ts">
	import { onMount } from 'svelte';
	import type { LowerThirdMessage } from '$lib/types/message';

	let visible = false;
	let message: LowerThirdMessage | null = null;
	let timeoutId: number | null = null;
	let spinnerIndex = 0;
	const spinnerFrames = ['\\', '|', '/', '-'];

	onMount(() => {
		const ws = new WebSocket('ws://localhost:5173/ws');

		ws.onmessage = (event) => {
			const receivedMessage: LowerThirdMessage = JSON.parse(event.data);
			console.log('Received:', receivedMessage);

			if (timeoutId !== null) {
				clearTimeout(timeoutId);
				timeoutId = null;
			}

			if (receivedMessage.action === 'clear') {
				visible = false;
				message = null;
			} else if (receivedMessage.action === 'show') {
				message = receivedMessage;
				visible = true;

				if (receivedMessage.timeout) {
					timeoutId = window.setTimeout(() => {
						visible = false;
					}, receivedMessage.timeout * 1000);
				}
			}
		};

		ws.onopen = () => console.log('Connected');
		ws.onerror = (error) => console.error('Error:', error);

		// Spinner animation
		const spinnerInterval = setInterval(() => {
			spinnerIndex = (spinnerIndex + 1) % spinnerFrames.length;
		}, 100);

		return () => {
			if (timeoutId !== null) clearTimeout(timeoutId);
			clearInterval(spinnerInterval);
			ws.close();
		};
	});
</script>

<div class="container" class:visible>
	<p class="message">
		{#if message}
			<span class="spinner">{spinnerFrames[spinnerIndex]}</span>
			{message.firstLine}
			{#if message.secondLine}
				<br />{message.secondLine}
			{/if}
		{/if}
	</p>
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

		/* Background */
		background: linear-gradient(180deg, #1a1a1a, #3a3a3a);
		padding-top: 10px;

		/* Animated gradient border on top using ::before */
		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			height: 10px;
			background: repeating-linear-gradient(
				90deg,
				#b3d16d 0%,
				#b3d16d 2%,
				#2c9d80 2%,
				#2c9d80 4%,
				#ef4360 4%,
				#ef4360 6%
			);
			background-size: 200% 100%;
			animation: borderAnimation 10s linear infinite;
			image-rendering: pixelated;
			box-shadow: 0 -5px 15px rgba(0, 0, 0, 0.7);
		}

		&.visible {
			transform: translateY(0);
		}
	}

	.message {
		font-family: 'Upheaval', sans-serif;
		font-size: 36px;
		color: white;
		padding: 16px;
		margin: 0;
	}

	.spinner {
		margin-right: 10px;
		display: inline-block;
		width: 1ch;
		text-align: center;
	}
</style>
