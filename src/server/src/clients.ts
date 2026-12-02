import type { ClientEvents, Entity, ServerEvents } from '@sumeria/core';
import type { Socket } from 'socket.io';

export interface Client {
	id: string;
	socket: Socket<ClientEvents, ServerEvents>;
	entity: Entity | null;
	/** Whether the server spawned `entity` for this client, which makes it the server's to dispose. */
	spawned: boolean;
}

export const clients = new Map<string, Client>();
