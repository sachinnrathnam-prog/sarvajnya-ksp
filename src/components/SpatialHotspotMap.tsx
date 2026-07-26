import React, { useState } from 'react';
import { MapContainer, TileLayer, Popup, CircleMarker } from 'react-leaflet';
import { Navigation, Flame, Crosshair } from 'lucide-react';
import type { Language, PoliceStation } from '../types';
import { KARNATAKA_POLICE_STATIONS } from '../data/kspDatabase';

interface SpatialHotspotMapProps {
  language: Language;
}

export const SpatialHotspotMap: React.FC<SpatialHotspotMapProps> = ({ language }) => {
  const isKn = language === 'kn';
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [minRiskScore, setMinRiskScore] = useState<number>(0);
  const [activeStation, setActiveStation] = useState<PoliceStation | null>(KARNATAKA_POLICE_STATIONS[0]);

  const districts = Array.from(new Set(KARNATAKA_POLICE_STATIONS.map((s) => s.districtEng)));

  const filteredStations = KARNATAKA_POLICE_STATIONS.filter((s) => {
    const matchesDistrict = selectedDistrict === 'ALL' || s.districtEng === selectedDistrict;
    const matchesRisk = s.riskScore >= minRiskScore;
    return matchesDistrict && matchesRisk;
  });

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
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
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
