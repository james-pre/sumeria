import type { EngineOptions, Scene, TransformNode } from '@babylonjs/core';
import type { EntitySaveData, ZoneData } from '@sumeria/core';

/**
 * Builds the node for one entity; position and rotation are applied by the engine afterwards.
 * The entity's data is passed so one type can look different per instance.
 */
export type EntityRenderer<Data extends EntitySaveData = EntitySaveData> = (scene: Scene, data: Data) => TransformNode;

// Renderers narrow the data to their own entity's type, which the map can not track per key.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const renderers = new Map<string, EntityRenderer<any>>();

/** Brings an entity's node up to date with its data, for entities whose look depends on more than where they are. */
export type EntityUpdater<Data extends EntitySaveData = EntitySaveData> = (node: TransformNode, data: Data) => void;

/** Each runs whenever an entity of its type changes, after its position and rotation are applied. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updaters = new Map<string, EntityUpdater<any>>();

/** Scene-wide setup, for anything that belongs to the world rather than one entity. */
export type WorldRenderer = (scene: Scene) => void;

/** Each runs once per world load, before any entity is built. */
export const worldRenderers = new Set<WorldRenderer>();

/**
 * Builds the fixed set dressing for one zone. Whatever it returns is disposed when the
 * player leaves, so a zone can be as heavy as it likes without leaking into the next one.
 */
export type ZoneRenderer = (scene: Scene, zone: ZoneData) => TransformNode;

/** Runs when the player enters a zone, keyed by zone id. */
export const zoneRenderers = new Map<string, ZoneRenderer>();

export interface ShaderSource {
	vertex: string;
	fragment: string;
}

export const shaders = new Map<string, ShaderSource>();

/** The game's options for the Babylon engine, applied when the scene is created. */
export const engineOptions: EngineOptions = {};
