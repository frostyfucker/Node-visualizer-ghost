import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';
import type { BountyParticle, CommitPulse, DataPacketProps, MachineStyle, AmbientParticle } from '../types';

extend({ UnrealBloomPass });

const AmbientParticleEffect: React.FC<{ particle: AmbientParticle }> = ({ particle }) => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const position = useMemo(() => new THREE.Vector3(...particle.position), [particle.position]);
    const velocity = useMemo(() => new THREE.Vector3(...particle.velocity), [particle.velocity]);
    const boundary = 15;

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        position.addScaledVector(velocity, delta);

        if (position.length() > boundary) {
            // Reset position to somewhere within the core area to drift out again
            position.set(
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 5
            );
        }

        meshRef.current.position.copy(position);
    });

    return (
        <mesh ref={meshRef}>
            <sphereGeometry args={[particle.size, 8, 8]} />
            <meshStandardMaterial
                color="#6a0dad"
                emissive="#6a0dad"
                emissiveIntensity={0.3}
                transparent
                opacity={0.7}
            />
        </mesh>
    );
};


// Helper component for Bounty Particle effect
const BountyParticleEffect: React.FC<{ particle: BountyParticle; onComplete: (id: number) => void }> = ({ particle, onComplete }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  let life = 0;
  const duration = 1.5; // seconds

  useFrame((_, delta) => {
    life += delta;
    if (life > duration) {
      onComplete(particle.id);
      return;
    }
    const progress = life / duration;
    const scale = Math.sin(progress * Math.PI) * 1.5; // Grow and shrink
    meshRef.current.scale.set(scale, scale, scale);
    (meshRef.current.material as THREE.MeshStandardMaterial).opacity = 1 - progress;
  });

  return (
    <mesh ref={meshRef} position={particle.position}>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshStandardMaterial 
        color="#00ffdd" 
        emissive="#00ffdd" 
        emissiveIntensity={2} 
        transparent 
        opacity={1} 
      />
    </mesh>
  );
};

// Helper component for Commit Pulse effect
const CommitPulseEffect: React.FC<{ pulse: CommitPulse; onComplete: (id: number) => void }> = ({ pulse, onComplete }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  let life = 0;
  const duration = 2.0;

  useFrame((_, delta) => {
    life += delta;
    if (life > duration) {
      onComplete(pulse.id);
      return;
    }
    const progress = life / duration;
    const scale = 1.5 + progress * 5; // Start from sphere radius and expand
    meshRef.current.scale.set(scale, scale, scale);
    (meshRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.5;
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial 
        color="#ff00c3" 
        transparent 
        opacity={0.5} 
        side={THREE.BackSide} 
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

// Helper component for continuous Data Packet streams
const DataPacket: React.FC<DataPacketProps> = ({ curvePoints, color, speed }) => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const curve = useMemo(() => new THREE.CatmullRomCurve3(curvePoints.map(p => new THREE.Vector3(...p))), [curvePoints]);

    useFrame(({ clock }) => {
        const time = clock.getElapsedTime() * speed;
        const loopTime = time % 1;
        const position = curve.getPointAt(loopTime);
        meshRef.current.position.copy(position);
    });

    return (
        <mesh ref={meshRef}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
        </mesh>
    );
};

// Central glowing sphere
const MachineSphere: React.FC<{ machineStyle: MachineStyle }> = ({ machineStyle }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const lineRef = useRef<THREE.LineSegments>(null!);

  useFrame(({ clock }) => {
    meshRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    lineRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    const scale = 1 + Math.sin(clock.getElapsedTime()) * 0.02;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshStandardMaterial 
            key={`${machineStyle.color}-${machineStyle.emissive}-${machineStyle.opacity}`}
            color={machineStyle.color} 
            emissive={machineStyle.emissive} 
            emissiveIntensity={0.5}
            transparent 
            opacity={machineStyle.opacity} 
        />
      </mesh>
      <lineSegments ref={lineRef}>
        <edgesGeometry args={[new THREE.SphereGeometry(1.5, 32, 32)]} />
        <lineBasicMaterial color={machineStyle.emissive} transparent opacity={Math.min(machineStyle.opacity + 0.1, 1.0)} />
      </lineSegments>
    </group>
  );
};

interface SceneProps {
  bountyParticles: BountyParticle[];
  commitPulses: CommitPulse[];
  ambientParticles: AmbientParticle[];
  removeBountyParticle: (id: number) => void;
  removeCommitPulse: (id: number) => void;
  machineStyle: MachineStyle;
}

const Scene: React.FC<SceneProps> = ({ 
    bountyParticles, 
    commitPulses, 
    ambientParticles,
    removeBountyParticle, 
    removeCommitPulse, 
    machineStyle 
}) => {
  const dataPackets = useMemo<DataPacketProps[]>(() => {
    const packets = [];
    const colors = ['#ff0055', '#00ff55', '#5500ff'];
    for (let i = 0; i < 50; i++) {
        const startPoint: [number, number, number] = [0, 0, 0];
        const endPoint: [number, number, number] = [(Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20];
        const midPoint1: [number, number, number] = [
            (endPoint[0] * 0.33) + (Math.random() - 0.5) * 5, 
            (endPoint[1] * 0.33) + (Math.random() - 0.5) * 5, 
            (endPoint[2] * 0.33) + (Math.random() - 0.5) * 5, 
        ];
        const midPoint2: [number, number, number] = [
            (endPoint[0] * 0.66) + (Math.random() - 0.5) * 5, 
            (endPoint[1] * 0.66) + (Math.random() - 0.5) * 5, 
            (endPoint[2] * 0.66) + (Math.random() - 0.5) * 5, 
        ];
        packets.push({
            curvePoints: [startPoint, midPoint1, midPoint2, endPoint],
            color: colors[i % colors.length],
            speed: 0.1 + Math.random() * 0.2,
        });
    }
    return packets;
  }, []);

  return (
    <Canvas camera={{ position: [0, 0, 10], fov: 60 }}>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 0]} color={machineStyle.emissive} intensity={5.0} distance={10} />
      
      {ambientParticles.map(p => <AmbientParticleEffect key={p.id} particle={p} />)}
      
      <MachineSphere machineStyle={machineStyle} />

      {dataPackets.map((props, i) => <DataPacket key={i} {...props} />)}
      
      {bountyParticles.map(p => <BountyParticleEffect key={p.id} particle={p} onComplete={removeBountyParticle} />)}
      {commitPulses.map(p => <CommitPulseEffect key={p.id} pulse={p} onComplete={removeCommitPulse} />)}

      <Effects>
        <unrealBloomPass args={[undefined, 1.2, 1, 0]} />
      </Effects>
    </Canvas>
  );
};

export default Scene;