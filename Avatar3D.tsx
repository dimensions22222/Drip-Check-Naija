import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { ACESFilmicToneMapping, Box3, Color, Vector3, type Material, type Mesh, type Object3D } from "three";
import { itemFor, type Character, type Look } from "./src/Avatar_/catalog";

type Avatar3DProps = {
  character: Character;
  look: Look;
  className?: string;
  fallback?: ReactNode;
};

const MODEL_URLS: Record<Character, string> = {
  masc: "/assets/avatars/male.glb",
  femme: "/assets/avatars/female.glb",
};

const VIEW_ANGLES: Record<Look["view"], number> = {
  all: 0,
  front: 0,
  side: Math.PI / 2,
  back: Math.PI,
};

type BoundaryProps = { children: ReactNode; fallback: (message: string) => ReactNode };
type BoundaryState = { message: string | null };

class LoadBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { message: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { message: error.message };
  }

  render() {
    return this.state.message ? this.props.fallback(this.state.message) : this.props.children;
  }
}

type ColorSlot = "skin" | "hair" | "top" | "bottom" | "shoes";

function colorSlotFor(meshName: string, materialName: string): ColorSlot | undefined {
  const mesh = meshName.toLowerCase();
  const material = materialName.toLowerCase();

  if (material.includes("skin")) return "skin";
  if (material.includes("hair")) return "hair";
  if (material.includes("pant")) return "bottom";
  if (/(sole|lace|toecap|upper|under)/.test(mesh) && /(white|red)/.test(material)) return "shoes";
  if (/(shirt|sleeve|collar|cuff)/.test(mesh) && material.includes("red")) return "top";
  return undefined;
}

function hasColor(material: Material): material is Material & { color: Color } {
  return "color" in material;
}

function Model({ character, look }: { character: Character; look: Look }) {
  const root = useRef<Object3D>(null);
  const { scene, animations } = useGLTF(MODEL_URLS[character]);
  const model = useMemo(() => clone(scene), [scene]);
  const { actions } = useAnimations(animations, root);
  const colors = useMemo<Record<ColorSlot, string>>(() => ({
    skin: look.skin,
    hair: look.hairColor,
    top: itemFor(look.top)?.color ?? "#A78BFA",
    bottom: itemFor(look.bottom)?.color ?? "#4B4966",
    shoes: itemFor(look.shoes)?.color ?? "#FFF4E6",
  }), [character, look.skin, look.hairColor, look.top, look.bottom, look.shoes]);

  useLayoutEffect(() => {
    const ownedMaterials: Material[] = [];
    model.traverse((object) => {
      if (!(object as Mesh).isMesh) return;
      const mesh = object as Mesh;
      mesh.frustumCulled = false;
      const cloneMaterial = (material: Material) => {
        const copy = material.clone();
        copy.userData.colorSlot = colorSlotFor(mesh.name, material.name);
        ownedMaterials.push(copy);
        return copy;
      };
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(cloneMaterial)
        : cloneMaterial(mesh.material);
    });

    const bounds = new Box3().setFromObject(model);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    if (size.y > 0) {
      model.position.set(-center.x, -center.y, -center.z);
      root.current?.scale.setScalar(2.8 / size.y);
    }

    return () => ownedMaterials.forEach((material) => material.dispose());
  }, [model]);

  useLayoutEffect(() => {
    model.traverse((object) => {
      const expression = object.name.match(/face_(normal|happy|serious|surprised)/i)?.[1]?.toLowerCase();
      if (expression) object.visible = expression === look.expression;
    });
  }, [look.expression, model]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object as Mesh).isMesh) return;
      const mesh = object as Mesh;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const slot = material.userData.colorSlot as ColorSlot | undefined;
        if (slot && hasColor(material)) {
          material.color.set(colors[slot]);
        }
      }
    });
  }, [colors, model]);

  useEffect(() => {
    const characterPrefix = character === "masc" ? "Boy" : "Girl";
    const idle = Object.entries(actions).find(([name]) => new RegExp(`^${characterPrefix}_idle[_\\s-]*breathe`, "i").test(name))?.[1];
    idle?.reset().fadeIn(0.35).play();
    return () => {
      idle?.fadeOut(0.25);
    };
  }, [actions, character]);

  return <group ref={root} dispose={null}><primitive object={model} /></group>;
}

type ControlsRef = ComponentRef<typeof OrbitControls>;

function CameraView({ view, controls }: { view: Look["view"]; controls: React.RefObject<ControlsRef | null> }) {
  const target = VIEW_ANGLES[view];
  const transitioning = useRef(true);

  useEffect(() => {
    transitioning.current = true;
  }, [view]);

  useFrame((_, delta) => {
    if (!transitioning.current) return;
    const orbit = controls.current;
    if (!orbit) return;
    const current = orbit.getAzimuthalAngle();
    const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    if (Math.abs(difference) < 0.002) {
      transitioning.current = false;
      return;
    }
    orbit.setAzimuthalAngle(current + difference * Math.min(1, delta * 5));
    orbit.update();
  });

  return null;
}

function LoadingState() {
  return <Html center><div className="avatar-3d__loading" role="status">LOADING V9 AVATAR…</div></Html>;
}

export default function Avatar3D({ character, look, className = "", fallback = null }: Avatar3DProps) {
  const controls = useRef<ControlsRef>(null);
  const url = MODEL_URLS[character];

  return (
    <LoadBoundary key={character} fallback={(message) => (
      <div className={`avatar-3d__error ${className}`} role="alert">
        <div>
          <b>3D preview unavailable</b>
          <p>Could not load {url}: {message}</p>
        </div>
        {fallback && <div className="avatar-3d__fallback">{fallback}<small>2D preview only · v9 3D model not loaded</small></div>}
      </div>
    )}>
      <div className={`avatar-3d ${className}`}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.15, 5], fov: 34, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }}
          fallback={<div className="avatar-3d__error" role="alert">This browser does not support WebGL. The 3D avatar cannot be displayed.</div>}
        >
          <color attach="background" args={["#332d40"]} />
          <ambientLight intensity={1.35} />
          <directionalLight position={[4, 6, 5]} intensity={3.2} castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-4, 3, -4]} intensity={2.2} color="#c6a9ff" />
          <Suspense fallback={<LoadingState />}>
            <Model character={character} look={look} />
            <ContactShadows position={[0, -1.42, 0]} opacity={0.42} scale={4.5} blur={2.4} far={3} />
          </Suspense>
          <OrbitControls
            ref={controls}
            target={[0, 0, 0]}
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={3.2}
            maxDistance={7.5}
            minPolarAngle={0.7}
            maxPolarAngle={2.35}
            rotateSpeed={0.75}
          />
          <CameraView view={look.view} controls={controls} />
        </Canvas>
      </div>
    </LoadBoundary>
  );
}
