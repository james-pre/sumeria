import { game, playerType, World, type CommandResult } from '@sumeria/core';
import { error, errorText } from 'ioium';
import { clients, type Client } from './clients.js';
import { io } from './socket.js';

export const world = new World();

world.on('tick', diff => {
	io.emit('tick', diff);
});

/** Gives a client its entity and sends it the world, which is how it starts over whenever the world changes. */
function seat(client: Client): void {
	if (client.spawned) client.entity?.dispose();

	client.entity = null;
	client.spawned = false;

	if (playerType) {
		client.entity = new playerType(world);
		client.entity.init();
		client.spawned = true;
	}

	// Before the welcome, so whatever the game does with the new entity is already in it.
	const chosen = game.join?.(world, client.entity);

	if (chosen !== undefined && chosen !== client.entity) {
		if (client.spawned) client.entity?.dispose();
		client.entity = chosen;
		client.spawned = false;
	}

	client.socket.emit('welcome', { entity: client.entity?.id ?? null, world: world.toJSON() });
}

world.on('load', () => {
	for (const client of clients.values()) {
		// Loading disposed every entity, including the ones spawned for clients.
		client.spawned = false;
		seat(client);
	}
});

io.on('connection', socket => {
	const client: Client = { id: socket.id, socket, entity: null, spawned: false };
	clients.set(socket.id, client);
	seat(client);

	socket.on('input', (action, active) => {
		client.entity?.input(action, active);
	});

	socket.on('command', (name, args, reply) => {
		let result: CommandResult;

		try {
			result = { result: game.command?.(world, name, client.entity, ...(Array.isArray(args) ? args : [])) };
		} catch (cause) {
			error(`Command "${name}" failed:`, cause);
			result = { error: errorText(cause) };
		}

		if (typeof reply == 'function') reply(result);
	});

	socket.on('disconnect', () => {
		game.leave?.(world, client.entity);
		if (client.spawned) client.entity?.dispose();
		clients.delete(socket.id);
	});
});
