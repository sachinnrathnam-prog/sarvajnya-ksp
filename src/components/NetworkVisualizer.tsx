import React, { useEffect, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';
import { Shield, Lock, Phone, FileText, Search, Eye, Award, Users, ArrowUpRight, Activity, User, MapPin } from 'lucide-react';
import type { Language, UserProfile, SuspectNode } from '../types';
import { SUSPECT_NODES, NETWORK_LINKS, FIR_RECORDS } from '../data/kspDatabase';

interface NetworkVisualizerProps {
  language: Language;
  currentUser: UserProfile;
  selectedSuspectId?: string;
}

export const NetworkVisualizer: React.FC<NetworkVisualizerProps> = ({
  language,
  currentUser,
  selectedSuspectId,
}) => {
  const isKn = language === 'kn';
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);

  const [selectedSuspect, setSelectedSuspect] = useState<SuspectNode | null>(
    SUSPECT_NODES.find((s) => s.id === selectedSuspectId) || SUSPECT_NODES[0]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [gangFilter, setGangFilter] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PHYSICAL' | 'INCIDENT'>('OVERVIEW');

  useEffect(() => {
    if (selectedSuspectId) {
      const match = SUSPECT_NODES.find((s) => s.id === selectedSuspectId);
      if (match) setSelectedSuspect(match);
    }
  }, [selectedSuspectId]);

  useEffect(() => {
    if (!containerRef.current) return;


    const filteredSuspects = SUSPECT_NODES.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.gang.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGang = gangFilter === 'ALL' || s.gang === gangFilter;
      return matchesSearch && matchesGang;
    });

    const getGangColors = (gang: string, isSelected: boolean) => {
      if (gang === 'Garuda City Syndicate') {
        return { bg: isSelected ? 'rgba(229,77,77,0.15)' : 'rgba(229,77,77,0.05)', border: isSelected ? '#ff6b6b' : 'rgba(229,77,77,0.3)', text: '#e54d4d' };
      }
      if (gang === 'Cyber-Phish Network') {
        return { bg: isSelected ? 'rgba(91,155,245,0.15)' : 'rgba(91,155,245,0.05)', border: isSelected ? '#7db2f7' : 'rgba(91,155,245,0.3)', text: '#5b9bf5' };
      }
      return { bg: isSelected ? 'rgba(62,201,122,0.15)' : 'rgba(62,201,122,0.05)', border: isSelected ? '#3ec97a' : 'rgba(62,201,122,0.3)', text: '#3ec97a' };
    };
    const rawNodes: any[] = [
      {
        id: 'HUB-GANG-01',
        label: 'Garuda Syndicate',
        shape: 'box',
        color: { background: 'rgba(229,77,77,0.1)', border: '#e54d4d', highlight: { background: 'rgba(229,77,77,0.2)', border: '#ff6b6b' } },
        borderWidth: 1,
        shapeProperties: { borderRadius: 8 },
        font: { color: '#f0f0f5', strokeWidth: 0, face: 'Inter, sans-serif', size: 12, bold: true },
      },
      {
        id: 'HUB-GANG-02',
        label: 'Cyber-Phish Network',
        shape: 'box',
        color: { background: 'rgba(91,155,245,0.1)', border: '#5b9bf5', highlight: { background: 'rgba(91,155,245,0.2)', border: '#7db2f7' } },
        borderWidth: 1,
        shapeProperties: { borderRadius: 8 },
        font: { color: '#f0f0f5', strokeWidth: 0, face: 'Inter, sans-serif', size: 12, bold: true },
      },
      ...filteredSuspects.map((s) => {
        const isSelected = selectedSuspect?.id === s.id;
        const colors = getGangColors(s.gang, isSelected);

        return {
          id: s.id,
          label: s.name,
          shape: 'box',
          color: { 
            background: colors.bg, 
            border: colors.border,
            highlight: { background: colors.bg, border: colors.border }
          },
          borderWidth: 1,
          shapeProperties: { borderRadius: 6 },
          font: {
            color: isSelected ? '#ffffff' : colors.text,
            strokeWidth: 0,
            face: 'Inter, Noto Sans Kannada, sans-serif',
            size: 11,
          },
        };
      }),
    ];

    const rawEdges: any[] = [
      ...NETWORK_LINKS.map((link, idx) => ({
        id: 'EDGE-' + idx,
        from: link.source,
        to: link.target,
        label: isKn ? link.relationshipKn : link.relationshipEng,
        color: { color: 'rgba(255,255,255,0.1)', highlight: 'rgba(255,255,255,0.3)', hover: 'rgba(255,255,255,0.2)' },
        width: 1.5,
        selectionWidth: 2,
        hoverWidth: 1.5,
      })),
      { from: 'HUB-GANG-01', to: 'SUS-001', color: { color: 'rgba(229,77,77,0.3)' }, width: 1.5 },
      { from: 'HUB-GANG-01', to: 'SUS-002', color: { color: 'rgba(229,77,77,0.3)' }, width: 1.5 },
      { from: 'HUB-GANG-01', to: 'SUS-004', color: { color: 'rgba(229,77,77,0.3)' }, width: 1.5 },
      { from: 'HUB-GANG-02', to: 'SUS-003', color: { color: 'rgba(91,155,245,0.3)' }, width: 1.5 },
      { from: 'HUB-GANG-02', to: 'SUS-005', color: { color: 'rgba(91,155,245,0.3)' }, width: 1.5 },
    ];

    const nodesData = new DataSet(rawNodes);
    const edgesData = new DataSet(rawEdges);

    const options: any = {
      layout: {
        hierarchical: {
          enabled: true,
          direction: 'UD',
          sortMethod: 'directed',
          nodeSpacing: 120,
          levelSeparation: 160,
          parentCentralization: true,
        }
      },
      nodes: { 
        chosen: { label: false }
      },
      edges: {
        smooth: { enabled: true, type: 'cubicBezier', forceDirection: 'vertical', roundness: 0.5 },
        arrows: { to: { enabled: true, scaleFactor: 0.4 } },
        chosen: { label: false },
        font: { color: '#8b8b9e', size: 9, strokeWidth: 0, align: 'middle' },
      },
      physics: {
        enabled: true,
        hierarchicalRepulsion: {
          centralGravity: 0.0,
          springLength: 100,
          springConstant: 0.01,
          nodeDistance: 120,
          damping: 0.09
        },
        solver: 'hierarchicalRepulsion'
      },
      interaction: { hover: true, tooltipDelay: 100, zoomView: true, dragView: true, dragNodes: true },
    };

    const network = new Network(containerRef.current, { nodes: nodesData, edges: edgesData } as any, options);
    networkRef.current = network;

    network.on('selectNode', (params) => {
      const nodeId = params.nodes[0];
      const suspect = SUSPECT_NODES.find((s) => s.id === nodeId);
      if (suspect) setSelectedSuspect(suspect);
    });

    network.on('dragEnd', (params) => {
      if (params.nodes && params.nodes.length > 0) {
        // Fix the node's position where the user dropped it so it doesn't snap back
        nodesData.update({ id: params.nodes[0], fixed: true });
      }
    });

    setTimeout(() => {
      if (networkRef.current) {
        networkRef.current.fit({ animation: { duration: 400, easingFunction: 'easeInOutQuad' } });
      }
    }, 300);

    return () => network.destroy();
  }, [searchQuery, gangFilter, isKn, selectedSuspect?.id]);

  const maskPii = (value: string, role: string) => {
    if (role === 'SUPERINTENDENT' || role === 'ADGP_SCRB') return value;
    return value.replace(/\d(?=\d{4})/g, 'X');
  };

  const handleFocusSuspect = (suspectId: string) => {
    const suspect = SUSPECT_NODES.find((s) => s.id === suspectId);
    if (suspect) {
      setSelectedSuspect(suspect);
      if (networkRef.current) {
        networkRef.current.selectNodes([suspectId]);
        networkRef.current.focus(suspectId, { scale: 1.2, animation: true });
      }
    }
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

  // Compute Intelligence Layer Data
  const filteredForIntel = SUSPECT_NODES.filter(s => gangFilter === 'ALL' || s.gang === gangFilter);
  const totalMembers = filteredForIntel.length;
  
  const mos = filteredForIntel.map(s => isKn ? s.modusOperandiKn : s.modusOperandiEng);
  const mostCommonMO = mos.sort((a,b) =>
        mos.filter(v => v===a).length - mos.filter(v => v===b).length
  ).pop() || (isKn ? 'ಮಾಹಿತಿ ಇಲ್ಲ' : 'Unknown');

  const avgRisk = totalMembers > 0 ? Math.round(filteredForIntel.reduce((acc, s) => acc + s.riskScore, 0) / totalMembers) : 0;
  const totalFirs = Array.from(new Set(filteredForIntel.flatMap(s => s.firs))).length;

  let syndicateSummaryEng = 'A distributed network of criminal entities spanning multiple districts and diverse operational profiles.';
  let syndicateSummaryKn = 'ವಿವಿಧ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಹರಡಿರುವ ಹಾಗೂ ಹಲವು ರೀತಿಯ ಅಪರಾಧಗಳಲ್ಲಿ ತೊಡಗಿರುವ ಅಪರಾಧಿಗಳ ಜಾಲ.';
  
  if (gangFilter === 'Garuda City Syndicate') {
    syndicateSummaryEng = 'Known for violent, high-speed physical theft, extortion, and highly coordinated urban operations.';
    syndicateSummaryKn = 'ಹಿಂಸಾತ್ಮಕ ದರೋಡೆ, ಸುಲಿಗೆ ಹಾಗೂ ನಗರ ಪ್ರದೇಶಗಳಲ್ಲಿ ಸಂಘಟಿತ ಅಪರಾಧಗಳಿಗೆ ಈ ಜಾಲ ಹೆಸರುವಾಸಿಯಾಗಿದೆ.';
  } else if (gangFilter === 'Cyber-Phish Network') {
    syndicateSummaryEng = 'Specializes in digital deception, malware distribution, and remote cross-border financial siphoning.';
    syndicateSummaryKn = 'ಆನ್‌ಲೈನ್ ವಂಚನೆ, ನಕಲಿ ಲಿಂಕ್ ಕಳಿಸುವಿಕೆ ಹಾಗೂ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳ ಹಣ ದೋಚುವಿಕೆಯಲ್ಲಿ ಸಕ್ರಿಯ.';
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-80px)]">
      {/* ── Graph Canvas ── */}
      <div className="lg:col-span-2 flex flex-col card !rounded-[var(--radius-2xl)] p-5 overflow-hidden">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--accent-muted)] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-[var(--text-primary)]">
                {isKn ? 'ಅಪರಾಧ ಜಾಲಬಂಧ' : 'Intelligence Graph'}
              </h2>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                {isKn ? 'ಅಪರಾಧಿಗಳ ಸಂಪರ್ಕ ಜಾಲ' : 'Criminal entity relationships'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={gangFilter}
              onChange={(e) => setGangFilter(e.target.value)}
              className="input !w-auto !py-1.5 !px-3 !text-[11px] !rounded-[var(--radius-md)]"
            >
              <option value="ALL">{isKn ? 'ಎಲ್ಲಾ ಜಾಲಗಳು' : 'All Syndicates'}</option>
              <option value="Garuda City Syndicate">Garuda Syndicate</option>
              <option value="Cyber-Phish Network">Cyber-Phish</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-disabled)] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isKn ? 'ಹುಡುಕಿ...' : 'Search...'}
                className="input !w-36 !py-1.5 !pl-8 !pr-3 !text-[11px] !rounded-[var(--radius-md)]"
              />
            </div>
          </div>
        </div>

        {/* Canvas Wrapper */}
        <div className="flex-1 w-full relative rounded-[var(--radius-lg)] bg-[var(--surface-base)] border border-[var(--border-subtle)] overflow-hidden">
          
          <div 
            ref={containerRef} 
            className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255, 255, 255, 0.04) 1px, transparent 0)',
              backgroundSize: '24px 24px'
            }}
          />

          {/* Floating Intel Layer */}
          <div className="absolute top-4 left-4 z-10 w-[260px] bg-[var(--surface-sunken)]/80 backdrop-blur-xl border border-[var(--border-default)] rounded-[var(--radius-xl)] p-4 shadow-xl pointer-events-none">
            <h3 className="text-[11px] font-bold text-[var(--accent)] uppercase tracking-wider mb-3">
              {isKn ? 'ಗುಪ್ತಚರ ವರದಿ' : 'Intelligence Summary'}
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-subtle)]">
                <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5">
                  <Users className="w-3 h-3" /> {isKn ? 'ಒಟ್ಟು ಸದಸ್ಯರು' : 'Active Members'}
                </span>
                <span className="text-[12px] font-bold text-[var(--text-primary)]">{totalMembers}</span>
              </div>
              
              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-subtle)]">
                <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5">
                  <FileText className="w-3 h-3" /> {isKn ? 'ಒಟ್ಟು ಪ್ರಕರಣಗಳು' : 'Linked FIRs'}
                </span>
                <span className="text-[12px] font-bold text-[var(--text-primary)]">{totalFirs}</span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-[var(--border-subtle)]">
                <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5">
                  <Activity className="w-3 h-3" /> {isKn ? 'ಸರಾಸರಿ ಅಪಾಯ' : 'Avg Risk Score'}
                </span>
                <span className={`text-[12px] font-bold ${avgRisk > 80 ? 'text-[var(--semantic-danger)]' : 'text-[var(--semantic-warning)]'}`}>
                  {avgRisk}/100
                </span>
              </div>

              <div className="pt-2">
                <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5 mb-1">
                  <Eye className="w-3 h-3" /> {isKn ? 'ಪ್ರಮುಖ ಶೈಲಿ (MO)' : 'Primary MO'}
                </span>
                <p className="text-[11px] text-[var(--text-secondary)] font-medium leading-relaxed">
                  {mostCommonMO}
                </p>
                <div className="mt-3 p-2 bg-[var(--surface-base)] rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
                  <p className="text-[10px] text-[var(--text-tertiary)] italic leading-relaxed">
                    {isKn ? syndicateSummaryKn : syndicateSummaryEng}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between text-[10px] text-[var(--text-tertiary)]">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--semantic-danger)]"></span>
              <span>High Risk</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
              <span>Selected</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--semantic-info)]"></span>
              <span>Associate</span>
            </span>
          </div>
          <button
            onClick={() => networkRef.current?.fit({ animation: true })}
            className="text-[var(--accent)] hover:text-[var(--accent-light)] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
            <span>{isKn ? 'ಕೇಂದ್ರೀಕರಿಸಿ' : 'Fit View'}</span>
          </button>
        </div>
      </div>

      {/* ── Dossier Panel ── */}
      <div className="flex flex-col card !rounded-[var(--radius-2xl)] overflow-hidden">
        {selectedSuspect ? (
          <div className="flex flex-col h-full animate-fade-in">
            {/* Profile Header (Fixed) */}
            <div className="p-5 pb-4 border-b border-[var(--border-default)] shrink-0">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  {selectedSuspect.imageUrl ? (
                    <img src={selectedSuspect.imageUrl} alt={selectedSuspect.name} className="w-14 h-14 rounded-[var(--radius-xl)] object-cover border border-[var(--border-subtle)] bg-[var(--surface-sunken)] shadow-sm" />
                  ) : (
                    <div className="w-14 h-14 rounded-[var(--radius-xl)] bg-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] font-bold text-lg">
                      {selectedSuspect.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-[14px] font-bold text-[var(--text-primary)]">{selectedSuspect.name}</h3>
                    <p className="text-[11px] text-[var(--accent)] font-medium mt-0.5">{selectedSuspect.alias}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="badge badge-danger">{selectedSuspect.status}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Tabs */}
              <div className="flex items-center gap-2 mt-5 bg-[var(--surface-base)] p-1 rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
                <button 
                  onClick={() => setActiveTab('OVERVIEW')}
                  className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'OVERVIEW' ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}`}
                >
                  <Activity className="w-3 h-3" /> Overview
                </button>
                <button 
                  onClick={() => setActiveTab('PHYSICAL')}
                  className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'PHYSICAL' ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}`}
                >
                  <User className="w-3 h-3" /> Physical
                </button>
                <button 
                  onClick={() => setActiveTab('INCIDENT')}
                  className={`flex-1 py-1.5 text-[10px] font-semibold rounded-[var(--radius-md)] transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'INCIDENT' ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}`}
                >
                  <MapPin className="w-3 h-3" /> Incident
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              
              {/* TAB: OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div className="space-y-5 animate-fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                      <div className="flex items-center justify-between text-[12px] mb-2">
                        <span className="text-[var(--text-tertiary)]">{isKn ? 'ಅಪಾಯದ ಮಟ್ಟ' : 'Threat Score'}</span>
                        <span className="font-bold text-[var(--semantic-danger)] text-[16px]">{selectedSuspect.riskScore}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div className="h-full bg-[var(--semantic-danger)] rounded-full transition-all duration-500" style={{ width: `${selectedSuspect.riskScore}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                      <div className="flex items-center justify-between text-[12px] mb-2">
                        <span className="text-[var(--text-tertiary)]">{isKn ? 'ಮಾಹಿತಿ ಪೂರ್ಣತೆ' : 'Profile Complete'}</span>
                        <span className="font-bold text-[var(--semantic-info)] text-[16px]">{getCompletenessScore(selectedSuspect)}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div className="h-full bg-[var(--semantic-info)] rounded-full transition-all duration-500" style={{ width: `${getCompletenessScore(selectedSuspect)}%` }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-2">
                    <h4 className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-3 h-3" strokeWidth={1.8} />
                      <span>{isKn ? 'ಅಪರಾಧ ಶೈಲಿ' : 'Modus Operandi'}</span>
                    </h4>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                      {isKn ? selectedSuspect.modusOperandiKn : selectedSuspect.modusOperandiEng}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                      <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">{isKn ? 'ತಂಡ' : 'Syndicate'}</span>
                      <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-0.5 block truncate">{selectedSuspect.gang}</span>
                    </div>
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                      <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">{isKn ? 'ಕೊನೆಯ ಸ್ಥಳ' : 'Last Seen'}</span>
                      <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-0.5 block truncate">{selectedSuspect.lastSeenLocation}</span>
                    </div>
                  </div>

                  {/* Associates */}
                  <div>
                    <h4 className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Users className="w-3 h-3" strokeWidth={1.8} />
                      <span>{isKn ? 'ಸಹಚರರು' : 'Associates'}</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {SUSPECT_NODES.filter((s) => s.gang === selectedSuspect.gang && s.id !== selectedSuspect.id).map((a) => (
                        <button key={a.id} onClick={() => handleFocusSuspect(a.id)} className="card-interactive !p-2.5 text-left">
                          <p className="text-[11px] font-semibold text-[var(--text-primary)] truncate">{a.name}</p>
                          <span className="text-[9px] text-[var(--accent)] block">{a.alias}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PII */}
                  <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-tertiary)] flex items-center gap-1.5"><Phone className="w-3 h-3" /> Phone</span>
                      <span className="font-mono text-[var(--text-secondary)]">{maskPii(selectedSuspect.phone, currentUser.role)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-tertiary)] flex items-center gap-1.5"><Lock className="w-3 h-3" /> Aadhaar</span>
                      <span className="font-mono text-[var(--text-secondary)]">{maskPii(selectedSuspect.aadhaar, currentUser.role)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: PHYSICAL */}
              {activeTab === 'PHYSICAL' && selectedSuspect.physicalProfile && (
                <div className="space-y-4 animate-fade-in text-[11px]">
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider mb-2">Basic Profile</h4>
                    <div className="grid grid-cols-2 gap-y-2">
                      <div><span className="text-[var(--text-disabled)] block">Race/Ethnicity</span><span className="text-[var(--text-primary)]">{selectedSuspect.physicalProfile.raceEthnicity}</span></div>
                      <div><span className="text-[var(--text-disabled)] block">Height</span><span className="text-[var(--text-primary)]">{selectedSuspect.physicalProfile.height}</span></div>
                      <div><span className="text-[var(--text-disabled)] block">Weight</span><span className="text-[var(--text-primary)]">{selectedSuspect.physicalProfile.weight}</span></div>
                      <div><span className="text-[var(--text-disabled)] block">Build</span><span className="text-[var(--text-primary)]">{selectedSuspect.physicalProfile.build}</span></div>
                    </div>
                  </div>

                  <div className="h-px w-full bg-[var(--border-default)] my-4"></div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider mb-2">Head & Face</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Hair</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.headAndFace.hair}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Eyes</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.headAndFace.eyes}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Nose</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.headAndFace.nose}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Facial Hair</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.headAndFace.facialHair}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Complexion</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.headAndFace.complexion}</span></div>
                    </div>
                  </div>

                  <div className="h-px w-full bg-[var(--border-default)] my-4"></div>
                  
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider mb-2">Marks & Clothing</h4>
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-1">
                      <span className="text-[var(--text-tertiary)]">Tattoos & Scars:</span>
                      <p className="text-[var(--text-primary)]">{selectedSuspect.distinguishingMarks.tattoos} · {selectedSuspect.distinguishingMarks.scars}</p>
                    </div>
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-1">
                      <span className="text-[var(--text-tertiary)]">Upper Clothing:</span>
                      <p className="text-[var(--text-primary)]">{selectedSuspect.clothingAndAccessories.upperClothing}</p>
                    </div>
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] space-y-1">
                      <span className="text-[var(--text-tertiary)]">Lower Clothing & Footwear:</span>
                      <p className="text-[var(--text-primary)]">{selectedSuspect.clothingAndAccessories.lowerClothing} · {selectedSuspect.clothingAndAccessories.footwear}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: INCIDENT */}
              {activeTab === 'INCIDENT' && selectedSuspect.incidentContext && (
                <div className="space-y-4 animate-fade-in text-[11px]">
                  <div className="bg-[var(--accent-subtle)] p-3 rounded-[var(--radius-lg)] border border-[rgba(200,164,78,0.08)]">
                    <h4 className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider mb-1">Incident Context</h4>
                    <p className="text-[var(--text-primary)] mb-0.5">{selectedSuspect.incidentContext.exactLocation}</p>
                    <p className="text-[var(--text-secondary)]">{selectedSuspect.incidentContext.date} at {selectedSuspect.incidentContext.time}</p>
                    <div className="mt-2 pt-2 border-t border-[rgba(200,164,78,0.1)] flex items-center justify-between text-[10px]">
                      <span className="text-[var(--text-tertiary)]">Escape:</span>
                      <span className="text-[var(--accent)] font-semibold">{selectedSuspect.incidentContext.methodOfEscape}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-semibold text-[var(--text-disabled)] uppercase tracking-wider mb-2">Weapons & Behavior</h4>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Weapon</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.weaponsAndTools.weaponType}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Carry Method</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.weaponsAndTools.carryMethod}</span></div>
                      <div className="flex justify-between"><span className="text-[var(--text-tertiary)]">Demeanor</span><span className="text-[var(--text-secondary)] text-right">{selectedSuspect.behaviorAndMannerisms.demeanor}</span></div>
                    </div>
                  </div>

                  <div className="h-px w-full bg-[var(--border-default)] my-4"></div>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-semibold text-[var(--text-disabled)] uppercase tracking-wider mb-2">Vehicle Used</h4>
                    <div className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                      <span className="text-[13px] font-bold text-[var(--text-primary)] block mb-0.5">{selectedSuspect.vehicleDetails.makeModelYear}</span>
                      <span className="text-[10px] font-mono text-[var(--semantic-info)] block mb-2">{selectedSuspect.vehicleDetails.licensePlate}</span>
                      <div className="flex items-center gap-2 text-[10px] text-[var(--text-tertiary)]">
                        <span>Color: {selectedSuspect.vehicleDetails.color}</span>
                        <span>·</span>
                        <span>{selectedSuspect.vehicleDetails.bodyCondition}</span>
                      </div>
                    </div>
                  </div>

                  {/* Linked FIRs inside Incident tab */}
                  <div className="pt-2">
                    <h4 className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <FileText className="w-3 h-3" />
                      <span>{isKn ? 'ಎಫ್‌ಐಆರ್‌ಗಳು' : 'Linked FIRs'}</span>
                    </h4>
                    <div className="space-y-2">
                      {selectedSuspect.firs.map((firId) => {
                        const fir = FIR_RECORDS.find((f) => f.id === firId || f.firNumber === firId);
                        return (
                          <div key={firId} className="bg-[var(--surface-base)] p-3 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-[var(--accent)] font-mono">{firId}</span>
                              <span className="text-[9px] text-[var(--text-disabled)]">{fir?.date || '2026'}</span>
                            </div>
                            <p className="text-[11px] text-[var(--text-tertiary)] mt-1">
                              {fir ? (isKn ? fir.offenseTypeKn : fir.offenseTypeEng) : 'Under investigation'}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-5 text-[var(--text-disabled)] text-[12px]">
            <Eye className="w-8 h-8 mb-3 opacity-30" strokeWidth={1.5} />
            <p>{isKn ? 'ನೋಡ್ ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Select a node to view dossier'}</p>
          </div>
        )}
      </div>
    </div>
  );
};
