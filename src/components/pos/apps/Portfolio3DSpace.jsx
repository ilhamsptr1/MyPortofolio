import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getProjectDescription, PROFILE, PROJECTS } from '../../../data/portfolioData';

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="pos-3d-fallback">
          <h3>{this.props.t.threeD.unavailableTitle}</h3>
          <p>{this.props.t.threeD.unavailableBody}</p>
          <button type="button" className="pos-3d-exit-btn" onClick={this.props.onExit}>
            {this.props.t.threeD.backPos}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// All 11 projects cleanly placed along Back (5), Left (3), and Right (3) walls
// Elevated clearly above the POS monitor so zero labels are obscured
const FRAME_PLACEMENTS = [
  // Back wall (5 frames)
  { pos: [-3.4, 1.82, -3.38], rot: [0, 0.14, 0], cam: [-2.6, 1.55, 0.3], target: [-3.4, 1.75, -3.38] },
  { pos: [-1.7, 1.88, -3.44], rot: [0, 0.06, 0], cam: [-1.3, 1.55, 0.3], target: [-1.7, 1.82, -3.44] },
  { pos: [0.0, 1.9, -3.46], rot: [0, 0, 0], cam: [0.0, 1.6, 0.35], target: [0.0, 1.84, -3.46] },
  { pos: [1.7, 1.88, -3.44], rot: [0, -0.06, 0], cam: [1.3, 1.55, 0.3], target: [1.7, 1.82, -3.44] },
  { pos: [3.4, 1.82, -3.38], rot: [0, -0.14, 0], cam: [2.6, 1.55, 0.3], target: [3.4, 1.75, -3.38] },
  // Left wall (3 frames)
  { pos: [-4.42, 1.35, -1.9], rot: [0, Math.PI / 2, 0], cam: [-0.8, 1.25, -1.6], target: [-4.42, 1.3, -1.9] },
  { pos: [-4.42, 1.35, 0.0], rot: [0, Math.PI / 2, 0], cam: [-0.8, 1.25, 0.1], target: [-4.42, 1.3, 0.0] },
  { pos: [-4.42, 1.35, 1.9], rot: [0, Math.PI / 2, 0], cam: [-0.8, 1.25, 1.7], target: [-4.42, 1.3, 1.9] },
  // Right wall (3 frames)
  { pos: [4.42, 1.35, -1.9], rot: [0, -Math.PI / 2, 0], cam: [0.8, 1.25, -1.6], target: [4.42, 1.3, -1.9] },
  { pos: [4.42, 1.35, 0.0], rot: [0, -Math.PI / 2, 0], cam: [0.8, 1.25, 0.1], target: [4.42, 1.3, 0.0] },
  { pos: [4.42, 1.35, 1.9], rot: [0, -Math.PI / 2, 0], cam: [0.8, 1.25, 1.7], target: [4.42, 1.3, 1.9] },
];

const DEFAULT_CAM = { pos: [0, 1.45, 5.5], target: [0, 0.72, -1.0] };

function ProjectFrame({ project, position, rotation, isActive, onSelect }) {
  const texture = useTexture(project.wide);
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const target = hovered || isActive ? 1.07 : 1;
    const s = meshRef.current.scale.x + (target - meshRef.current.scale.x) * Math.min(1, delta * 9);
    meshRef.current.scale.set(s, s, 1);
  });

  return (
    <group position={position} rotation={rotation} ref={meshRef}>
      <mesh
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
      >
        <boxGeometry args={[1.5, 0.96, 0.06]} />
        <meshStandardMaterial color={isActive ? '#c82000' : '#18191b'} roughness={0.42} metalness={0.15} />
      </mesh>

      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[1.38, 0.84]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      <Text
        position={[0, -0.58, 0.04]}
        fontSize={0.095}
        color="#1d1e1b"
        anchorX="center"
        anchorY="top"
      >
        {`${project.title} (${project.year})`}
      </Text>
    </group>
  );
}

function StudioDesk({ reducedMotion }) {
  const receiptRef = useRef(null);

  useFrame((state) => {
    if (reducedMotion || !receiptRef.current) return;
    receiptRef.current.position.y = 1.05 + Math.sin(state.clock.elapsedTime * 1.4) * 0.022;
  });

  return (
    <group position={[0, -1.25, 0.2]}>
      {/* Warm wood-tone counter top */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.9, 0.14, 1.85]} />
        <meshStandardMaterial color="#3c3329" roughness={0.68} />
      </mesh>
      {/* Front accent apron */}
      <mesh position={[0, 0.25, 0.86]} castShadow>
        <boxGeometry args={[4.75, 0.16, 0.08]} />
        <meshStandardMaterial color="#27211b" roughness={0.75} />
      </mesh>
      {/* Steel counter legs */}
      <mesh position={[-2.15, -0.32, 0]} castShadow>
        <boxGeometry args={[0.16, 1.34, 1.5]} />
        <meshStandardMaterial color="#18191b" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh position={[2.15, -0.32, 0]} castShadow>
        <boxGeometry args={[0.16, 1.34, 1.5]} />
        <meshStandardMaterial color="#18191b" roughness={0.55} metalness={0.3} />
      </mesh>

      {/* Studio Laptop on left of desk */}
      <group position={[-1.45, 0.49, 0.1]} rotation={[0, 0.24, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.82, 0.03, 0.56]} />
          <meshStandardMaterial color="#2a2c30" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.28, -0.26]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.82, 0.54, 0.03]} />
          <meshStandardMaterial color="#1d1e22" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.28, -0.24]} rotation={[-0.22, 0, 0]}>
          <planeGeometry args={[0.74, 0.46]} />
          <meshBasicMaterial color="#141413" />
        </mesh>
      </group>

      {/* Cash drawer */}
      <mesh position={[0, 0.61, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.28, 0.98]} />
        <meshStandardMaterial color="#161719" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* POS Stand */}
      <mesh position={[0, 0.88, -0.04]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.42, 0.14]} />
        <meshStandardMaterial color="#111214" roughness={0.42} />
      </mesh>

      {/* POS Monitor Bezel */}
      <group position={[0, 1.32, 0.04]} rotation={[-0.12, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.56, 0.98, 0.09]} />
          <meshStandardMaterial color="#191a1c" roughness={0.38} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.38, 0.82]} />
          <meshBasicMaterial color="#fafaf7" />
        </mesh>
        <Text position={[0, 0.13, 0.056]} fontSize={0.1} color="#141414" anchorX="center">
          {PROFILE.handle.toUpperCase()}
        </Text>
        <Text position={[0, -0.05, 0.056]} fontSize={0.068} color="#595959" anchorX="center">
          11 LIVE PROJECTS · STUDIO 3D
        </Text>
        {/* Card reader on right edge */}
        <mesh position={[0.84, 0, 0]} castShadow>
          <boxGeometry args={[0.13, 0.48, 0.11]} />
          <meshStandardMaterial color="#111214" roughness={0.35} />
        </mesh>
      </group>

      {/* Thermal Receipt Printer */}
      <mesh position={[1.18, 0.66, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.38, 0.64]} />
        <meshStandardMaterial color="#18191b" roughness={0.42} />
      </mesh>
      <mesh ref={receiptRef} position={[1.18, 1.05, 0.14]} rotation={[0.12, 0, 0]}>
        <planeGeometry args={[0.32, 0.44]} />
        <meshStandardMaterial color="#f4f3f0" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CameraRig({ focusIndex, controlsRef, reducedMotion }) {
  const { camera } = useThree();
  const goalPos = useMemo(() => new THREE.Vector3(), []);
  const goalTarget = useMemo(() => new THREE.Vector3(), []);
  const animating = useRef(false);

  useEffect(() => {
    const dest = focusIndex === null ? DEFAULT_CAM : FRAME_PLACEMENTS[focusIndex] || DEFAULT_CAM;
    goalPos.set(...(dest.cam || dest.pos));
    goalTarget.set(...dest.target);
    if (reducedMotion) {
      camera.position.copy(goalPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalTarget);
        controlsRef.current.update();
      }
      animating.current = false;
    } else {
      animating.current = true;
    }
  }, [focusIndex, camera, controlsRef, goalPos, goalTarget, reducedMotion]);

  useFrame((_, delta) => {
    if (!animating.current) return;
    const t = Math.min(1, delta * 5.2);
    camera.position.lerp(goalPos, t);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget, t);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goalPos) < 0.04) {
      animating.current = false;
    }
  });

  return null;
}

function StudioRoom({ selected, focusIndex, onSelect, reducedMotion }) {
  const controlsRef = useRef(null);

  return (
    <>
      <color attach="background" args={['#c8c574']} />
      <fog attach="fog" args={['#c8c574', 10, 20]} />
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#fffce6', '#6b6738', 0.55]} />
      <directionalLight
        position={[3.5, 7.5, 5.5]}
        intensity={1.25}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-3.5, 3.5, 1.5]} intensity={0.45} color="#fff5cc" />

      {/* Warm studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.24, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#b3ae62" roughness={0.88} />
      </mesh>

      {/* Back & Side Olive Studio Walls + Baseboard Trim */}
      <mesh position={[0, 1.4, -3.54]} receiveShadow>
        <planeGeometry args={[11, 7.4]} />
        <meshStandardMaterial color="#cfcb7b" roughness={0.85} />
      </mesh>
      <mesh position={[0, -2.14, -3.5]}>
        <boxGeometry args={[9.2, 0.2, 0.08]} />
        <meshStandardMaterial color="#27241e" roughness={0.7} />
      </mesh>

      <mesh position={[-4.54, 1.4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 7.4]} />
        <meshStandardMaterial color="#c4c070" roughness={0.85} />
      </mesh>
      <mesh position={[4.54, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 7.4]} />
        <meshStandardMaterial color="#c4c070" roughness={0.85} />
      </mesh>

      <StudioDesk reducedMotion={reducedMotion} />

      <Suspense fallback={null}>
        {PROJECTS.slice(0, FRAME_PLACEMENTS.length).map((project, i) => (
          <ProjectFrame
            key={project.id}
            project={project}
            position={FRAME_PLACEMENTS[i].pos}
            rotation={FRAME_PLACEMENTS[i].rot}
            isActive={selected?.id === project.id}
            onSelect={(proj) => onSelect(proj, i)}
          />
        ))}
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={2.4}
        maxDistance={7.6}
        maxPolarAngle={Math.PI / 2.02}
        minPolarAngle={0.42}
        target={DEFAULT_CAM.target}
        enableDamping={!reducedMotion}
      />

      <CameraRig
        focusIndex={focusIndex}
        controlsRef={controlsRef}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default function Portfolio3DSpace({ onExit, onOpenPreview, reducedMotion, sound, lang = 'en', t }) {
  const [focusIndex, setFocusIndex] = useState(null);
  const selected = focusIndex !== null ? PROJECTS[focusIndex] : null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onExit();
      if (e.key === 'ArrowRight') {
        setFocusIndex((prev) => (prev === null ? 0 : (prev + 1) % PROJECTS.length));
      }
      if (e.key === 'ArrowLeft') {
        setFocusIndex((prev) => (prev === null ? PROJECTS.length - 1 : (prev - 1 + PROJECTS.length) % PROJECTS.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onExit]);

  const stepFocus = (delta) => {
    sound.tap();
    setFocusIndex((prev) => {
      if (prev === null) return delta > 0 ? 0 : PROJECTS.length - 1;
      return (prev + delta + PROJECTS.length) % PROJECTS.length;
    });
  };

  return (
    <div className="pos-3d-overlay" role="dialog" aria-modal="true" aria-label="Ilham 3D Portfolio Space">
      <div className="pos-3d-hud-top">
        <button
          type="button"
          className="pos-3d-exit-btn"
          onClick={() => {
            sound.back();
            onExit();
          }}
        >
          {t.threeD.backPos}
        </button>
        <div className="pos-3d-hud-pill">{t.threeD.hudHint}</div>
      </div>

      <CanvasErrorBoundary onExit={onExit} t={t}>
        <Canvas shadows camera={{ position: DEFAULT_CAM.pos, fov: 46 }} dpr={[1, 1.75]}>
          <StudioRoom
            selected={selected}
            focusIndex={focusIndex}
            onSelect={(_proj, idx) => {
              sound.select(true);
              setFocusIndex(idx);
            }}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Mobile & Desktop Quick-Step Camera Stepper */}
      <div className="pos-3d-stepper" role="group" aria-label="Step through 3D project frames">
        <button type="button" className="pos-3d-step-btn" onClick={() => stepFocus(-1)}>
          {t.threeD.prev}
        </button>
        <span className="pos-3d-step-count">
          {focusIndex === null ? `0 / ${PROJECTS.length}` : `${focusIndex + 1} / ${PROJECTS.length}`}
        </span>
        <button type="button" className="pos-3d-step-btn" onClick={() => stepFocus(1)}>
          {t.threeD.next}
        </button>
      </div>

      {selected && (
        <div className="pos-3d-inspector" role="region" aria-label={`${selected.title} details`}>
          <div className="pos-3d-insp-head">
            <div>
              <strong>{selected.title}</strong>
              <span> · {selected.year}</span>
            </div>
            <button
              type="button"
              className="pos-3d-insp-close"
              onClick={() => setFocusIndex(null)}
              aria-label="Close inspector"
            >
              ×
            </button>
          </div>
          <p className="pos-3d-insp-desc">{getProjectDescription(selected, lang)}</p>
          <div className="pos-3d-insp-actions">
            {selected.embeddable !== false && (
              <button
                type="button"
                className="pos-rc-btn pos-rc-btn-primary"
                onClick={() => {
                  sound.open();
                  onOpenPreview(selected);
                }}
              >
                {t.projects.livePreview}
              </button>
            )}
            <a
              href={selected.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`pos-rc-btn ${
                selected.embeddable === false ? 'pos-rc-btn-primary' : 'pos-rc-btn-secondary'
              }`}
              onClick={() => sound.tap()}
            >
              {t.projects.visitSite}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
