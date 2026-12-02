import type { UUID } from 'utilium';
import type { WorldData, WorldDiff } from './World.js';

/** Sent on connect and whenever the world is loaded again, before the next tick. */
export interface Welcome {
	/** The entity this client controls, or null when it is only spectating. */
	entity: UUID | null;
	world: WorldData;
}

/** What the server sends back for a command. */
export type CommandResult = { result: unknown } | { error: string };

export interface ClientEvents {
	input(action: string, active: boolean): void;
	/** A one-off request from the UI, handled by the game rather than an entity. */
	command(name: string, args: unknown[], reply: (result: CommandResult) => void): void;
}

export interface ServerEvents {
	welcome(info: Welcome): void;
	/** Full world state, sent on de-sync */
	world(data: WorldData): void;
	tick(data: WorldDiff): void;
}
