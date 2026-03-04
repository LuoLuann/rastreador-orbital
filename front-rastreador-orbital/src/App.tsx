import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  useQuery,
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

const fetchAllSatellites = async () => {
  const { data } = await api.get('/iss/all');
  return data;
};

const fetchIssData = async ({ queryKey }: any) => {
  const [_key, id] = queryKey;
  const { data } = await api.get(`/iss/id/${id}`);
  return data;
};

const queryClient = new QueryClient();

declare global {
  interface Window {
    L: any;
  }
}

// --- SEUS ESTILOS MANTIDOS INTACTOS ---
const styles = `
  body, html, #root { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background-color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: white; }
  .app-container { display: flex; flex-direction: column; height: 100vh; width: 100%; }
  .header { height: 64px; background-color: #1e293b; border-bottom: 1px solid #334155; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; z-index: 50; flex-shrink: 0; }
  .logo-section { display: flex; align-items: center; gap: 12px; }
  .icon-wrapper { background-color: #2563eb; padding: 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; }
  .title { font-size: 1.25rem; font-weight: 700; margin: 0; line-height: 1.2; }
  .title span { color: #60a5fa; font-size: 0.875rem; font-weight: 400; margin-left: 8px; }
  .status-section { display: flex; align-items: center; gap: 16px; font-size: 0.875rem; }
  .status-indicator { display: flex; align-items: center; gap: 8px; }
  .status-dot { display: block; width: 8px; height: 8px; border-radius: 50%; }
  .status-dot.ready { background-color: #22c55e; box-shadow: 0 0 8px #22c55e; }
  .status-dot.loading { background-color: #eab308; }
  .status-dot.error { background-color: #ef4444; }
  .status-text { color: #cbd5e1; }
  .main-content { flex: 1; position: relative; display: flex; overflow: hidden; }
  .sidebar { width: 320px; background-color: #1e293b; border-right: 1px solid #334155; height: 100%; z-index: 1000; padding: 16px; box-shadow: 4px 0 24px rgba(0,0,0,0.25); flex-shrink: 0; display: flex; flex-direction: column; overflow-y: auto; }
  .sidebar-title { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; margin-bottom: 16px; font-weight: 600; }
  .data-card { background-color: rgba(51, 65, 85, 0.5); padding: 16px; border-radius: 8px; border: 1px solid #475569; margin-bottom: 16px; }
  .card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
  .card-header.blue { color: #60a5fa; }
  .card-header.green { color: #34d399; }
  .card-header.purple { color: #a78bfa; }
  .card-header span { font-size: 0.75rem; font-weight: 700; }
  .card-value { font-family: 'Courier New', Courier, monospace; font-size: 1.125rem; color: white; line-height: 1.4; }
  .card-text { font-size: 0.875rem; color: #cbd5e1; margin-top: 4px; }
  .map-wrapper { flex: 1; height: 100%; background-color: #0f172a; position: relative; }
  .map-element { width: 100%; height: 100%; outline: none; background-color: #0f172a; }
  .leaflet-control-zoom { border: none !important; box-shadow: 0 2px 4px rgba(0,0,0,0.3) !important; }
  .leaflet-control-zoom a { background-color: #1e293b !important; color: white !important; border-bottom: 1px solid #334155 !important; }
  .leaflet-control-zoom a:hover { background-color: #334155 !important; }
  .loading-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background-color: #0f172a; z-index: 50; }
  .loading-overlay span { color: #60a5fa; }
`;

// Ícones SVG
const IconSatellite = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 7 9 3 5 7l4 4" /><path d="m17 11 4 4-4 4-4-4" /><path d="m8 12 4 4 6-6-9-9Z" /><path d="m16 8 3-3" /><path d="M9 21a6 6 0 0 0-6-6" /></svg>);
const IconGlobe = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>);
const IconInfo = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>);
const IconActivity = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>);
const IconGauge = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></svg>);
const IconClock = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>);

const loadLeaflet = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(window.L);
    document.head.appendChild(script);
  });
};

const IssTrackerApp = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  
  // Dicionários para guardar os ícones e as linhas de cada satélite separadamente
  const markersRef = useRef<Record<string, any>>({});
  const polylinesRef = useRef<Record<string, any>>({});

  const [leafletLoaded, setLeafletLoaded] = useState<boolean>(false);
  const [satelliteId, setSatelliteId] = useState('25544'); 
  const [searchId, setSearchId] = useState('25544');

  // AS DUAS QUERIES AGORA SE ATUALIZAM A CADA 3 SEGUNDOS GRAÇAS AO CACHE DO JAVA!
  const { data: issData, isLoading, isError, error } = useQuery({
    queryKey: ['issPosition', satelliteId],
    queryFn: fetchIssData,
    refetchInterval: 3000, 
  });

  const { data: allSats } = useQuery({
    queryKey: ['allSatellites'],
    queryFn: fetchAllSatellites,
    refetchInterval: 3000,
  });

  useEffect(() => {
    loadLeaflet().then(() => setLeafletLoaded(true));
  }, []);

  // Quando você digita no input e clica "Buscar", a câmera voa até lá suavemente
  useEffect(() => {
    if (mapInstanceRef.current && allSats) {
      const targetSat = allSats.find((s: any) => 
        (satelliteId === "25544" && (s.nome.includes("ISS") || s.nome.includes("ZARYA"))) ||
        (satelliteId === "20580" && s.nome.includes("HST")) ||
        (satelliteId === "43013" && s.nome.includes("NOAA"))
      );
      if (targetSat) {
        mapInstanceRef.current.flyTo([targetSat.latitude, targetSat.longitude], 4, { duration: 1.5 });
      }
    }
  }, [satelliteId]); // Só roda quando VOCÊ muda o satélite pesquisado!


  // O GRANDE GERENCIADOR DO MAPA (Sem sequestro de câmera!)
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;
    const L = window.L;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        minZoom: 1.5,
        worldCopyJump: true,
      }).setView([0, 0], 2);

      L.control.zoom({ position: 'topright' }).addTo(map);

      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, noWrap: false
      }).addTo(map);

      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, noWrap: false
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    if (mapInstanceRef.current && allSats) {
      allSats.forEach((sat: any) => {
        const pos: [number, number] = [sat.latitude, sat.longitude];

        // MAPEAMENTO INFALÍVEL DE CORES E IDs
        let cor = "#3b82f6"; // Azul (Padrão)
        let idSat = "25544"; 
        
        if (sat.nome.includes("HST")) { cor = "#ef4444"; idSat = "20580"; }
        else if (sat.nome.includes("NOAA")) { cor = "#eab308"; idSat = "43013"; }
        else if (sat.nome.includes("ISS") || sat.nome.includes("ZARYA")) { cor = "#3b82f6"; idSat = "25544"; }

        // ÍCONE DE SATÉLITE COM SOMBRA NEON (Sem atrapalhar o clique)
        const satelliteIcon = L.divIcon({
          className: 'clear-custom-icon',
          html: `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; transform: translateY(-10px); pointer-events: none;">
              <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg" 
                   style="width: 40px; height: 40px; filter: invert(1) drop-shadow(0 0 5px ${cor}); pointer-events: none;" />
              <div style="color: white; font-weight: bold; font-size: 10px; background: rgba(15, 23, 42, 0.8); padding: 2px 6px; border-radius: 4px; border: 1px solid ${cor}; margin-top: -5px; white-space: nowrap; pointer-events: none;">
                ${sat.nome.split(' ')[0]}
              </div>
            </div>
          `,
          iconSize: [40, 50],
          iconAnchor: [20, 25]
        });

        // 1. Atualiza ou cria o Ícone no mapa
        if (!markersRef.current[sat.nome]) {
          const newMarker = L.marker(pos, { icon: satelliteIcon }).addTo(mapInstanceRef.current);
          
          // EVENTO DE CLIQUE: Atualiza a barra lateral
          newMarker.on('click', () => {
            setSearchId(idSat);
            setSatelliteId(idSat);
          });
          
          markersRef.current[sat.nome] = newMarker;
        } else {
          markersRef.current[sat.nome].setLatLng(pos);
          markersRef.current[sat.nome].setIcon(satelliteIcon);
        }

        // 2. Cria a linha de Rastro Independente para CADA satélite
        if (!polylinesRef.current[sat.nome]) {
          polylinesRef.current[sat.nome] = L.polyline([pos], {
            color: cor, weight: 2, opacity: 0.6, dashArray: '4, 8'
          }).addTo(mapInstanceRef.current);
        } else {
          const currentLine = polylinesRef.current[sat.nome];
          const currentPoints = currentLine.getLatLngs();
          currentPoints.push(L.latLng(pos));
          if (currentPoints.length > 100) currentPoints.shift(); // Limita o rastro
          currentLine.setLatLngs(currentPoints);
        }
      });
    }

  }, [leafletLoaded, allSats]);

  const getStatusColor = () => {
    if (isError) return 'error';
    if (isLoading && !issData) return 'loading';
    return 'ready';
  };

  return (
    <>
      <style>{styles}</style>

      <div className="app-container">
        <header className="header">
          <div className="logo-section">
            <div className="icon-wrapper"><IconSatellite /></div>
            <div><h1 className="title">Rastreador Orbital <span>Live</span></h1></div>
          </div>
          <div className="status-section">
            <div className="status-indicator">
              <span className={`status-dot ${getStatusColor()}`}></span>
              <span className="status-text">{isError ? 'Falha na Conexão' : 'Rastreamento Ativo'}</span>
            </div>
          </div>
        </header>

        <div className="main-content">
          <aside className="sidebar">
            <h2 className="sidebar-title">Telemetria em Tempo Real</h2>
            <div className="search-box" style={{ marginBottom: '20px' }}>
              <input
                type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)}
                style={{ background: '#334155', border: '1px solid #475569', color: 'white', padding: '8px', borderRadius: '4px', width: '70%' }}
                placeholder="NORAD ID"
              />
              <button
                onClick={() => setSatelliteId(searchId)}
                style={{ background: '#2563eb', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', marginLeft: '8px', cursor: 'pointer' }}
              >
                Buscar
              </button>
            </div>
            
            <div className="data-card">
              <div className="card-header blue">
                <IconGlobe />
                <span>{issData && issData.nome ? issData.nome.toUpperCase() : 'COORDENADAS'}</span>
              </div>
              <div className="card-value">
                {issData ? (
                  <>Lat: {issData.latitude.toFixed(4)}°<br />Lon: {issData.longitude.toFixed(4)}°</>
                ) : <span style={{ opacity: 0.5 }}>Aguardando sinal...</span>}
              </div>
            </div>

            <div className="data-card">
              <div className="card-header green"><IconGauge /><span>VELOCIDADE</span></div>
              <div className="card-value">
                {issData ? `${Math.round(issData.velocidadeKmh).toLocaleString()} km/h` : '--'}
              </div>
            </div>

            <div className="data-card">
              <div className="card-header purple"><IconActivity /><span>ÓRBITA</span></div>
              <div className="card-value">
                {issData ? (
                  <>Alt: {issData.altitudeKm?.toFixed(2)} km<br />Inc: {issData.inclinacaoGraus?.toFixed(2)}°</>
                ) : '--'}
              </div>
            </div>

            <div className="data-card">
              <div className="card-header" style={{ color: '#fb923c' }}><IconClock /><span>TEMPO DE VOO</span></div>
              <div className="card-value">
                {issData ? (
                  <>Período: {issData.periodoMinutos?.toFixed(1)} min<br />Excen: {issData.eccentricidade?.toFixed(5)}</>
                ) : '--'}
              </div>
            </div>
            
            <div className="data-card">
              <div className="card-header green"><IconInfo /><span>STATUS DA API</span></div>
              <div className="card-text">
                {isLoading && !issData && 'Conectando ao satélite...'}
                {isError && <span style={{ color: '#fca5a5' }}>Erro ao buscar dados.</span>}
                {issData && `Link estável. Calculando telemetria.`}
              </div>
            </div>
          </aside>

          <div className="map-wrapper">
            {(!leafletLoaded || (isLoading && !issData)) && (
              <div className="loading-overlay"><span>Estabelecendo link de dados...</span></div>
            )}
            <div ref={mapContainerRef} className="map-element" />
          </div>
        </div>
      </div>
    </>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <IssTrackerApp />
    </QueryClientProvider>
  );
}