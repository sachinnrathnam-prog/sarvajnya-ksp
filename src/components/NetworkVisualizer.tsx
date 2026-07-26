import React, { useEffect, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import { Phone, Lock, Eye, Award, Activity, User, MapPin, Share2, Hexagon } from 'lucide-react';
import type { Language, UserProfile, SuspectNode } from '../types';
import { SUSPECT_NODES, NETWORK_LINKS } from '../data/kspDatabase';

interface NetworkVisualizerProps {
  language: Language;
  currentUser: UserProfile;
  selectedSuspectId?: string;
  theme?: 'dark' | 'light';
}

export const NetworkVisualizer: React.FC<NetworkVisualizerProps> = ({
  language,
  currentUser,
  selectedSuspectId,
  theme = 'dark',
}) => {
  const isKn = language === 'kn';
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);

  const [selectedSuspect, setSelectedSuspect] = useState<SuspectNode | null>(
    SUSPECT_NODES.find((s) => s.id === selectedSuspectId) || null
  );
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PHYSICAL' | 'INCIDENT'>('OVERVIEW');
  const [activeLayer, setActiveLayer] = useState<string>('All Layers');

  const edgesDataRef = useRef<DataSet<any> | null>(null);

  const getEdgeColor = (id: number) => {
    if (id % 3 === 0) return '#ef4444'; // Co-offending (Red)
    if (id % 3 === 1) return '#10b981'; // Financial (Green)
    return '#06b6d4'; // Digital (Cyan)
  };

  useEffect(() => {
    if (selectedSuspectId) {
      const match = SUSPECT_NODES.find((s) => s.id === selectedSuspectId);
      if (match) {
        setSelectedSuspect(match);
        if (networkRef.current) {
          networkRef.current.selectNodes([selectedSuspectId]);
          networkRef.current.focus(selectedSuspectId, {
            scale: 1.2,
            animation: { duration: 1000, easingFunction: 'easeInOutQuad' }
          });
        }
      }
    }
  }, [selectedSuspectId]);

  useEffect(() => {
    if (!containerRef.current) return;

    const getGangColors = (gang: string) => {
      if (gang === 'Garuda City Syndicate') return '#ef4444'; // Red
      if (gang === 'Cyber-Phish Network') return '#3b82f6'; // Blue
      return '#84cc16'; // Green
    };

    const rawNodes: any[] = [
      {
        id: 'HUB-GANG-01',
        label: 'Bettanagere Seena\n(Ring Leader)',
        shape: 'circularImage',
        image: 'https://randomuser.me/api/portraits/men/75.jpg',
        size: 35,
        borderWidth: 4,
        color: { border: '#ef4444', background: '#1e1e2e', highlight: { border: '#fff' } },
        font: { color: theme === 'light' ? '#1e293b' : '#f8fafc', strokeWidth: 0, face: 'Inter, sans-serif', size: 12, bold: true },
      },
      {
        id: 'HUB-GANG-02',
        label: 'Syed "Hacker" Abbas\n(Ring Leader)',
        shape: 'circularImage',
        image: 'https://randomuser.me/api/portraits/men/50.jpg',
        size: 35,
        borderWidth: 4,
        color: { border: '#3b82f6', background: '#1e1e2e', highlight: { border: '#fff' } },
        font: { color: theme === 'light' ? '#1e293b' : '#f8fafc', strokeWidth: 0, face: 'Inter, sans-serif', size: 12, bold: true },
      },
      ...SUSPECT_NODES.map((s) => {
        const color = getGangColors(s.gang);
        // Use a mix of men and women based on ID to make it look realistic
        const idNum = parseInt(s.id.replace('SUS-', ''), 10);
        const gender = idNum % 5 === 0 ? 'women' : 'men';
        return {
          id: s.id,
          label: `${s.name.split(' @')[0]}\n[${s.firs?.length || 0} FIRs]`,
          shape: 'circularImage',
          image: `https://randomuser.me/api/portraits/${gender}/${idNum % 90}.jpg`,
          size: 25,
          borderWidth: 3,
          color: { border: color, background: '#1e1e2e', highlight: { border: '#fff' } },
          font: { color: theme === 'light' ? '#64748b' : '#94a3b8', strokeWidth: 0, face: 'Inter, sans-serif', size: 11 },
        };
      }),
      {
        id: 'EVENT-01',
        shape: 'dot',
        size: 8,
        color: { background: '#f97316', border: '#ea580c' },
        label: ''
      },
      {
        id: 'EVENT-02',
        shape: 'dot',
        size: 8,
        color: { background: '#f97316', border: '#ea580c' },
        label: ''
      }
    ];

    const generateEdges = (currentLayer: string) => {
      const newEdges: any[] = [];
      
      for (let i = 0; i < 15; i++) {
        newEdges.push({
          id: `E-HUB1-EV1-${i}`,
          from: 'HUB-GANG-01',
          to: 'EVENT-01',
          color: { color: i % 2 === 0 ? '#ef4444' : '#cbd5e1' },
          width: 1.5,
          hidden: currentLayer !== 'All Layers' && currentLayer !== 'Co-offending'
        });
        newEdges.push({
          id: `E-HUB2-EV2-${i}`,
          from: 'HUB-GANG-02',
          to: 'EVENT-02',
          color: { color: i % 2 === 0 ? '#3b82f6' : '#cbd5e1' },
          width: 1.5,
          hidden: currentLayer !== 'All Layers' && currentLayer !== 'Digital'
        });
      }

      NETWORK_LINKS.forEach((link, idx) => {
        let hidden = false;
        if (currentLayer === 'Co-offending' && idx % 3 !== 0) hidden = true;
        if (currentLayer === 'Financial' && idx % 3 !== 1) hidden = true;
        if (currentLayer === 'Digital' && idx % 3 !== 2) hidden = true;

        const edgeColor = getEdgeColor(idx);

        if (link.source === 'HUB-GANG-01') {
          newEdges.push({ id: `EDGE-${idx}`, from: 'EVENT-01', to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        } else if (link.source === 'HUB-GANG-02') {
          newEdges.push({ id: `EDGE-${idx}`, from: 'EVENT-02', to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        } else {
          newEdges.push({ id: `EDGE-${idx}`, from: link.source, to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        }
      });
      return newEdges;
    };

    const rawEdges: any[] = generateEdges('All Layers');

    const nodesData = new DataSet(rawNodes);
    const edgesData = new DataSet(rawEdges);
    edgesDataRef.current = edgesData;

    const options: any = {
      layout: {
        hierarchical: false
      },
      nodes: { 
        chosen: { label: false }
      },
      edges: {
        smooth: { enabled: true, type: 'dynamic' },
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
        chosen: { label: false },
        color: { color: '#cbd5e1', highlight: '#94a3b8', hover: '#94a3b8' }
      },
      physics: {
        enabled: true,
        forceAtlas2Based: {
          gravitationalConstant: -50,
          centralGravity: 0.005,
          springLength: 150,
          springConstant: 0.08,
        },
        solver: 'forceAtlas2Based',
        stabilization: { iterations: 150 }
      },
      interaction: { hover: true, tooltipDelay: 100, zoomView: true, dragView: true, dragNodes: true },
    };

    const network = new Network(containerRef.current, { nodes: nodesData, edges: edgesData } as any, options);
    networkRef.current = network;

    network.on('selectNode', (params) => {
      const nodeId = params.nodes[0];
      if (nodeId === 'HUB-GANG-01') {
        setSelectedSuspect({
          id: 'HUB-GANG-01', name: 'Bettanagere Seena', alias: 'Ring Leader', age: 48, gender: 'Male', gang: 'Garuda City Syndicate',
          modusOperandiEng: 'Extortion and Arms Smuggling Syndicate', modusOperandiKn: 'ಬೆದರಿಕೆ ಮತ್ತು ಶಸ್ತ್ರಾಸ್ತ್ರ ಕಳ್ಳಸಾಗಣೆ',
          phone: '+91 99000 00001', aadhaar: 'XXXX-XXXX-0001', firs: ['FIR-2026-BLR-0001', 'FIR-2026-BLR-0002'],
          riskScore: 99, status: 'WANTED', lastSeenLocation: 'Underground',
          incidentContext: { exactLocation: 'Unknown', date: 'Unknown', time: 'Unknown', directionOfEscape: 'Unknown', methodOfEscape: 'Unknown' },
          physicalProfile: { raceEthnicity: 'South Indian', height: '5 ft 10 in', weight: '85 kg', build: 'Stocky' },
          headAndFace: { hair: 'Bald', forehead: 'Wide', eyes: 'Brown', eyebrows: 'Thick', nose: 'Broad', cheeks: 'Full', mouthAndLips: 'Average', chinAndJaw: 'Double chin', ears: 'Average', facialHair: 'Thick mustache', complexion: 'Dark' },
          distinguishingMarks: { scars: 'Bullet wound scar on right shoulder', birthmarks: 'None', tattoos: 'None', deformities: 'None', otherCharacteristics: 'Gold chains' },
          clothingAndAccessories: { headwear: 'None', upperClothing: 'White shirt', lowerClothing: 'White trousers', footwear: 'Sandals', outerwear: 'None', accessories: 'Gold chains, rings', jewelry: 'Gold', oddities: 'Always wears white' },
          behaviorAndMannerisms: { gait: 'Confident', dominantHand: 'Right', voice: 'Booming', speech: 'Commanding', demeanor: 'Aggressive' },
          weaponsAndTools: { weaponType: 'Imported Pistol', carryMethod: 'Concealed', handUsed: 'Right', threatsSpoken: 'Frequent' },
          vehicleDetails: { vehicleType: 'SUV', makeModelYear: 'Toyota Fortuner', color: 'White', licensePlate: 'KA-01-XX-0001', bodyCondition: 'Pristine', parkedLocation: 'Unknown', escapeDirection: 'Unknown' }
        });
      } else if (nodeId === 'HUB-GANG-02') {
        setSelectedSuspect({
          id: 'HUB-GANG-02', name: 'Syed "Hacker" Abbas', alias: 'Ring Leader', age: 35, gender: 'Male', gang: 'Cyber-Phish Network',
          modusOperandiEng: 'International Cyber Fraud and Phishing', modusOperandiKn: 'ಅಂತರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ವಂಚನೆ ಮತ್ತು ಫಿಶಿಂಗ್',
          phone: '+91 99000 00002', aadhaar: 'XXXX-XXXX-0002', firs: ['FIR-2026-BLR-0010', 'FIR-2026-BLR-0011'],
          riskScore: 97, status: 'WANTED', lastSeenLocation: 'Dubai (Suspected)',
          incidentContext: { exactLocation: 'Unknown', date: 'Unknown', time: 'Unknown', directionOfEscape: 'Unknown', methodOfEscape: 'Unknown' },
          physicalProfile: { raceEthnicity: 'Indian', height: '5 ft 8 in', weight: '70 kg', build: 'Average' },
          headAndFace: { hair: 'Short, slicked back', forehead: 'Average', eyes: 'Dark', eyebrows: 'Average', nose: 'Sharp', cheeks: 'Hollow', mouthAndLips: 'Thin', chinAndJaw: 'Square', ears: 'Average', facialHair: 'Goatee', complexion: 'Fair' },
          distinguishingMarks: { scars: 'None', birthmarks: 'None', tattoos: 'None', deformities: 'None', otherCharacteristics: 'Wears expensive watches' },
          clothingAndAccessories: { headwear: 'None', upperClothing: 'Designer suits', lowerClothing: 'Matching trousers', footwear: 'Leather shoes', outerwear: 'None', accessories: 'Rolex watch', jewelry: 'None', oddities: 'None' },
          behaviorAndMannerisms: { gait: 'Brisk', dominantHand: 'Right', voice: 'Smooth', speech: 'Fluent English, Arabic, Hindi', demeanor: 'Calm, collected' },
          weaponsAndTools: { weaponType: 'High-end laptops, servers', carryMethod: 'Briefcase', handUsed: 'Both', threatsSpoken: 'None' },
          vehicleDetails: { vehicleType: 'Luxury Sedan', makeModelYear: 'Mercedes S-Class', color: 'Black', licensePlate: 'Unknown', bodyCondition: 'Pristine', parkedLocation: 'Unknown', escapeDirection: 'Unknown' }
        });
      } else {
        const suspect = SUSPECT_NODES.find((s) => s.id === nodeId);
        if (suspect) setSelectedSuspect(suspect);
      }
    });

    network.on('deselectNode', () => {
      setSelectedSuspect(null);
    });

    network.on('dragStart', (params) => {
      if (params.nodes && params.nodes.length > 0) {
        nodesData.update({ id: params.nodes[0], fixed: false });
      }
    });

    network.on('dragEnd', (params) => {
      if (params.nodes && params.nodes.length > 0) {
        nodesData.update({ id: params.nodes[0], fixed: true });
      }
    });

    let focusTimeout: ReturnType<typeof setTimeout>;

    // Turn off physics after the initial layout so nodes stay where the user puts them
    network.once('stabilized', () => {
      network.setOptions({ physics: { enabled: false } });
    });

    if (selectedSuspectId) {
      // 'stabilized' is the safest event in vis-network
      network.once('stabilized', () => {
        focusTimeout = setTimeout(() => {
          if (networkRef.current) {
            try {
              networkRef.current.selectNodes([selectedSuspectId]);
              networkRef.current.focus(selectedSuspectId, {
                scale: 1.2,
                animation: { duration: 1000, easingFunction: 'easeInOutQuad' }
              });
            } catch (err) {
              console.error('Focus error:', err);
            }
          }
        }, 100);
      });
    }

    return () => {
      if (focusTimeout) clearTimeout(focusTimeout);
      network.destroy();
      networkRef.current = null;
    };
  }, [theme]);

  // Filter edges based on active layer
  useEffect(() => {
    if (!edgesDataRef.current) return;
    
    const generateEdges = (currentLayer: string) => {
      const newEdges: any[] = [];
      
      for (let i = 0; i < 15; i++) {
        newEdges.push({
          id: `E-HUB1-EV1-${i}`,
          from: 'HUB-GANG-01',
          to: 'EVENT-01',
          color: { color: i % 2 === 0 ? '#ef4444' : '#cbd5e1' },
          width: 1.5,
          hidden: currentLayer !== 'All Layers' && currentLayer !== 'Co-offending'
        });
        newEdges.push({
          id: `E-HUB2-EV2-${i}`,
          from: 'HUB-GANG-02',
          to: 'EVENT-02',
          color: { color: i % 2 === 0 ? '#3b82f6' : '#cbd5e1' },
          width: 1.5,
          hidden: currentLayer !== 'All Layers' && currentLayer !== 'Digital'
        });
      }

      NETWORK_LINKS.forEach((link, idx) => {
        let hidden = false;
        if (currentLayer === 'Co-offending' && idx % 3 !== 0) hidden = true;
        if (currentLayer === 'Financial' && idx % 3 !== 1) hidden = true;
        if (currentLayer === 'Digital' && idx % 3 !== 2) hidden = true;

        const edgeColor = getEdgeColor(idx);

        if (link.source === 'HUB-GANG-01') {
          newEdges.push({ id: `EDGE-${idx}`, from: 'EVENT-01', to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        } else if (link.source === 'HUB-GANG-02') {
          newEdges.push({ id: `EDGE-${idx}`, from: 'EVENT-02', to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        } else {
          newEdges.push({ id: `EDGE-${idx}`, from: link.source, to: link.target, color: { color: edgeColor }, width: 1.5, hidden });
        }
      });
      return newEdges;
    };

    edgesDataRef.current.update(generateEdges(activeLayer));
  }, [activeLayer]);

  const maskPii = (value: string, role: string) => {
    if (role === 'SUPERINTENDENT' || role === 'ADGP_SCRB') return value;
    return value.replace(/\d(?=\d{4})/g, 'X');
  };

  const getCompletenessScore = (suspect: SuspectNode) => {
    let filled = 0;
    let total = 0;
    const checkObj = (obj: any) => {
      Object.values(obj).forEach(val => {
        if (typeof val === 'string') {
          total++;
          if (val && val !== 'Unknown' && val !== 'None' && val !== 'None observed') {
            filled++;
          }
        } else if (typeof val === 'object' && val !== null) {
          checkObj(val);
        }
      });
    };
    checkObj({
      physicalProfile: suspect.physicalProfile,
      headAndFace: suspect.headAndFace,
      distinguishingMarks: suspect.distinguishingMarks,
      clothingAndAccessories: suspect.clothingAndAccessories,
      behaviorAndMannerisms: suspect.behaviorAndMannerisms,
      weaponsAndTools: suspect.weaponsAndTools,
      vehicleDetails: suspect.vehicleDetails,
    });
    return total === 0 ? 0 : Math.round((filled / total) * 100);
  };

  const layers = [
    { name: 'All Layers', color: '' },
    { name: 'Co-offending', color: 'bg-red-500' },
    { name: 'Financial', color: 'bg-green-500' },
    { name: 'Digital', color: 'bg-cyan-500' }
  ];

  return (
    <div className="w-full h-full p-4 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4" style={{ minHeight: 'calc(100vh - 80px)' }}>
      {/* ── Graph Panel ── */}
      <div className="flex flex-col bg-[var(--surface-base)] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] overflow-hidden shadow-sm relative">
        {/* Top Toolbar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--surface-raised)] border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-4 h-4 text-blue-500" strokeWidth={2} />
            <h2 className="text-[13px] font-semibold text-[var(--text-primary)] tracking-wide">
              Multilayer Criminal Network Graph
            </h2>
          </div>
          
          <div className="flex items-center gap-4 text-[11px] font-medium text-[var(--text-tertiary)]">
            {layers.map((layer, idx) => (
              <div key={layer.name} className="flex items-center gap-2 cursor-pointer hover:text-[var(--text-primary)] transition-colors" onClick={() => setActiveLayer(layer.name)}>
                {idx > 0 && <span className={`w-0.5 h-3.5 rounded-full ${layer.color}`}></span>}
                <span className={activeLayer === layer.name ? 'text-[var(--text-primary)]' : ''}>{layer.name}</span>
              </div>
            ))}
            <div className="pl-3 border-l border-gray-700 cursor-pointer hover:text-[var(--text-primary)]">
              <Eye className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 w-full relative">
          <div 
            ref={containerRef} 
            className="absolute inset-0 bg-[var(--surface-base)]"
          />
        </div>

        {/* Bottom Stats */}
        <div className="flex items-center gap-6 px-5 py-3 bg-[var(--surface-raised)] border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-tertiary)] shrink-0">
          <div className="flex items-center gap-1.5">
            <span>Nodes:</span>
            <span className="text-[var(--text-primary)] font-semibold">{SUSPECT_NODES.length + 2}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Edges:</span>
            <span className="text-[var(--text-primary)] font-semibold">{NETWORK_LINKS.length + 5}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Communities:</span>
            <span className="text-[var(--text-primary)] font-semibold">2</span>
          </div>
          <div className="flex items-center gap-1.5 ml-4">
            <span>Highest Betweenness:</span>
            <span className="text-[var(--text-primary)] font-semibold">Money Nav (SUS-010)</span>
          </div>
        </div>
      </div>

      {/* ── Right Sidebar ── */}
      <div className="flex flex-col gap-4 h-full overflow-hidden">
        
        {/* Entity Inspector */}
        <div className="flex-1 flex flex-col bg-[var(--surface-overlay)] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[var(--border-subtle)] shrink-0 flex items-center gap-2.5">
            <User className="w-4 h-4 text-gray-400" />
            <h3 className="text-[13px] font-semibold text-[var(--text-primary)] tracking-wide">Entity Inspector</h3>
          </div>

          <div className="flex-1 overflow-y-auto">
            {!selectedSuspect ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-gray-500">
                <div className="mb-4 text-gray-700">
                  <Share2 className="w-10 h-10 stroke-[1.5]" />
                </div>
                <p className="text-[12px] max-w-[200px]">Click a node in the graph to inspect entity attributes</p>
              </div>
            ) : (
              <div className="flex flex-col h-full animate-fade-in">
                <div className="p-5 pb-4 border-b border-gray-800 shrink-0">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3.5">
                      {selectedSuspect.imageUrl ? (
                        <img src={selectedSuspect.imageUrl} alt={selectedSuspect.name} className="w-14 h-14 rounded-[var(--radius-xl)] object-cover border border-gray-700 bg-gray-800 shadow-sm" />
                      ) : (
                        <div className="w-14 h-14 rounded-[var(--radius-xl)] bg-gray-800 flex items-center justify-center text-white font-bold text-lg">
                          {selectedSuspect.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="text-[14px] font-bold text-white">{selectedSuspect.name}</h3>
                        <p className="text-[11px] text-gray-400 font-medium mt-0.5">{selectedSuspect.alias}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold uppercase">{selectedSuspect.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-5 bg-gray-800/50 p-1 rounded-[var(--radius-lg)] border border-gray-700/50">
                    <button 
                      onClick={() => setActiveTab('OVERVIEW')}
                      className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'OVERVIEW' ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-gray-300'}`}
                    >
                      <Activity className="w-3 h-3" /> Overview
                    </button>
                    <button 
                      onClick={() => setActiveTab('PHYSICAL')}
                      className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'PHYSICAL' ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-gray-300'}`}
                    >
                      <User className="w-3 h-3" /> Physical
                    </button>
                    <button 
                      onClick={() => setActiveTab('INCIDENT')}
                      className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'INCIDENT' ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-gray-300'}`}
                    >
                      <MapPin className="w-3 h-3" /> Incident
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {activeTab === 'OVERVIEW' && (
                    <div className="space-y-5 animate-fade-in">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-gray-800/30 p-4 rounded-[var(--radius-lg)] border border-gray-800">
                          <div className="flex items-center justify-between text-[12px] mb-2">
                            <span className="text-gray-400">Threat Score</span>
                            <span className="font-bold text-red-500 text-[16px]">{selectedSuspect.riskScore}</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                            <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${selectedSuspect.riskScore}%` }}></div>
                          </div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-[var(--radius-lg)] border border-gray-800">
                          <div className="flex items-center justify-between text-[12px] mb-2">
                            <span className="text-gray-400">Complete</span>
                            <span className="font-bold text-blue-500 text-[16px]">{getCompletenessScore(selectedSuspect)}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${getCompletenessScore(selectedSuspect)}%` }}></div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-800/30 p-4 rounded-[var(--radius-lg)] border border-gray-800 space-y-2">
                        <h4 className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-3 h-3" />
                          <span>Modus Operandi</span>
                        </h4>
                        <p className="text-[12px] text-gray-300 leading-relaxed">
                          {isKn ? selectedSuspect.modusOperandiKn : selectedSuspect.modusOperandiEng}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-gray-800/30 p-3 rounded-[var(--radius-lg)] border border-gray-800">
                          <span className="text-[9px] text-gray-500 uppercase tracking-wider block">Syndicate</span>
                          <span className="text-[11px] font-semibold text-gray-200 mt-0.5 block truncate">{selectedSuspect.gang}</span>
                        </div>
                        <div className="bg-gray-800/30 p-3 rounded-[var(--radius-lg)] border border-gray-800">
                          <span className="text-[9px] text-gray-500 uppercase tracking-wider block">Last Seen</span>
                          <span className="text-[11px] font-semibold text-gray-200 mt-0.5 block truncate">{selectedSuspect.lastSeenLocation}</span>
                        </div>
                      </div>
                      
                      <div className="bg-gray-800/30 p-4 rounded-[var(--radius-lg)] border border-gray-800 space-y-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-400 flex items-center gap-1.5"><Phone className="w-3 h-3" /> Phone</span>
                          <span className="font-mono text-gray-300">{maskPii(selectedSuspect.phone, currentUser.role)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-400 flex items-center gap-1.5"><Lock className="w-3 h-3" /> Aadhaar</span>
                          <span className="font-mono text-gray-300">{maskPii(selectedSuspect.aadhaar, currentUser.role)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'PHYSICAL' && selectedSuspect.physicalProfile && (
                    <div className="space-y-4 animate-fade-in text-[11px] text-gray-300">
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-2">Basic Profile</h4>
                        <div className="grid grid-cols-2 gap-y-2">
                          <div><span className="text-gray-500 block">Race/Ethnicity</span><span>{selectedSuspect.physicalProfile.raceEthnicity}</span></div>
                          <div><span className="text-gray-500 block">Height</span><span>{selectedSuspect.physicalProfile.height}</span></div>
                          <div><span className="text-gray-500 block">Weight</span><span>{selectedSuspect.physicalProfile.weight}</span></div>
                          <div><span className="text-gray-500 block">Build</span><span>{selectedSuspect.physicalProfile.build}</span></div>
                        </div>
                      </div>
                      <div className="h-px w-full bg-gray-800 my-4"></div>
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-2">Head & Face</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between"><span className="text-gray-500">Hair</span><span>{selectedSuspect.headAndFace.hair}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Eyes</span><span>{selectedSuspect.headAndFace.eyes}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Nose</span><span>{selectedSuspect.headAndFace.nose}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Facial Hair</span><span>{selectedSuspect.headAndFace.facialHair}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Complexion</span><span>{selectedSuspect.headAndFace.complexion}</span></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'INCIDENT' && selectedSuspect.incidentContext && (
                    <div className="space-y-4 animate-fade-in text-[11px] text-gray-300">
                      <div className="bg-yellow-500/10 p-3 rounded-[var(--radius-lg)] border border-yellow-500/20">
                        <h4 className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider mb-1">Incident Context</h4>
                        <p className="text-gray-200 mb-0.5">{selectedSuspect.incidentContext.exactLocation}</p>
                        <p className="text-gray-400">{selectedSuspect.incidentContext.date} at {selectedSuspect.incidentContext.time}</p>
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Weapons & Behavior</h4>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between"><span className="text-gray-500">Weapon</span><span>{selectedSuspect.weaponsAndTools.weaponType}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Carry Method</span><span>{selectedSuspect.weaponsAndTools.carryMethod}</span></div>
                          <div className="flex justify-between"><span className="text-gray-500">Demeanor</span><span>{selectedSuspect.behaviorAndMannerisms.demeanor}</span></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Graph Legend */}
        <div className="shrink-0 bg-[#181824] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <Hexagon className="w-4 h-4 text-green-500" strokeWidth={1.5} />
            <h3 className="text-[13px] font-semibold text-white tracking-wide">Graph Legend</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Networks</h4>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  <span className="text-[12px] text-gray-300">Syndicate Alpha</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
                  <span className="text-[12px] text-gray-300">Syndicate Beta</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                  <span className="text-[12px] text-gray-300">Cyber Ring</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                  <span className="text-[12px] text-gray-300">Financial Web</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">Edge Layers</h4>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-[2px] bg-red-500"></div>
                  <span className="text-[12px] text-gray-300">Co-offending</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-[2px] bg-green-500"></div>
                  <span className="text-[12px] text-gray-300">Financial</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-[2px] bg-cyan-500"></div>
                  <span className="text-[12px] text-gray-300">Digital</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
