import { Engine, Scene, ShaderStore, type EngineOptions } from '@babylonjs/core';
import { engineOptions, shaders } from './renders.js';

export type { EngineOptions };

export let engine: Engine, scene: Scene;

export function initScene(canvas: OffscreenCanvas | HTMLCanvasElement, options: EngineOptions = {}) {
	// The suffixes are how Babylon looks a shader up from a `ShaderMaterial` name.
	for (const [name, { vertex, fragment }] of shaders) {
		ShaderStore.ShadersStore[name + 'VertexShader'] = vertex;
		ShaderStore.ShadersStore[name + 'FragmentShader'] = fragment;
	}

	// A worker has no audio context.
	engine = new Engine(canvas, true, { audioEngine: false, ...engineOptions, ...options });
	scene = new Scene(engine);

	engine.runRenderLoop(() => {
		if (!scene.activeCamera) return;

		scene.render();
	});
}
