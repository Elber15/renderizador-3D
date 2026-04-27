/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TransformAnchor {
  CENTER = 'center',
  BOTTOM = 'bottom',
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export enum GeometryType {
  BOX = 'box',
  SPHERE = 'sphere',
  CYLINDER = 'cylinder',
  PLANE = 'plane',
  CONE = 'cone',
  TORUS = 'torus',
  MODEL = 'model', // External URL
}

export enum MaterialType {
  STANDARD = 'standard',
  PBR = 'pbr',
  UNLIT = 'unlit',
}

export interface Material {
  type: MaterialType;
  color: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  transparent?: boolean;
}

export interface SceneObject {
  id: string;
  name: string;
  type: GeometryType;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  material: Material;
  modelUrl?: string; // For type === MODEL
}

export enum LightType {
  DIRECTIONAL = 'directional',
  POINT = 'point',
  SPOT = 'spot',
  AMBIENT = 'ambient',
}

export interface LightObject {
  id: string;
  type: LightType;
  position: Vector3;
  color: string;
  intensity: number;
}

export interface ARScene {
  id: string;
  name: string;
  description: string;
  objects: SceneObject[];
  lights: LightObject[];
  environment: {
    backgroundColor: string;
    showGrid: boolean;
  };
}
