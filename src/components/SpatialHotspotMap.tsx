import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Popup, CircleMarker, Polyline, Circle, Marker } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Flame, Crosshair, Radio, ShieldAlert, Activity } from 'lucide-react';
import type { Language, PoliceStation } from '../types';
import { KARNATAKA_POLICE_STATIONS } from '../data/kspDatabase';

interface SpatialHotspotMapProps {
  language: Language;
  theme?: 'dark' | 'light';
}

export const SpatialHotspotMap: React.FC<SpatialHotspotMapProps> = ({ language, theme = 'dark' }) => {
  const isKn = language === 'kn';
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [minRiskScore, setMinRiskScore] = useState<number>(0);
  const [activeStation, setActiveStation] = useState<PoliceStation | null>(KARNATAKA_POLICE_STATIONS[0]);

  // AI Feature States
  const [showPatrolRoute, setShowPatrolRoute] = useState(false);
  const [showContainment, setShowContainment] = useState(false);
  const [showLiveFeed, setShowLiveFeed] = useState(false);

  const districts = Array.from(new Set(KARNATAKA_POLICE_STATIONS.map((s) => s.districtEng)));

  const filteredStations = KARNATAKA_POLICE_STATIONS.filter((s) => {
    const matchesDistrict = selectedDistrict === 'ALL' || s.districtEng === selectedDistrict;
    const matchesRisk = s.riskScore >= minRiskScore;
    return matchesDistrict && matchesRisk;
  });

  // Calculate shortest patrol route connecting active station to nearest 3 high-risk spots
  const patrolRoutePositions = useMemo(() => {
    if (!activeStation) return null;
    const highRisk = KARNATAKA_POLICE_STATIONS.filter(s => s.riskScore > 75 && s.id !== activeStation.id);
    const getDist = (s1: PoliceStation, s2: PoliceStation) => Math.sqrt(Math.pow(s1.lat - s2.lat, 2) + Math.pow(s1.lng - s2.lng, 2));
    const sorted = highRisk.sort((a, b) => getDist(activeStation, a) - getDist(activeStation, b)).slice(0, 3);
    
    if (sorted.length === 0) return null;
    
    return [
      [activeStation.lat, activeStation.lng] as [number, number],
      ...sorted.map(s => [s.lat, s.lng] as [number, number]),
      [activeStation.lat, activeStation.lng] as [number, number]
    ];
  }, [activeStation]);

  const liveFeedIcon = useMemo(() => {
    return new L.DivIcon({
      html: `<div class="relative flex h-5 w-5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-5 w-5 bg-red-600 border-2 border-white shadow-[0_0_10px_rgba(220,38,38,0.8)]"></span>
            </div>`,
      className: '',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  }, []);

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-80px)]">
      {/* ── Map Canvas ── */}
      <div className="lg:col-span-2 flex flex-col card !rounded-[var(--radius-2xl)] p-5 overflow-hidden">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[var(--radius-lg)] bg-[var(--semantic-danger-muted)] flex items-center justify-center">
              <Crosshair className="w-4 h-4 text-[var(--semantic-danger)]" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-[var(--text-primary)] flex items-center gap-2">
                <span>{isKn ? 'ಜಿಐಎಸ್ ಅಪರಾಧ ನಕ್ಷೆ' : 'GIS Hotspot Map'}</span>
                <span className="badge badge-danger">LIVE</span>
              </h2>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                {isKn ? '೧೧೦೦+ ಠಾಣೆಗಳ ಭೌಗೋಳಿಕ ವಿಶ್ಲೇಷಣೆ' : 'Spatial crime density across 1,100+ stations'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="input !w-auto !py-1.5 !px-3 !text-[11px] !rounded-[var(--radius-md)]"
            >
              <option value="ALL">{isKn ? 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು' : 'All Districts'}</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <div className="flex items-center gap-2 bg-[var(--surface-base)] px-3 py-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)]">
              <span className="text-[10px] text-[var(--text-tertiary)] font-semibold whitespace-nowrap">&gt;{minRiskScore}</span>
              <input
                type="range"
                min="0"
                max="85"
                step="5"
                value={minRiskScore}
                onChange={(e) => setMinRiskScore(Number(e.target.value))}
                className="w-16 accent-[var(--accent)] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Leaflet */}
        <div className="flex-1 w-full rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border-subtle)] relative z-0">
          <MapContainer
            center={[13.5, 76.5] as any}
            zoom={7}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; CARTO'
              url={theme === 'light' ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"}
            />

            {filteredStations.map((stn) => {
              const isHigh = stn.riskScore > 75;
              const isMedium = stn.riskScore > 60;
              const color = isHigh ? '#e54d4d' : isMedium ? '#c8a44e' : '#5b9bf5';

              return (
                <React.Fragment key={stn.id}>
                  <CircleMarker
                    center={[stn.lat, stn.lng] as any}
                    radius={stn.riskScore / 3}
                    pathOptions={{
                      color: color,
                      fillColor: color,
                      fillOpacity: isHigh ? 0.2 : 0.12,
                      weight: 0,
                    }}
                    eventHandlers={{ click: () => setActiveStation(stn) }}
                  />
                  <CircleMarker
                    center={[stn.lat, stn.lng] as any}
                    radius={5}
                    pathOptions={{
                      color: 'rgba(255,255,255,0.3)',
                      fillColor: color,
                      fillOpacity: 0.9,
                      weight: 1.5,
                    }}
                    eventHandlers={{ click: () => setActiveStation(stn) }}
                  >
                    <Popup>
                      <div className="p-1 space-y-2 min-w-[200px]">
                        <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border-default)]">
                          <span className="badge badge-accent">{stn.code}</span>
                          <span className="text-[12px] font-bold text-[var(--semantic-danger)]">{stn.riskScore}</span>
                        </div>
                        <div>
                          <h4 className="text-[13px] font-bold text-[var(--text-primary)]">{isKn ? stn.nameKn : stn.nameEng}</h4>
                          <p className="text-[11px] text-[var(--accent)] mt-0.5">{isKn ? stn.districtKn : stn.districtEng}</p>
                        </div>
                        <div className="bg-[var(--surface-base)] p-2 rounded-[var(--radius-md)] border border-[var(--border-default)]">
                          <span className="text-[9px] text-[var(--text-disabled)] block">{isKn ? 'ಮುಖ್ಯ ಅಪರಾಧ:' : 'Top Crime:'}</span>
                          <span className="text-[11px] font-semibold text-[var(--semantic-danger)]">{stn.topCrimeType}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-[var(--text-tertiary)]">
                          <span>FIRs: <strong className="text-[var(--text-primary)]">{stn.activeCases}</strong></span>
                          <button
                            onClick={() => setActiveStation(stn)}
                            className="text-[var(--accent)] font-semibold cursor-pointer hover:underline"
                          >
                            Details →
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              );
            })}

            {/* AI Patol Route Overlay */}
            {showPatrolRoute && patrolRoutePositions && (
              <Polyline 
                positions={patrolRoutePositions} 
                pathOptions={{ color: '#06b6d4', weight: 3, dashArray: '8, 8', opacity: 0.8 }} 
              />
            )}

            {/* AI Containment Zones Overlay */}
            {showContainment && KARNATAKA_POLICE_STATIONS.filter(s => s.riskScore >= 80).map((stn, idx) => (
              <Circle 
                key={`containment-${idx}`}
                center={[stn.lat, stn.lng] as any}
                radius={8000} // 8km containment radius
                pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.1, weight: 1, dashArray: '4, 4' }}
              />
            ))}

            {/* Live Feed Overlay */}
            {showLiveFeed && activeStation && (
              <Marker 
                position={[activeStation.lat + 0.05, activeStation.lng + 0.05] as any}
                icon={liveFeedIcon}
              >
                <Popup>
                  <div className="p-1 min-w-[150px]">
                    <span className="badge badge-danger mb-1 animate-pulse">LIVE SOS</span>
                    <h4 className="font-bold text-[12px]">Armed Robbery in Progress</h4>
                    <p className="text-[10px] text-gray-500 mt-1">Units dispatched. Est arrival: 3m</p>
                  </div>
                </Popup>
              </Marker>
            )}

          </MapContainer>
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between text-[10px] text-[var(--text-tertiary)]">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--semantic-danger)]"></span>
              <span>Critical (&gt;75)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
              <span>Elevated (60-75)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--semantic-info)]"></span>
              <span>Standard</span>
            </span>
          </div>
          <span className="badge badge-danger">GIS ACTIVE</span>
        </div>
      </div>

      {/* ── Station Panel ── */}
      <div className="flex flex-col card !rounded-[var(--radius-2xl)] p-5 overflow-y-auto space-y-5">
        {activeStation ? (
          <>
            {/* Station Header */}
            <div className="bg-[var(--surface-base)] p-5 rounded-[var(--radius-xl)] border border-[var(--border-default)] animate-fade-in">
              <div className="flex items-start justify-between">
                <div>
                  <span className="badge badge-accent">{activeStation.code}</span>
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)] mt-2">{isKn ? activeStation.nameKn : activeStation.nameEng}</h3>
                  <p className="text-[11px] text-[var(--accent)] font-semibold mt-0.5">{isKn ? activeStation.districtKn : activeStation.districtEng}</p>
                </div>
                <div className="text-right">
                  <span className="text-[28px] font-bold text-[var(--accent)] leading-none">{activeStation.riskScore}</span>
                  <span className="block text-[9px] text-[var(--text-disabled)] uppercase tracking-wider mt-0.5">Score</span>
                </div>
              </div>
            </div>

            {/* AI Intelligence Overlays */}
            <div className="bg-[#181824] p-4 rounded-[var(--radius-xl)] border border-blue-900/30">
              <h4 className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Activity className="w-3 h-3" strokeWidth={2} />
                <span>AI Overlays</span>
              </h4>
              <div className="space-y-2">
                <label className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-base)] border border-[var(--border-default)] cursor-pointer hover:border-blue-500/50 transition-colors">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium">
                    <Navigation className="w-4 h-4 text-cyan-500" />
                    <span>Patrol Route Opt.</span>
                  </div>
                  <input type="checkbox" checked={showPatrolRoute} onChange={(e) => setShowPatrolRoute(e.target.checked)} className="toggle toggle-info toggle-sm" />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-base)] border border-[var(--border-default)] cursor-pointer hover:border-red-500/50 transition-colors">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium">
                    <ShieldAlert className="w-4 h-4 text-red-500" />
                    <span>Containment Zones</span>
                  </div>
                  <input type="checkbox" checked={showContainment} onChange={(e) => setShowContainment(e.target.checked)} className="toggle toggle-error toggle-sm" />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-base)] border border-[var(--border-default)] cursor-pointer hover:border-orange-500/50 transition-colors">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium">
                    <Radio className="w-4 h-4 text-orange-500" />
                    <span>Live 112 Feed</span>
                  </div>
                  <input type="checkbox" checked={showLiveFeed} onChange={(e) => setShowLiveFeed(e.target.checked)} className="toggle toggle-warning toggle-sm" />
                </label>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">{isKn ? 'ಸಕ್ರಿಯ ಪ್ರಕರಣ' : 'Active FIRs'}</span>
                <span className="text-[20px] font-bold text-[var(--text-primary)] block mt-1">{activeStation.activeCases}</span>
              </div>
              <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">{isKn ? 'ಮುಖ್ಯ ಅಪರಾಧ' : 'Top Crime'}</span>
                <span className="text-[11px] font-semibold text-[var(--semantic-danger)] block mt-1 truncate">{activeStation.topCrimeType}</span>
              </div>
            </div>

            {/* Additional Station Details */}
            <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)]">
              <h4 className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">Station Details</h4>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <div>
                  <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">Station House Officer</span>
                  <span className="text-[11px] font-medium text-[var(--text-primary)] block mt-0.5">{activeStation.stationInspector}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">Emergency Contact</span>
                  <span className="text-[11px] font-medium text-[var(--text-primary)] block mt-0.5">{activeStation.contactNumber}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">Active Personnel</span>
                  <span className="text-[11px] font-medium text-[var(--text-primary)] block mt-0.5">{activeStation.officersCount} Officers</span>
                </div>
                <div>
                  <span className="text-[9px] text-[var(--text-disabled)] uppercase tracking-wider block">Patrol Vehicles</span>
                  <span className="text-[11px] font-medium text-[var(--text-primary)] block mt-0.5">{activeStation.vehicleCount} Units</span>
                </div>
              </div>
            </div>

            {/* Patrol Recommendation */}
            <div className="bg-[var(--surface-base)] p-4 rounded-[var(--radius-xl)] border border-[var(--border-default)] space-y-2">
              <h4 className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-3 h-3" strokeWidth={1.8} />
                <span>{isKn ? 'ಕಾವಲು ಪಡೆ ಮಾರ್ಗ' : 'AI Patrol Route'}</span>
              </h4>
              <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                {isKn
                  ? 'ರಾತ್ರಿ ೧:೦೦ ರಿಂದ ೪:೦೦ ರ ನಡುವೆ ೩ ಬೈಕ್ ತಪಾಸಣೆ ಪಡೆ ನಿಯೋಜಿಸಿ.'
                  : 'Deploy 3 Cobra motorcycle units between 01:00–04:00 AM.'}
              </p>
            </div>

            {/* Stations Ranking */}
            <div>
              <h4 className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Flame className="w-3 h-3 text-[var(--semantic-danger)]" strokeWidth={1.8} />
                <span>{isKn ? 'ಶ್ರೇಣಿ' : 'Rankings'}</span>
              </h4>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {filteredStations.map((stn) => (
                  <button
                    key={stn.id}
                    onClick={() => setActiveStation(stn)}
                    className={`
                      w-full text-left p-3 rounded-[var(--radius-lg)] text-[11px] flex items-center justify-between
                      border cursor-pointer transition-all duration-200
                      ${activeStation.id === stn.id
                        ? 'bg-[var(--accent-muted)] text-[var(--accent)] border-[rgba(200,164,78,0.15)] font-semibold'
                        : 'bg-[var(--surface-base)] hover:bg-[var(--surface-overlay)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }
                    `}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{isKn ? stn.nameKn : stn.nameEng}</p>
                      <p className="text-[9px] text-[var(--text-disabled)] mt-0.5">{isKn ? stn.districtKn : stn.districtEng}</p>
                    </div>
                    <span className="font-mono text-[var(--accent)] font-bold text-[13px] ml-3 shrink-0">{stn.riskScore}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
