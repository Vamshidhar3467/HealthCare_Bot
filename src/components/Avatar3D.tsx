"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";
import * as THREE from "three";

// Correct mapping based on your actual viseme targets
const VISEME_PHONEME_MAPPING = {
  // Vowels
  "AA": { target: "viseme_aa", intensity: 0.3 },
  "AE": { target: "viseme_aa", intensity: 0.25 },
  "AH": { target: "viseme_aa", intensity: 0.2 },
  "AO": { target: "viseme_O", intensity: 0.35 },
  "E": { target: "viseme_E", intensity: 0.3 },
  "I": { target: "viseme_I", intensity: 0.25 },
  "O": { target: "viseme_O", intensity: 0.35 },
  "U": { target: "viseme_U", intensity: 0.3 },
  
  // Consonants - mapped to your available visemes
  "B": { target: "viseme_PP", intensity: 0.4 },
  "P": { target: "viseme_PP", intensity: 0.4 },
  "M": { target: "viseme_PP", intensity: 0.35 },
  "F": { target: "viseme_FF", intensity: 0.3 },
  "V": { target: "viseme_FF", intensity: 0.3 },
  "S": { target: "viseme_SS", intensity: 0.25 },
  "Z": { target: "viseme_SS", intensity: 0.25 },
  "T": { target: "viseme_DD", intensity: 0.2 },
  "D": { target: "viseme_DD", intensity: 0.2 },
  "N": { target: "viseme_nn", intensity: 0.25 },
  "L": { target: "viseme_DD", intensity: 0.2 },
  "R": { target: "viseme_RR", intensity: 0.25 },
  "TH": { target: "viseme_TH", intensity: 0.2 },
  "CH": { target: "viseme_CH", intensity: 0.3 },
  "SH": { target: "viseme_CH", intensity: 0.3 },
  "K": { target: "viseme_kk", intensity: 0.2 },
  "G": { target: "viseme_kk", intensity: 0.2 },
  "W": { target: "viseme_U", intensity: 0.3 },
  
  // Special cases
  "CLOSED": { target: "viseme_sil", intensity: 0.0 },
  "SILENCE": { target: "viseme_sil", intensity: 0.0 }
};

// Smooth interpolation controller
class SmoothMorphController {
  private currentValues: Map<string, number> = new Map();
  private targetValues: Map<string, number> = new Map();
  
  setTarget(targetName: string, value: number) {
    this.targetValues.set(targetName, Math.max(0, Math.min(1, value)));
    if (!this.currentValues.has(targetName)) {
      this.currentValues.set(targetName, 0);
    }
  }
  
  update(deltaTime: number): Map<string, number> {
    const lerpSpeed = 6.0; // Smooth but responsive
    
    for (const [targetName, targetValue] of this.targetValues) {
      const currentValue = this.currentValues.get(targetName) || 0;
      const newValue = THREE.MathUtils.lerp(currentValue, targetValue, lerpSpeed * deltaTime);
      this.currentValues.set(targetName, newValue);
    }
    
    return new Map(this.currentValues);
  }
  
  reset() {
    // Set all targets to 0, but let them interpolate smoothly
    this.targetValues.clear();
    for (const [targetName] of this.currentValues) {
      this.targetValues.set(targetName, 0);
    }
  }
}

function AvatarModel() {
  const { scene } = useGLTF("/avatar.glb");
  const morphControllerRef = useRef(new SmoothMorphController());
  const [morphTargets, setMorphTargets] = useState<
    { mesh: THREE.Mesh; dict: any; influences: number[] }[]
  >([]);
  
  const [debugInfo, setDebugInfo] = useState<{
    lastPhoneme: string;
    appliedIntensity: number;
    targetName: string;
    isActive: boolean;
  }>({ 
    lastPhoneme: '', 
    appliedIntensity: 0,
    targetName: '',
    isActive: false
  });

  // Cache morph targets
  useEffect(() => {
    const targets: { mesh: THREE.Mesh; dict: any; influences: number[] }[] = [];
    
    scene.traverse((child: any) => {
      if (child.isMesh && child.morphTargetDictionary && child.morphTargetInfluences) {
        targets.push({
          mesh: child,
          dict: child.morphTargetDictionary,
          influences: child.morphTargetInfluences,
        });
        
        console.log("✅ Viseme targets found:", Object.keys(child.morphTargetDictionary));
        
        // Verify our mapping
        console.log("🔍 Verifying phoneme mappings:");
        Object.entries(VISEME_PHONEME_MAPPING).forEach(([phoneme, config]) => {
          if (child.morphTargetDictionary.hasOwnProperty(config.target)) {
            console.log(`✅ ${phoneme} -> ${config.target} (${config.intensity})`);
          } else {
            console.log(`❌ ${phoneme} -> ${config.target} NOT FOUND`);
          }
        });
      }
    });
    
    setMorphTargets(targets);
  }, [scene]);

  // Single phoneme handler
  useEffect(() => {
    const handlePhonemeEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ 
        phoneme: string; 
        strength?: number; 
      }>;
      
      const { phoneme, strength = 1 } = customEvent.detail;
      
      // Reset all targets first
      morphControllerRef.current.reset();
      
      // Apply new phoneme if mapping exists
      const mapping = VISEME_PHONEME_MAPPING[phoneme as keyof typeof VISEME_PHONEME_MAPPING];
      if (mapping) {
        // Use the predefined intensity, ignore the strength parameter for now
        const finalIntensity = mapping.intensity;
        morphControllerRef.current.setTarget(mapping.target, finalIntensity);
        
        setDebugInfo({
          lastPhoneme: phoneme,
          appliedIntensity: finalIntensity,
          targetName: mapping.target,
          isActive: finalIntensity > 0
        });
        
        console.log(`🎬 ${phoneme} -> ${mapping.target} (${finalIntensity})`);
      } else {
        setDebugInfo({
          lastPhoneme: phoneme,
          appliedIntensity: 0,
          targetName: 'none',
          isActive: false
        });
        console.log(`❌ No mapping for phoneme: ${phoneme}`);
      }
    };

    const handleSpeakStart = () => {
      console.log("🎤 Speech started");
    };

    const handleSpeakEnd = () => {
      console.log("🎤 Speech ended");
      morphControllerRef.current.reset();
      setDebugInfo(prev => ({ ...prev, isActive: false, appliedIntensity: 0 }));
    };

    window.addEventListener("avatarPhoneme", handlePhonemeEvent);
    window.addEventListener("avatarSpeakStart", handleSpeakStart);
    window.addEventListener("avatarSpeakEnd", handleSpeakEnd);

    return () => {
      window.removeEventListener("avatarPhoneme", handlePhonemeEvent);
      window.removeEventListener("avatarSpeakStart", handleSpeakStart);
      window.removeEventListener("avatarSpeakEnd", handleSpeakEnd);
    };
  }, [morphTargets]);

  // Animation loop
  useFrame((state, delta) => {
    const currentValues = morphControllerRef.current.update(delta);
    
    // Apply to morph targets
    morphTargets.forEach(({ dict, influences }) => {
      // Reset all influences
      for (let i = 0; i < influences.length; i++) {
        influences[i] = 0;
      }
      
      // Apply current values
      currentValues.forEach((value, targetName) => {
        const index = dict[targetName];
        if (index !== undefined && index < influences.length) {
          influences[index] = value;
        }
      });
    });
  });

  return (
    <>
      <primitive object={scene} scale={2} position={[0, -1.5, 0]} />
      
      {/* Status Display */}
      <Html position={[1.5, 2, 0]}>
        <div style={{
          background: debugInfo.isActive ? 'rgba(0,255,0,0.1)' : 'rgba(0,0,0,0.8)',
          border: debugInfo.isActive ? '2px solid #00ff00' : '1px solid #333',
          color: 'white',
          padding: '12px',
          borderRadius: '8px',
          fontSize: '14px',
          fontFamily: 'monospace',
          minWidth: '200px'
        }}>
          <div style={{color: '#00ff88', fontWeight: 'bold', marginBottom: '8px'}}>
            LIP SYNC STATUS
          </div>
          
          <div style={{marginBottom: '4px'}}>
            Phoneme: <span style={{color: '#ffff00'}}>{debugInfo.lastPhoneme || 'none'}</span>
          </div>
          
          <div style={{marginBottom: '4px'}}>
            Target: <span style={{color: '#ff8800'}}>{debugInfo.targetName || 'none'}</span>
          </div>
          
          <div style={{marginBottom: '4px'}}>
            Intensity: <span style={{color: '#88ff00'}}>{debugInfo.appliedIntensity.toFixed(2)}</span>
          </div>
          
          <div style={{
            marginTop: '8px',
            padding: '4px 8px',
            borderRadius: '4px',
            background: debugInfo.isActive ? '#00aa00' : '#666',
            textAlign: 'center',
            fontSize: '12px'
          }}>
            {debugInfo.isActive ? 'ACTIVE' : 'IDLE'}
          </div>
        </div>
      </Html>
    </>
  );
}

export default function Avatar3D() {
  const testSequence = () => {
    const phonemes = ['AA', 'E', 'I', 'O', 'U', 'B', 'F', 'S'];
    let index = 0;
    
    console.log("🧪 Testing optimized phoneme sequence");
    
    const interval = setInterval(() => {
      if (index >= phonemes.length) {
        clearInterval(interval);
        window.dispatchEvent(new CustomEvent("avatarPhoneme", {
          detail: { phoneme: "CLOSED", strength: 0 }
        }));
        return;
      }
      
      const phoneme = phonemes[index];
      window.dispatchEvent(new CustomEvent("avatarPhoneme", {
        detail: { phoneme, strength: 0.5 }
      }));
      
      index++;
    }, 1000);
  };

  return (
    <div style={{ width: "100%", height: "100%", background: "#111", borderRadius: "12px", position: "relative" }}>
      <Canvas camera={{ position: [0, 1.5, 2.5], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 2, 2]} />
        <Suspense fallback={null}>
          <AvatarModel />
        </Suspense>
        <OrbitControls enableZoom={false} target={[0, 1.5, 0]} />
      </Canvas>
      
      <div style={{ 
        position: "absolute", 
        top: "16px", 
        right: "16px", 
        zIndex: 10 
      }}>
        <button 
          onClick={testSequence}
          style={{
            backgroundColor: "#00aa00",
            color: "white",
            padding: "12px 16px",
            borderRadius: "8px",
            border: "none",
            fontSize: "14px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          Test Optimized Lip-Sync
        </button>
      </div>
    </div>
  );
}