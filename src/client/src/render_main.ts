import { engine, initScene, load, update, type EngineOptions } from '@sumeria/render';
import { error } from 'ioium';
import { canvas, type Backend } from './render_thread.js';

/** Settles once the last world sent to the renderer has been drawn into the scene. */
export let ready: Promise<void> = Promise.resolve();

function report(cause: unknown): void {
	error('[render]', cause);
}

/**
 * Draws on the page itself, so the interface can use the scene directly:
 * picking, projecting to the screen, and attaching camera controls.
 */
export function mainThread(options?: EngineOptions): Backend {
	return {
		init() {
			const element = canvas();
			initScene(element, options);
			// Observing the canvas rather than the window also catches the page showing it after it was hidden.
			new ResizeObserver(() => engine.resize()).observe(element);
		},
		load(from) {
			ready = load(from).catch(report);
		},
		tick(world) {
			ready = ready.then(() => update(world)).catch(report);
		},
	};
}
