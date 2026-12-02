import type { ClientEvents, ServerEvents, Welcome } from '@sumeria/core';
import { io as connect, type Socket } from 'socket.io-client';
import * as render from './render_thread.js';
import * as world from './world.js';

export let socket: Socket<ServerEvents, ClientEvents>;

/** What the server sent on connect, or null before it has. */
export let welcome: Welcome | null = null;

export function init(port: number): Socket<ServerEvents, ClientEvents> {
	socket = connect(`http://localhost:${port}`, { transports: ['websocket'] });

	socket.on('connect', () => {
		console.info('[socket] connected to the server on port', port);
	});

	socket.on('connect_error', error => {
		console.error('[socket] could not connect:', error.message);
	});

	socket.on('welcome', info => {
		welcome = info;
		world.load(info);
		render.load(info);
		world.changed();
	});

	socket.on('tick', diff => {
		world.update(diff);
		render.tick(diff);
		world.changed();
	});

	socket.on('disconnect', reason => {
		welcome = null;
		world.reset();
		world.changed();
		console.warn('[socket] disconnected:', reason);
	});

	return socket;
}

export function input(action: string, active: boolean): void {
	socket?.emit('input', action, active);
}

/**
 * Sends a one-off request to the game, which is how UI acts on the world.
 * Resolves with what the game's command hook returned, and rejects if it threw.
 */
export async function command(name: string, ...args: unknown[]): Promise<unknown> {
	if (!socket) throw new Error(`Can not send the "${name}" command without a connection`);

	const reply = await socket.emitWithAck('command', name, args);

	if ('error' in reply) throw new Error(reply.error);

	return reply.result;
}
