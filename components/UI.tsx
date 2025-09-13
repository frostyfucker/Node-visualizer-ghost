import React from 'react';
import type { MachineStyle } from '../types';

interface UIProps {
  onAddBounty: () => void;
  onAddCommit: () => void;
  machineStyle: MachineStyle;
  onStyleChange: (newStyle: Partial<MachineStyle>) => void;
}

const Button: React.FC<{ onClick: () => void; children: React.ReactNode; className: string }> = ({ onClick, children, className }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-semibold text-white border-2 rounded-lg shadow-[0_0_15px_rgba(255,255,255,0.3)] 
               transition-all duration-300 ease-in-out hover:shadow-[0_0_25px_rgba(255,255,255,0.7)] hover:scale-105 
               focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black ${className}`}
  >
    {children}
  </button>
);

const LabeledControl: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div className="flex items-center justify-between gap-4 w-full">
        <label className="text-gray-300 font-mono text-sm whitespace-nowrap">{label}</label>
        {children}
    </div>
);

const UI: React.FC<UIProps> = ({ onAddBounty, onAddCommit, machineStyle, onStyleChange }) => {
  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
      <div className="container mx-auto max-w-md text-center">
        <div className="bg-black/30 backdrop-blur-sm p-4 rounded-xl flex flex-col items-center gap-4 border border-gray-700/50">
          
          <div className="w-full">
            <p className="text-gray-300 font-mono text-sm mb-2 font-semibold">SIMULATE EVENTS</p>
            <div className="flex justify-center gap-4">
              <Button
                onClick={onAddBounty}
                className="border-cyan-400/50 hover:bg-cyan-400/20 hover:border-cyan-400 focus:ring-cyan-500"
              >
                <span className="text-cyan-300">New Bug Bounty</span>
              </Button>
              <Button
                onClick={onAddCommit}
                className="border-fuchsia-500/50 hover:bg-fuchsia-500/20 hover:border-fuchsia-500 focus:ring-fuchsia-600"
              >
                <span className="text-fuchsia-400">New GitHub Commit</span>
              </Button>
            </div>
          </div>

          <div className="w-full border-t border-gray-700/50 my-2"></div>

          <details className="w-full text-gray-300 font-mono text-sm">
            <summary className="cursor-pointer hover:text-white font-semibold text-center" aria-label="Toggle Core Customization">
                CORE CUSTOMIZATION
            </summary>
            <div className="mt-4 flex flex-col gap-3 p-4 bg-black/20 rounded-lg">
                <LabeledControl label="Base Color">
                    <input aria-label="Base Color Picker" type="color" value={machineStyle.color} onChange={e => onStyleChange({ color: e.target.value })} className="w-10 h-8 p-1 border border-gray-600 rounded bg-gray-800 cursor-pointer" />
                </LabeledControl>
                <LabeledControl label="Emissive Color">
                    <input aria-label="Emissive Color Picker" type="color" value={machineStyle.emissive} onChange={e => onStyleChange({ emissive: e.target.value })} className="w-10 h-8 p-1 border border-gray-600 rounded bg-gray-800 cursor-pointer" />
                </LabeledControl>
                <LabeledControl label="Opacity">
                    <input aria-label="Opacity Slider" type="range" min="0" max="1" step="0.01" value={machineStyle.opacity} onChange={e => onStyleChange({ opacity: parseFloat(e.target.value) })} className="w-32" />
                </LabeledControl>
            </div>
          </details>

        </div>
        <div className="mt-4 text-xs text-gray-500 font-mono">
            Crafted by a Senior Frontend Engineer for a dynamic visual experience.
        </div>
      </div>
    </div>
  );
};

export default UI;
