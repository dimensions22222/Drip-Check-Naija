import { Component, Suspense, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import type { Group } from "three";

const MOODS = ["normal", "happy", "serious", "surprised"] as const;
const MOVES = ["Idle", "Wave", "Pose"] as const;
const VIEWS = { Front: 0, Side: Math.PI / 2, Back: Math.PI };

type Mood = (typeof MOODS)[number];
type Move = (typeof MOVES)[number];
type Avatar3DProps = { url?: string; className?: string; fallback?: ReactNode };

class LoadBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // A missing or invalid GLB should leave the studio usable.
  }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Model({ url, mood, move, angle }: { url: string; mood: Mood; move: Move; angle: number }) {
  const group = useRef<Group>(null);
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    scene.traverse((o) => {
      const match = o.name.match(/_(?:mouth|brows)_(normal|happy|serious|surprised)_/);
      if (match) o.visible = match[1] === mood;
      // Skinned parts can be wrongly culled while animating
      o.frustumCulled = false;
    });
  }, [scene, mood]);

  useEffect(() => {
    const action = actions[move];
    action?.reset().fadeIn(0.25).play();
    return () => {
      action?.fadeOut(0.25);
    };
  }, [actions, move]);

  return (
    <group ref={group} rotation-y={angle} position={[0, -2.6, 0]}>
      <primitive object={scene} />
    </group>
  );
}

export default function Avatar3D({ url = "/girl_rigged.glb", className = "", fallback = null }: Avatar3DProps) {
  const [mood, setMood] = useState<Mood>("normal");
  const [move, setMove] = useState<Move>("Idle");
  const [view, setView] = useState<keyof typeof VIEWS>("Front");

  const row = <T extends string>(items: readonly T[], current: T, pick: (v: T) => void) => (
    <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 8 }}>
      {items.map((item) => (
        <button key={item} onClick={() => pick(item)} aria-pressed={item === current}
          style={{ fontWeight: item === current ? 700 : 400, textTransform: "capitalize" }}>
          {item}
        </button>
      ))}
    </div>
  );

  return (
    <LoadBoundary fallback={fallback}>
      <div className={`avatar-3d ${className}`}>
      <div className="avatar-3d__canvas">
        <Canvas flat camera={{ position: [0, 0, 10], fov: 35 }}>
          <Suspense fallback={null}>
            <Model url={url} mood={mood} move={move} angle={VIEWS[view]} />
          </Suspense>
          <OrbitControls enablePan={false} />
        </Canvas>
      </div>
      <div className="avatar-3d__options" aria-label="3D avatar controls">
        {row(Object.keys(VIEWS) as (keyof typeof VIEWS)[], view, setView)}
        {row(MOODS, mood, setMood)}
        {row(MOVES, move, setMove)}
      </div>
      </div>
    </LoadBoundary>
  );
}
