import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  useQuery,
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query';

// --- CONFIGURAÇÃO DO AXIOS ---
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

const fetchIssData = async () => {
  const { data } = await api.get('/iss/now');
  return data;
};

const queryClient = new QueryClient();

declare global {
  interface Window {
    L: any;
  }
}

// --- ESTILOS CSS ---
const styles = `
  /* Reset & Base */
  body, html, #root {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: #0f172a;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    color: white;
  }

  /* Filtro para o Ícone da ISS (Inverte cores para ficar Branco) */
  .inverted-icon {
    filter: invert(1) drop-shadow(0 0 3px rgba(0,0,0,0.8));
    transition: transform 0.3s ease;
  }

  /* Animações */
  @keyframes pulse-ring {
    0% { transform: scale(0.33); opacity: 0; }
    80%, 100% { opacity: 0; }
  }
  @keyframes pulse-dot {
    0% { transform: scale(0.8); }
    50% { transform: scale(1); }
    100% { transform: scale(0.8); }
  }

  /* Layout Principal */
  .app-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100%;
  }

  /* Header */
  .header {
    height: 64px;
    background-color: #1e293b;
    border-bottom: 1px solid #334155;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    z-index: 50;
    flex-shrink: 0;
  }

  .logo-section { display: flex; align-items: center; gap: 12px; }
  .icon-wrapper {
    background-color: #2563eb;
    padding: 8px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    color: white;
  }
  .title { font-size: 1.25rem; font-weight: 700; margin: 0; line-height: 1.2; }
  .title span { color: #60a5fa; font-size: 0.875rem; font-weight: 400; margin-left: 8px; }

  .status-section { display: flex; align-items: center; gap: 16px; font-size: 0.875rem; }
  .status-indicator { display: flex; align-items: center; gap: 8px; }
  .status-dot { display: block; width: 8px; height: 8px; border-radius: 50%; }
  .status-dot.ready { background-color: #22c55e; box-shadow: 0 0 8px #22c55e; }
  .status-dot.loading { background-color: #eab308; }
  .status-dot.error { background-color: #ef4444; }
  .status-text { color: #cbd5e1; }

  /* Área Principal */
  .main-content {
    flex: 1;
    position: relative;
    display: flex;
    overflow: hidden;
  }

  /* Sidebar */
  .sidebar {
    width: 320px;
    background-color: #1e293b;
    border-right: 1px solid #334155;
    height: 100%;
    z-index: 1000;
    padding: 16px;
    box-shadow: 4px 0 24px rgba(0,0,0,0.25);
    flex-shrink: 0;
    display: flex; flex-direction: column; overflow-y: auto;
  }
  @media (max-width: 768px) { .sidebar { display: none; } }

  .sidebar-title {
    font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em;
    color: #94a3b8; margin-bottom: 16px; font-weight: 600;
  }
  .data-card {
    background-color: rgba(51, 65, 85, 0.5);
    padding: 16px; border-radius: 8px; border: 1px solid #475569;
    margin-bottom: 16px;
  }
  .card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
  .card-header.blue { color: #60a5fa; }
  .card-header.green { color: #34d399; }
  .card-header.purple { color: #a78bfa; }
  .card-header span { font-size: 0.75rem; font-weight: 700; }
  .card-value { font-family: 'Courier New', Courier, monospace; font-size: 1.125rem; color: white; line-height: 1.4; }
  .card-text { font-size: 0.875rem; color: #cbd5e1; margin-top: 4px; }

  /* Mapa */
  .map-wrapper {
    flex: 1; height: 100%; background-color: #0f172a; position: relative;
  }
  .map-element { width: 100%; height: 100%; outline: none; background-color: #0f172a; }

  /* Leaflet Overrides */
  .leaflet-control-zoom { border: none !important; box-shadow: 0 2px 4px rgba(0,0,0,0.3) !important; }
  .leaflet-control-zoom a {
    background-color: #1e293b !important; color: white !important;
    border-bottom: 1px solid #334155 !important;
  }
  .leaflet-control-zoom a:hover { background-color: #334155 !important; }
  
  /* Popup Customizado */
  .leaflet-popup-content-wrapper {
    background-color: #1e293b;
    color: #cbd5e1;
    border: 1px solid #475569;
    border-radius: 8px;
  }
  .leaflet-popup-tip { background-color: #1e293b; }

  .loading-overlay {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    background-color: #0f172a; z-index: 50;
  }
  .loading-overlay span { color: #60a5fa; animation: pulse 1.5s infinite; }
`;

// Ícones SVG Auxiliares
const IconSatellite: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 7 9 3 5 7l4 4" /><path d="m17 11 4 4-4 4-4-4" /><path d="m8 12 4 4 6-6-9-9Z" /><path d="m16 8 3-3" /><path d="M9 21a6 6 0 0 0-6-6" /></svg>
);
const IconGlobe: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>);
const IconInfo: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>);
const IconActivity: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>);

const IconGauge: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></svg>);
const IconClock: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>);

const loadLeaflet = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (window.L && typeof window.L.map === 'function') {
      resolve(window.L);
      return;
    }
    const existingScript = document.getElementById('leaflet-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.L));
      return;
    }
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.id = 'leaflet-script';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => setTimeout(() => window.L ? resolve(window.L) : reject(new Error('L missing')), 100);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const IssTrackerApp = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);

  const [leafletLoaded, setLeafletLoaded] = useState<boolean>(false);
  const [systemStatus, setSystemStatus] = useState<string>('Inicializando...');
  const [trajectory, setTrajectory] = useState<[number, number][]>([]);

  const { data: issData, isLoading, isError, error } = useQuery({
    queryKey: ['issPosition'],
    queryFn: fetchIssData,
    refetchInterval: 5000,
    retry: 3
  });

  useEffect(() => {
    setSystemStatus('Carregando recursos...');
    loadLeaflet().then(() => {
      setLeafletLoaded(true);
      setSystemStatus('Aguardando sinal...');
    }).catch(err => {
      console.error(err);
      setSystemStatus('Erro fatal (Map Lib)');
    });
  }, []);

  useEffect(() => {
    if (issData && issData.latitude) {
      const newPoint: [number, number] = [issData.latitude, issData.longitude];
      setTrajectory(prev => {
        const newPath = [...prev, newPoint];
        if (newPath.length > 100) return newPath.slice(-100);
        return newPath;
      });
      setSystemStatus('Rastreamento Ativo');
    }
  }, [issData]);

  // Lógica do Mapa Alterada
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;
    const L = window.L;

    if (!mapInstanceRef.current) {
      try {
        const map = L.map(mapContainerRef.current, {
          zoomControl: false,
          minZoom: 1.5,
          worldCopyJump: true,
        }).setView([0, 0], 2);

        L.control.zoom({ position: 'topright' }).addTo(map);

        // --- CAMADAS DO MAPA (Híbrido) ---

        // 1. Camada Base: Satélite
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
          maxZoom: 19,
          noWrap: false
        }).addTo(map);

        // 2. Camada de Sobreposição: Fronteiras e Nomes
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
          noWrap: false
        }).addTo(map);

        // --- ÍCONE E MARCADORES ---
        const issIcon = L.icon({
          iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
          iconSize: [50, 50],
          iconAnchor: [25, 25],
          popupAnchor: [0, -25],
          className: 'inverted-icon' // <--- AQUI: Classe CSS para inverter a cor para branco
        });

        const polyline = L.polyline([], {
          color: '#FF0000',
          weight: 3,         // Aumentei levemente a espessura
          opacity: 0.8,
          dashArray: '4, 8'
        }).addTo(map);

        const marker = L.marker([0, 0], { icon: issIcon }).addTo(map);
        marker.setOpacity(0);

        marker.bindPopup(`Carregando...`);

        mapInstanceRef.current = map;
        markerRef.current = marker;
        polylineRef.current = polyline;

      } catch (e) {
        console.error("Erro mapa:", e);
      }
    }

    if (mapInstanceRef.current && issData && issData.latitude) {
      const { latitude, longitude } = issData;
      const currentPos: [number, number] = [latitude, longitude];

      if (markerRef.current) {
        markerRef.current.setLatLng(currentPos);
        markerRef.current.setOpacity(1);

        const popupContent = `
                <div style="text-align: center;">
                  <strong style="color: #1e3a8a; font-size: 16px;">ISS (Zarya)</strong><br/>
                  <span style="font-size: 11px;">Alt: ${issData.altitudeKm?.toFixed(1)} km</span>
                </div>
            `;
        markerRef.current.getPopup().setContent(popupContent);
      }

      if (polylineRef.current) {
        polylineRef.current.setLatLngs(trajectory);
      }

      mapInstanceRef.current.panTo(currentPos);
    }

  }, [leafletLoaded, issData, trajectory]);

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
              <span className="status-text">{isError ? 'Falha na Conexão' : systemStatus}</span>
            </div>
          </div>
        </header>

        <div className="main-content">
          <aside className="sidebar">
            <h2 className="sidebar-title">Telemetria em Tempo Real</h2>
            {/* COORDENADAS */}
            <div className="data-card">
              <div className="card-header blue"><IconGlobe /><span>COORDENADAS</span></div>
              <div className="card-value">
                {issData ? (
                  <>Lat: {issData.latitude.toFixed(4)}°<br />Lon: {issData.longitude.toFixed(4)}°</>
                ) : <span style={{ opacity: 0.5 }}>Aguardando sinal...</span>}
              </div>
            </div>

            {/* VELOCIDADE ORBITAL - NOVO */}
            <div className="data-card">
              <div className="card-header green"><IconGauge /><span>VELOCIDADE</span></div>
              <div className="card-value">
                {issData ? `${Math.round(issData.velocidadeKmh).toLocaleString()} km/h` : '--'}
              </div>
              <div className="card-text">Mach ~22.5</div>
            </div>

            {/* ALTITUDE E INCLINAÇÃO - NOVO */}
            <div className="data-card">
              <div className="card-header purple"><IconActivity /><span>ÓRBITA</span></div>
              <div className="card-value">
                {issData ? (
                  <>
                    Alt: {issData.altitudeKm?.toFixed(2)} km<br />
                    Inc: {issData.inclinacaoGraus?.toFixed(2)}°
                  </>
                ) : '--'}
              </div>
            </div>

            {/* PERÍODO E EXCENTRICIDADE - NOVO */}
            <div className="data-card">
              <div className="card-header" style={{ color: '#fb923c' }}><IconClock /><span>TEMPO DE VOO</span></div>
              <div className="card-value">
                {issData ? (
                  <>
                    Período: {issData.periodoMinutos?.toFixed(1)} min<br />
                    Excen: {issData.eccentricidade?.toFixed(5)}
                  </>
                ) : '--'}
              </div>
            </div>
            <div className="data-card">
              <div className="card-header green"><IconInfo /><span>STATUS DA API</span></div>
              <div className="card-text">
                {isLoading && !issData && 'Conectando ao satélite...'}
                {isError && <span style={{ color: '#fca5a5' }}>Erro: {(error as any).message}</span>}
                {issData && 'Conexão estável. Atualização a cada 5s.'}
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