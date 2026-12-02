import type { Welcome, WorldDiff } from '@sumeria/core';
import type * as rpc from '@sumeria/render/rpc';

/** Where the scene is drawn, which is a worker unless the game asks for the page itself. */
export interface Backend {
	init(): void;
	tick(world: WorldDiff): void;
	load(from: Welcome): void;
}

export let thread: Worker;

/** Backing-store size, so the scene is not soft on a high-DPI display. */
function size(canvas: HTMLCanvasElement): { width: number; height: number } {
	const scale = devicePixelRatio || 1;
	return {
		width: Math.round(canvas.clientWidth * scale),
		height: Math.round(canvas.clientHeight * scale),
	};
}

/** The page's own `#render` canvas, or a new one when the page has none. */
export function canvas(): HTMLCanvasElement {
	const existing = document.getElementById('render');
	if (existing instanceof HTMLCanvasElement) return existing;

	const created = document.createElement('canvas');
	created.id = 'render';
	document.body.appendChild(created);
	return created;
}

export const worker: Backend = {
	init() {
		thread = new Worker(new URL('render.js', import.meta.url), { type: 'module' });

		const element = canvas();
		const offscreen = element.transferControlToOffscreen();

		thread.postMessage({ $: 'init', canvas: offscreen, ...size(element) } satisfies rpc.Init, [offscreen]);

		addEventListener('resize', () => {
			thread.postMessage({ $: 'resize', ...size(element) } satisfies rpc.Resize);
		});
	},
	tick(world) {
		thread?.postMessage({ $: 'tick', world } satisfies rpc.Tick);
	},
	load(from) {
		thread?.postMessage({ $: 'load', ...from } satisfies rpc.Load);
	},
};

let backend: Backend = worker;

/** Replaces the worker, and has to be called before the client starts. */
export function use(next: Backend): void {
	backend = next;
}

export function init() {
	backend.init();
}

export function tick(world: WorldDiff) {
	backend.tick(world);
}

export function load(from: Welcome) {
	backend.load(from);
}
