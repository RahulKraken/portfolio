"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];
type Axis = "x" | "y" | "z";

// *-rodin: Rodin Gen-2.5 Extreme-High generations (2M triangles, 4K PBR), used as generated
export const models = ["boots-rodin", "helmet-rodin", "suit-rodin"] as const;
export type ModelName = (typeof models)[number];

/** Where each model ends up, by what was asked of it. Measuring every point of one takes a while. */
const fitted = new Map<
  string,
  { scale: THREE.Vector3; position: THREE.Vector3 }
>();

const url = (name: ModelName) => `/models/${name}.glb`;

/**
 * A generated mesh fitted to a footprint. `turn` fixes the source orientation first; `fit`
 * then scales so the given axis measures that many scene units (a partial per-axis map
 * stretches only where the layout needs it). Unless `native`, the result is centred on x/z
 * and rests on y = 0.
 */
export function Model({
  name,
  fit,
  turn = [0, 0, 0],
  position,
  rotation,
  scale,
  native = false,
  gloss,
}: {
  name: ModelName;
  fit: [Axis, number] | Partial<Record<Axis, number>>;
  turn?: V3;
  position?: V3;
  rotation?: V3;
  scale?: V3;
  native?: boolean;
  /** roughness for meshes that ship without a metal/roughness map (Meshy's base-colour-only output) */
  gloss?: number;
}) {
  const { scene } = useGLTF(url(name));
  const key = JSON.stringify([fit, turn, native, gloss]);
  const object = useMemo(() => {
    const inner = scene.clone(true);
    inner.rotation.set(...turn);
    const pivot = new THREE.Group();
    pivot.add(inner);
    const known = fitted.get(name + key);
    if (known) {
      inner.scale.copy(known.scale);
      inner.position.copy(known.position);
    } else {
      pivot.updateMatrixWorld(true);
      // precise bounds: a turned mesh's rotated bounding box overstates its size and lifts it
      // off whatever it rests on (the helmet, tipped back onto its chin bar and neck roll)
      const dims = new THREE.Box3()
        .setFromObject(inner, true)
        .getSize(new THREE.Vector3());
      if (Array.isArray(fit)) {
        inner.scale.setScalar(fit[1] / dims[fit[0]]);
      } else {
        const given = (Object.keys(fit) as Axis[]).filter((a) => fit[a]);
        const uniform = fit[given[0]]! / dims[given[0]];
        inner.scale.set(
          fit.x ? fit.x / dims.x : uniform,
          fit.y ? fit.y / dims.y : uniform,
          fit.z ? fit.z / dims.z : uniform,
        );
      }
      if (!native) {
        pivot.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(inner, true);
        const center = box.getCenter(new THREE.Vector3());
        inner.position.set(-center.x, -box.min.y, -center.z);
      }
      fitted.set(name + key, {
        scale: inner.scale.clone(),
        position: inner.position.clone(),
      });
    }
    inner.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const material = mesh.material as THREE.MeshStandardMaterial;
      if (!material.metalnessMap) {
        const own = material.clone();
        own.metalness = 0;
        own.roughness = gloss ?? 0.8;
        mesh.material = own;
      }
    });
    return pivot;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, key]);
  return (
    <primitive
      object={object}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}

for (const name of models) useGLTF.preload(url(name));
