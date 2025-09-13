import React, { useState, useCallback, useEffect } from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import type { BountyParticle, CommitPulse, MachineStyle, AmbientParticle } from './types';

const STORAGE_KEY = 'cybernetic-core-style';

const defaultStyle: MachineStyle = {
  color: '#005a8d',
  emissive: '#00c3ff',
  opacity: 0.15,
};

function App() {
  const [bountyParticles, setBountyParticles] = useState<BountyParticle[]>([]);
  const [commitPulses, setCommitPulses] = useState<CommitPulse[]>([]);
  const [ambientParticles, setAmbientParticles] = useState<AmbientParticle[]>([]);
  const [eventCounter, setEventCounter] = useState(0);

  const [machineStyle, setMachineStyle] = useState<MachineStyle>(() => {
    try {
      const storedStyle = localStorage.getItem(STORAGE_KEY);
      if (storedStyle) {
        return JSON.parse(storedStyle);
      }
    } catch (error) {
      console.error("Error reading from localStorage", error);
    }
    return defaultStyle;
  });
  
  useEffect(() => {
    const particles: AmbientParticle[] = [];
    const count = 100;
    const radius = 15;
    for (let i = 0; i < count; i++) {
      particles.push({
        id: i,
        position: [
          (Math.random() - 0.5) * radius,
          (Math.random() - 0.5) * radius,
          (Math.random() - 0.5) * radius,
        ],
        velocity: [
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.2,
        ],
        size: Math.random() * 0.05 + 0.02,
      });
    }
    setAmbientParticles(particles);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(machineStyle));
    } catch (error) {
      console.error("Error writing to localStorage", error);
    }
  }, [machineStyle]);

  const addBountyParticle = useCallback(() => {
    setEventCounter(prev => prev + 1);
    const newParticle: BountyParticle = {
      id: eventCounter,
      position: [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8],
    };
    setBountyParticles(prev => [...prev, newParticle]);
  }, [eventCounter]);

  const addCommitPulse = useCallback(() => {
    setEventCounter(prev => prev + 1);
    const newPulse: CommitPulse = {
      id: eventCounter,
    };
    setCommitPulses(prev => [...prev, newPulse]);
  }, [eventCounter]);

  const removeBountyParticle = useCallback((id: number) => {
    setBountyParticles(prev => prev.filter(p => p.id !== id));
  }, []);

  const removeCommitPulse = useCallback((id: number) => {
    setCommitPulses(prev => prev.filter(p => p.id !== id));
  }, []);

  const handleStyleChange = useCallback((newStyle: Partial<MachineStyle>) => {
    setMachineStyle(prev => ({ ...prev, ...newStyle }));
  }, []);

  return (
    <main className="relative h-screen w-screen bg-black overflow-hidden">
      <Scene 
        bountyParticles={bountyParticles} 
        commitPulses={commitPulses}
        ambientParticles={ambientParticles}
        removeBountyParticle={removeBountyParticle}
        removeCommitPulse={removeCommitPulse}
        machineStyle={machineStyle}
      />
      <UI 
        onAddBounty={addBountyParticle} 
        onAddCommit={addCommitPulse}
        machineStyle={machineStyle}
        onStyleChange={handleStyleChange}
      />
    </main>
  );
}

export default App;