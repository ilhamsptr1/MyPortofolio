import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, useTexture } from '@react-three/drei';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';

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
          <h3>WebGL preview unavailable</h3>
          <p>Your browser disabled 3D acceleration. You can still browse all 10 live projects from the POS screen.</p>
          <button type="button" className="pos-3d-exit-btn" onClick={this.props.onExit}>
            ← Back to POS
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
      {/* Dark matte frame */}
      <mesh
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
        <boxGeometry args={[1.68, 1.08, 0.06]} />
        <meshStandardMaterial color={isActive ? '#c82000' : '#18191b'} roughness={0.45} />
      </mesh>

      {/* Crisp project screenshot canvas */}
      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[1.54, 0.94]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Plate title beneath frame */}
      <Text
        position={[0, -0.68, 0.04]}
        fontSize={0.11}
        color="#18191b"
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
    receiptRef.current.position.y = 1.05 + Math.sin(state.clock.elapsedTime * 1.4) * 0.025;
  });

  return (
    <group position={[0, -1.1, 0]}>
      {/* Studio counter table */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[4.8, 0.14, 1.8]} />
        <meshStandardMaterial color="#2a3127" roughness={0.75} />
      </mesh>
      {/* Counter legs */}
      <mesh position={[-2.1, -0.3, 0]}>
        <boxGeometry args={[0.16, 1.3, 1.5]} />
        <meshStandardMaterial color="#1b2019" roughness={0.8} />
      </mesh>
      <mesh position={[2.1, -0.3, 0]}>
        <boxGeometry args={[0.16, 1.3, 1.5]} />
        <meshStandardMaterial color="#1b2019" roughness={0.8} />
      </mesh>

      {/* Cash drawer */}
      <mesh position={[0, 0.62, 0.05]}>
        <boxGeometry args={[1.35, 0.3, 1.0]} />
        <meshStandardMaterial color="#161719" roughness={0.5} />
      </mesh>

      {/* POS Stand */}
      <mesh position={[0, 0.92, -0.04]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.28, 0.45, 0.16]} />
        <meshStandardMaterial color="#111214" roughness={0.45} />
      </mesh>

      {/* POS Monitor Bezel */}
      <group position={[0, 1.38, 0.04]} rotation={[-0.14, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.64, 1.04, 0.1]} />
          <meshStandardMaterial color="#191a1c" roughness={0.4} />
        </mesh>
        {/* Glowing POS screen */}
        <mesh position={[0, 0, 0.054]}>
          <planeGeometry args={[1.46, 0.88]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Text position={[0, 0.14, 0.06]} fontSize={0.11} color="#141414" anchorX="center">
          {PROFILE.handle.toUpperCase()}
        </Text>
        <Text position={[0, -0.06, 0.06]} fontSize={0.075} color="#595959" anchorX="center">
          CLICK ANY WALL FRAME TO INSPECT
        </Text>
        {/* Card reader on right edge */}
        <mesh position={[0.88, 0, 0]}>
          <boxGeometry args={[0.14, 0.52, 0.12]} />
          <meshStandardMaterial color="#111214" roughness={0.35} />
        </mesh>
      </group>

      {/* Thermal Receipt Printer */}
      <mesh position={[1.18, 0.67, 0.14]}>
        <boxGeometry args={[0.56, 0.4, 0.64]} />
        <meshStandardMaterial color="#18191b" roughness={0.45} />
      </mesh>
      <mesh ref={receiptRef} position={[1.18, 1.05, 0.14]} rotation={[0.12, 0, 0]}>
        <planeGeometry args={[0.32, 0.46]} />
        <meshStandardMaterial color="#f4f3f0" roughness={0.9} side={2} />
      </mesh>
    </group>
  );
}

function StudioRoom({ selected, onSelect, reducedMotion }) {
  // Place 8 featured projects along back & side walls for spacious gallery composition
  const placements = [
    { pos: [-2.85, 1.25, -3.15], rot: [0, 0.18, 0] },
    { pos: [-0.95, 1.25, -3.35], rot: [0, 0.05, 0] },
    { pos: [0.95, 1.25, -3.35], rot: [0, -0.05, 0] },
    { pos: [2.85, 1.25, -3.15], rot: [0, -0.18, 0] },
    { pos: [-4.25, 0.85, -1.35], rot: [0, Math.PI / 2 - 0.15, 0] },
    { pos: [-4.25, 0.85, 0.85], rot: [0, Math.PI / 2 - 0.1, 0] },
    { pos: [4.25, 0.85, -1.35], rot: [0, -Math.PI / 2 + 0.15, 0] },
    { pos: [4.25, 0.85, 0.85], rot: [0, -Math.PI / 2 + 0.1, 0] },
  ];

  return (
    <>
      <color attach="background" args={['#c8c574']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 7, 5]} intensity={1.1} />
      <pointLight position={[-4, 3, 2]} intensity={0.4} color="#fff7d6" />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.06, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#b4b064" roughness={0.9} />
      </mesh>

      {/* Back & Side Olive Studio Walls */}
      <mesh position={[0, 1.5, -3.5]}>
        <planeGeometry args={[12, 7.2]} />
        <meshStandardMaterial color="#ccc878" roughness={0.88} />
      </mesh>
      <mesh position={[-4.5, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial color="#c4c070" roughness={0.88} />
      </mesh>
      <mesh position={[4.5, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial color="#c4c070" roughness={0.88} />
      </mesh>

      <StudioDesk reducedMotion={reducedMotion} />

      <Suspense fallback={null}>
        {PROJECTS.slice(0, placements.length).map((project, i) => (
          <ProjectFrame
            key={project.id}
            project={project}
            position={placements[i].pos}
            rotation={placements[i].rot}
            isActive={selected?.id === project.id}
            onSelect={onSelect}
          />
        ))}
      </Suspense>

      <OrbitControls
        enablePan={false}
        minDistance={2.8}
        maxDistance={7.6}
        maxPolarAngle={Math.PI / 2.02}
        minPolarAngle={0.45}
        target={[0, 0.25, -0.6]}
        enableDamping={!reducedMotion}
      />
    </>
  );
}

export default function Portfolio3DSpace({ onExit, onOpenPreview, reducedMotion, sound }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onExit]);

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
          ← Back to POS
        </button>
        <div className="pos-3d-hud-pill">
          Drag to orbit · Scroll to zoom · Click any frame
        </div>
      </div>

      <CanvasErrorBoundary onExit={onExit}>
        <Canvas camera={{ position: [0, 1.15, 5.2], fov: 46 }} dpr={[1, 1.75]}>
          <StudioRoom
            selected={selected}
            onSelect={(proj) => {
              sound.select(true);
              setSelected(proj);
            }}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>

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
              onClick={() => setSelected(null)}
              aria-label="Close inspector"
            >
              ×
            </button>
          </div>
          <p className="pos-3d-insp-desc">{selected.description}</p>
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
                Live preview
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
              Visit site ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
