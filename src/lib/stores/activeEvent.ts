import { writable } from 'svelte/store';

interface ActiveEventState {
	eventId: string | null;
	mode: 'next' | 'now' | null;
}

function createActiveEventStore() {
	const { subscribe, update } = writable<ActiveEventState>({
		eventId: null,
		mode: null
	});

	return {
		subscribe,
		setActive(eventId: string, mode: 'next' | 'now') {
			update((state) => {
				if (state.eventId && state.eventId !== eventId) {
					console.log('[ActiveEvent] Deactivating:', state.eventId);
				}
				console.log('[ActiveEvent] Activating:', eventId, 'mode:', mode);
				return { eventId, mode };
			});
		},
		clearActive(eventId: string) {
			update((state) => (state.eventId === eventId ? { eventId: null, mode: null } : state));
		}
	};
}

export const activeEvent = createActiveEventStore();
