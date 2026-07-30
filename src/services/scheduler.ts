import type { ModCard } from './formatter.ts';

interface Events {
	start(): void;
	interval(): void;
	log(message: string): void;
	modUpdate(mod: ModCard): void;
}

function formatDate(date: Date): string {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(
		date.getHours(),
	).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}.${String(
		date.getMilliseconds(),
	).padStart(3, '0')}`;
}

/** This is a simple timeloop and events class */
export class Scheduler {
	private readonly events: {
		[K in keyof Events]?: Events[K][];
	} = {};

	constructor(ms: number) {
		setInterval(() => this.emit('interval'), ms);
	}
	start() {
		this.on('log', message => console.log(`[${formatDate(new Date())}] ${message}`));
		this.emit('start')
	}

	on<E extends keyof Events>(event: E, listener: Events[E]): void {
		if (!(event in this.events)) this.events[event] = [];
		this.events[event]?.push(listener);
	}

	emit<E extends keyof Events>(event: E, ...args: Parameters<Events[E]>): void {
		const listeners = this.events[event] ?? [];
		// @ts-ignore is valid
		for (const listener of listeners) listener(...args);
	}
}
