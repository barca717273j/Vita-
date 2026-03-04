import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Environment, ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface Vita3DProps {
  mood: string;
  skins?: {
    shirt?: string;
    jacket?: string;
    glasses?: string;
  };
}

const VitaModel = ({ mood, skins }: Vita3DProps) => {
  const group = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  // Idle animations state
  const [blink, setBlink] = useState(false);
  const lookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  // Mood colors and expressions
  const moodConfig: Record<string, { color: string; eyeScale: [number, number, number]; eyeY: number }> = {
    motivated: { color: "#4ade80", eyeScale: [1, 1.2, 1], eyeY: 0.1 },
    focused: { color: "#60a5fa", eyeScale: [1.2, 0.4, 1], eyeY: 0.1 },
    calm: { color: "#a78bfa", eyeScale: [1, 0.8, 1], eyeY: 0.1 },
    neutral: { color: "#94a3b8", eyeScale: [1, 1, 1], eyeY: 0.1 },
    tired: { color: "#facc15", eyeScale: [1, 0.3, 1], eyeY: 0.05 },
    frustrated: { color: "#f87171", eyeScale: [1, 0.8, 1], eyeY: 0.15 },
    disappointed: { color: "#475569", eyeScale: [0.8, 0.8, 1], eyeY: 0.05 }
  };

  const config = moodConfig[mood] || moodConfig.neutral;

  // Blinking logic
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const triggerBlink = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
      timeout = setTimeout(triggerBlink, 3000 + Math.random() * 5000);
    };
    timeout = setTimeout(triggerBlink, 3000);
    return () => clearTimeout(timeout);
  }, []);

  // Idle movement logic
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (bodyRef.current) {
      // 1. Subtle breathing
      bodyRef.current.scale.y = 1 + Math.sin(t * 1.5) * 0.015;
      
      // 2. Subtle floating
      bodyRef.current.position.y = Math.sin(t * 1.5) * 0.03;

      // 3. Subtle tilting/swaying
      bodyRef.current.rotation.z = Math.sin(t * 0.5) * 0.02;
      bodyRef.current.rotation.x = Math.cos(t * 0.3) * 0.02;

      // 4. Look around logic
      if (t % 4 < 0.02) { // Change target every ~4 seconds
        targetLookAt.current.set(
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.1,
          0
        );
      }
      lookAt.current.lerp(targetLookAt.current, 0.05);
      bodyRef.current.rotation.y = lookAt.current.x;
    }
  });

  return (
    <group ref={group}>
      <group ref={bodyRef}>
        {/* Body - Rounded Box Style */}
        <RoundedBox args={[1.2, 1.2, 1.2]} radius={0.2} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial 
            color={config.color} 
            roughness={0.2} 
            metalness={0.1} 
            emissive={config.color}
            emissiveIntensity={0.05}
          />
        </RoundedBox>
        
        {/* Eyes */}
        <group position={[0, config.eyeY, 0.61]}>
          {/* Left Eye */}
          <mesh position={[-0.3, 0, 0]} scale={[config.eyeScale[0], blink ? 0.01 : config.eyeScale[1], config.eyeScale[2]]}>
            <planeGeometry args={[0.2, 0.2]} />
            <meshBasicMaterial color="#0f172a" transparent opacity={0.9} />
          </mesh>
          {/* Right Eye */}
          <mesh position={[0.3, 0, 0]} scale={[config.eyeScale[0], blink ? 0.01 : config.eyeScale[1], config.eyeScale[2]]}>
            <planeGeometry args={[0.2, 0.2]} />
            <meshBasicMaterial color="#0f172a" transparent opacity={0.9} />
          </mesh>
        </group>

        {/* Skins - Simple Visual Representations */}
        {skins?.shirt && (
          <mesh position={[0, -0.3, 0]} scale={[1.02, 0.4, 1.02]}>
            <RoundedBox args={[1.2, 1, 1.2]} radius={0.1} smoothness={4}>
              <meshStandardMaterial 
                color={skins.shirt === 'shirt_blue' ? '#1e3a8a' : '#991b1b'} 
                transparent 
                opacity={0.6} 
              />
            </RoundedBox>
          </mesh>
        )}

        {skins?.jacket && (
          <mesh position={[0, -0.2, 0]} scale={[1.1, 0.8, 1.1]}>
            <RoundedBox args={[1.2, 1, 1.2]} radius={0.15} smoothness={4}>
              <meshStandardMaterial 
                color={skins.jacket === 'jacket_neon' ? '#22d3ee' : '#111827'} 
                transparent 
                opacity={0.4} 
                wireframe={skins.jacket === 'jacket_neon'}
              />
            </RoundedBox>
          </mesh>
        )}

        {skins?.glasses && (
          <mesh position={[0, 0.1, 0.62]} scale={[0.8, 0.15, 0.05]}>
            <RoundedBox args={[1, 1, 1]} radius={0.05} smoothness={4}>
              <meshStandardMaterial color="#111827" metalness={0.8} roughness={0.2} />
            </RoundedBox>
          </mesh>
        )}
      </group>
    </group>
  );
};

export const Vita3D = ({ mood, skins }: Vita3DProps) => {
  return (
    <div className="w-full h-full">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 4]} fov={40} />
        <ambientLight intensity={0.7} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <VitaModel mood={mood} skins={skins} />
        </Float>

        <ContactShadows 
          position={[0, -1, 0]} 
          opacity={0.4} 
          scale={10} 
          blur={2.5} 
          far={4} 
        />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
};
