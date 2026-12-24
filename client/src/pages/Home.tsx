import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Crosshair,
  Download,
  Expand,
  Filter,
  Focus,
  Gauge,
  Grid2X2,
  HardDrive,
  Info,
  LayoutGrid,
  List,
  MapPin,
  Maximize2,
  Minus,
  Move,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Square,
  Target,
  Wifi,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";

/**
 * Watchfloor design reminder: warm graphite surfaces, smoke-blue infrastructure,
 * signal-lime only for active/connected states, asymmetrical control-room layout.
 */

type CameraRecord = {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: "online" | "attention" | "offline";
  fps: number;
  resolution: string;
  image: string;
  accent: string;
};

const STREAM_SOURCE = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

// Length of the simulated recording in seconds and how many days the archive keeps.
const duration = 98;
const ARCHIVE_DAYS = 7;

const INITIAL_CAMERAS: CameraRecord[] = [
  {
    id: "yard-01",
    name: "Hofzufahrt",
    location: "Nord · Stadtwerke",
    zone: "NORD",
    status: "online",
    fps: 30,
    resolution: "1080p",
    image: "/cameras/yard.svg",
    accent: "#C7F36B",
  },
  {
    id: "dock-02",
    name: "Depot West",
    location: "West · Tramdepot",
    zone: "WEST",
    status: "online",
    fps: 25,
    resolution: "4MP",
    image: "/cameras/depot.svg",
    accent: "#86A8BF",
  },
  {
    id: "lobby-03",
    name: "Eingangshalle",
    location: "Mitte · Bibliothek",
    zone: "MITTE",
    status: "attention",
    fps: 24,
    resolution: "1080p",
    image: "/cameras/lobby.svg",
    accent: "#E0B668",
  },
  {
    id: "roof-04",
    name: "Dachzugang",
    location: "Ost · Bürokomplex",
    zone: "OST",
    status: "online",
    fps: 30,
    resolution: "4MP",
    image: "/cameras/roof.svg",
    accent: "#9EAC9A",
  },
];

// Cameras saved before the images moved into the repo still point to the old storage paths.
function migrateImage(camera: CameraRecord, index: number): CameraRecord {
  if (!camera.image.startsWith("/manus-storage/")) return camera;
  return { ...camera, image: INITIAL_CAMERAS[index % INITIAL_CAMERAS.length].image };
}

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const MOD_KEY = isMac ? "⌘" : "Ctrl";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// 2026-12-24_14-05-09
function fileStamp(date: Date) {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}_${two(date.getHours())}-${two(date.getMinutes())}-${two(date.getSeconds())}`;
}

// Draws the scene the way the monitor shows it: same pan, tilt and zoom.
async function renderSnapshot(camera: CameraRecord, view: { x: number; y: number; zoom: number }, now: Date) {
  const image = new Image();
  image.src = camera.image;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas not available");
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.scale(view.zoom, view.zoom);
  context.translate((view.x / 100) * canvas.width, (view.y / 100) * canvas.height);
  context.drawImage(image, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
  context.restore();
  context.font = "20px monospace";
  context.fillStyle = "rgba(0, 0, 0, .55)";
  context.fillRect(0, 676, canvas.width, 44);
  context.fillStyle = "#e8efe6";
  context.fillText(`${camera.name} / ${camera.location}`, 20, 705);
  const stamp = `${now.toLocaleString("de-DE")}  ${view.zoom.toFixed(1)}x`;
  context.fillText(stamp, canvas.width - 20 - context.measureText(stamp).width, 705);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"));
}

const defaultView = { x: 0, y: 0, zoom: 1 };

function formatTime(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function StatusDot({ status, pulse = false }: { status: CameraRecord["status"]; pulse?: boolean }) {
  const color = status === "online" ? "bg-lime" : status === "attention" ? "bg-amber" : "bg-red";
  return <span className={`status-dot ${color} ${pulse ? "status-dot-pulse" : ""}`} aria-label={status} />;
}

function SectionLabel({ children, icon: Icon }: { children: React.ReactNode; icon?: typeof Activity }) {
  return (
    <div className="section-label">
      {Icon ? <Icon size={13} strokeWidth={2.2} /> : null}
      <span>{children}</span>
    </div>
  );
}

function MiniButton({
  label,
  children,
  onClick,
  active = false,
  disabled = false,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`icon-button ${active ? "icon-button-active" : ""} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

function Home() {
  const [cameras, setCameras] = useState<CameraRecord[]>(() => {
    try {
      const saved = localStorage.getItem("watchfloor-cameras");
      return saved ? (JSON.parse(saved) as CameraRecord[]).map(migrateImage) : INITIAL_CAMERAS;
    } catch {
      return INITIAL_CAMERAS;
    }
  });
  const [activeId, setActiveId] = useState("yard-01");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | CameraRecord["status"]>("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [clock, setClock] = useState(new Date());
  const [ptz, setPtz] = useState(defaultView);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(true);
  const [currentTime, setCurrentTime] = useState(36);
  const [daysBack, setDaysBack] = useState(0);
  const [inPoint, setInPoint] = useState(18);
  const [outPoint, setOutPoint] = useState(74);
  const [lastAction, setLastAction] = useState("Stream verbunden");
  const videoRef = useRef<HTMLVideoElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const activeCamera = cameras.find((camera) => camera.id === activeId) ?? cameras[0];

  const visibleCameras = useMemo(() => {
    return cameras.filter((camera) => {
      const matchesSearch = `${camera.name} ${camera.location} ${camera.zone}`.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "all" || camera.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [cameras, filter, search]);

  useEffect(() => {
    localStorage.setItem("watchfloor-cameras", JSON.stringify(cameras));
  }, [cameras]);

  useEffect(() => {
    const interval = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setPtz(defaultView);
    setCurrentTime(36);
    setIsPlaying(true);
    setLastAction(`${activeCamera?.name ?? "Kamera"} übernommen`);
  }, [activeId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [isPlaying, activeId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isPlaying) {
        setCurrentTime((time) => (time >= duration ? 0 : time + 1));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const updatePtz = (key: "x" | "y" | "zoom", delta: number) => {
    setPtz((current) => {
      const next = { ...current, [key]: current[key] + delta };
      if (key === "x") next.x = Math.max(-18, Math.min(18, next.x));
      if (key === "y") next.y = Math.max(-12, Math.min(12, next.y));
      if (key === "zoom") next.zoom = Math.max(1, Math.min(4, next.zoom));
      return next;
    });
    setLastAction(key === "zoom" ? `Zoom ${Math.max(1, Math.min(4, ptz.zoom + delta)).toFixed(1)}×` : "PTZ-Position aktualisiert");
  };

  const resetCamera = () => {
    setPtz(defaultView);
    setLastAction("Kameraposition zurückgesetzt");
    toast.success("Kamera auf Referenzposition gesetzt");
  };

  const selectCamera = (camera: CameraRecord) => {
    setActiveId(camera.id);
    setIsEditOpen(false);
  };

  const addCamera = () => {
    if (!newName.trim() || !newLocation.trim()) {
      toast.error("Name und Standort werden benötigt");
      return;
    }
    const id = `custom-${Date.now()}`;
    const newCamera: CameraRecord = {
      id,
      name: newName.trim(),
      location: newLocation.trim(),
      zone: "NEU",
      status: "online",
      fps: 25,
      resolution: "1080p",
      image: [
        "/cameras/depot.svg",
        "/cameras/lobby.svg",
        "/cameras/roof.svg",
        "/cameras/yard.svg",
      ][cameras.length % 4],
      accent: "#C7F36B",
    };
    setCameras((current) => [...current, newCamera]);
    setActiveId(id);
    setNewName("");
    setNewLocation("");
    setIsAddOpen(false);
    toast.success(`${newCamera.name} wurde zur Leitstelle hinzugefügt`);
  };

  const saveCameraEdit = () => {
    if (!activeCamera) return;
    setCameras((current) => current.map((camera) => camera.id === activeCamera.id ? { ...camera, name: newName || camera.name, location: newLocation || camera.location } : camera));
    setIsEditOpen(false);
    setLastAction("Kameradaten gespeichert");
    toast.success("Kameradaten aktualisiert");
  };

  const captureSnapshot = async () => {
    if (!activeCamera) return;
    const now = new Date();
    try {
      download(await renderSnapshot(activeCamera, ptz, now), `${activeCamera.id}_${fileStamp(now)}.png`);
      setLastAction("Screenshot gespeichert");
      toast.success("Screenshot als PNG gespeichert");
    } catch {
      toast.error("Screenshot konnte nicht erstellt werden");
    }
  };

  const exportClip = () => {
    if (!activeCamera) return;
    const { id, name, location } = activeCamera;
    const clip = { camera: { id, name, location }, in: formatTime(inPoint), out: formatTime(outPoint), lengthSeconds: Math.round(outPoint - inPoint) };
    download(new Blob([JSON.stringify(clip, null, 2)], { type: "application/json" }), `${id}_clip_${fileStamp(new Date())}.json`);
    setLastAction(`Clip-Daten ${formatTime(outPoint - inPoint)} gespeichert`);
    toast.success("Clip-Daten als JSON gespeichert");
  };

  // No dependency list: the handler always sees the current camera, view and markers.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isAddOpen) return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && (key === "s" || key === "e")) {
        event.preventDefault();
        if (event.repeat) return;
        if (key === "s") void captureSnapshot();
        else exportClip();
        return;
      }
      const typing = event.target instanceof HTMLElement && event.target.closest("input:not([type=range]), textarea");
      if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (key === "w") updatePtz("y", -3);
      if (key === "s") updatePtz("y", 3);
      if (key === "a") updatePtz("x", -3);
      if (key === "d") updatePtz("x", 3);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const togglePlayback = () => {
    setIsPlaying((playing) => !playing);
    setLastAction(isPlaying ? "Wiedergabe pausiert" : "Wiedergabe fortgesetzt");
  };

  const scrub = (value: number) => {
    setCurrentTime(value);
    if (videoRef.current) videoRef.current.currentTime = value;
  };

  const reviewDate = new Date(clock);
  reviewDate.setDate(reviewDate.getDate() - daysBack);
  const reviewDateLabel = reviewDate.toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  const changeDay = (next: number) => {
    setDaysBack(next);
    scrub(0);
    setLastAction(next === 0 ? "Aufzeichnung von heute" : `Aufzeichnung von vor ${next} ${next === 1 ? "Tag" : "Tagen"}`);
  };

  const clipLength = Math.max(0, outPoint - inPoint);

  return (
    <main className="watchfloor-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <img src="/logo.svg" alt="" />
          </div>
          <div>
            <div className="brand-name">WATCHFLOOR</div>
            <div className="brand-subline">CONTROL ROOM / 01</div>
          </div>
        </div>
        <div className="topbar-meta">
          <div className="connection-state"><span className="live-indicator" />SYSTEM NOMINAL</div>
          <div className="topbar-divider" />
          <div className="operator-block"><span>OPERATOR</span><strong>PK</strong></div>
        </div>
      </header>

      <div className="workspace">
        <aside className="camera-rail">
          <div className="rail-heading">
            <div>
              <SectionLabel icon={LayoutGrid}>CAMERAS</SectionLabel>
              <div className="rail-count"><strong>{cameras.length.toString().padStart(2, "0")}</strong><span>REGISTERED</span></div>
            </div>
            <MiniButton label="Kamera hinzufügen" onClick={() => setIsAddOpen(true)}><Plus size={16} /></MiniButton>
          </div>

          <div className="camera-tools">
            <label className="search-field">
              <Search size={14} />
              <input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kamera suchen" aria-label="Kamera suchen" />
              <kbd>/</kbd>
            </label>
            <div className="filter-row">
              <button type="button" className={`filter-trigger ${filter !== "all" ? "filter-trigger-active" : ""}`} onClick={() => setFilter(filter === "all" ? "online" : filter === "online" ? "attention" : "all")}>
                <Filter size={12} /> {filter === "all" ? "Alle" : filter === "online" ? "Online" : "Hinweis"}<ChevronDown size={12} />
              </button>
              <div className="view-toggle" aria-label="Ansicht wählen">
                <button type="button" className={viewMode === "list" ? "view-toggle-active" : ""} onClick={() => setViewMode("list")} aria-label="Listenansicht"><List size={14} /></button>
                <button type="button" className={viewMode === "grid" ? "view-toggle-active" : ""} onClick={() => setViewMode("grid")} aria-label="Rasteransicht"><Grid2X2 size={14} /></button>
              </div>
            </div>
          </div>

          <div className={`camera-list ${viewMode === "grid" ? "camera-list-grid" : ""}`}>
            {visibleCameras.map((camera, index) => (
              <button type="button" key={camera.id} className={`camera-item ${camera.id === activeId ? "camera-item-active" : ""}`} onClick={() => selectCamera(camera)}>
                <div className="camera-thumbnail" style={{ backgroundImage: `url(${camera.image})` }}>
                  <div className="thumbnail-scanline" />
                  <span className={`camera-index ${camera.id === activeId ? "camera-index-active" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                  <span className="thumbnail-live"><StatusDot status={camera.status} pulse={camera.status === "online"} /> LIVE</span>
                </div>
                <div className="camera-item-info">
                  <div className="camera-item-title"><span>{camera.name}</span><ChevronRight size={14} /></div>
                  <div className="camera-item-location"><MapPin size={11} />{camera.location}</div>
                  <div className="camera-item-meta"><span>{camera.resolution}</span><span>{camera.fps} FPS</span><span className={`item-state item-state-${camera.status}`}>{camera.status === "online" ? "OK" : "CHECK"}</span></div>
                </div>
              </button>
            ))}
            {visibleCameras.length === 0 ? <div className="empty-cameras"><Search size={18} /><span>Keine Kamera gefunden</span></div> : null}
          </div>

          <button type="button" className="add-camera-button" onClick={() => setIsAddOpen(true)}><Plus size={15} /><span>Neue Kamera registrieren</span></button>

          <div className="rail-footer">
            <div className="storage-meter"><div className="storage-heading"><span><HardDrive size={13} /> LOCAL ARCHIVE</span><strong>68%</strong></div><div className="meter-track"><span style={{ width: "68%" }} /></div><div className="storage-foot"><span>21.6 GB / 32 GB</span><span>7 DAYS</span></div></div>
            <div className="rail-footer-row"><span>Last sync</span><strong>00:42 ago</strong></div>
          </div>
        </aside>

        <section className="main-stage">
          <div className="stage-heading">
            <div className="stage-heading-left">
              <div className="eyebrow"><span>LIVE MONITOR</span><span className="eyebrow-slash">/</span><span>CAM-{activeCamera?.id.slice(-2) ?? "01"}</span></div>
              <h1>{activeCamera?.name ?? "Kamera"}</h1>
              <div className="location-line"><MapPin size={13} />{activeCamera?.location}<span className="location-separator">•</span><span className="status-copy"><StatusDot status={activeCamera?.status ?? "online"} pulse />{activeCamera?.status === "online" ? "Signal stable" : "Attention required"}</span></div>
            </div>
            <div className="stage-actions">
              <div className="timestamp-block"><span>LOCAL TIME</span><strong>{clock.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</strong><small>{clock.toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()}</small></div>
              <MiniButton label="Vollbild" onClick={() => document.documentElement.requestFullscreen?.()}><Maximize2 size={16} /></MiniButton>
            </div>
          </div>

          <div className="monitor-frame">
            <div className="monitor-topbar"><div className="monitor-title"><span className="monitor-rec-dot"><Circle size={8} fill="currentColor" /></span>{isRecording ? "REC" : "STANDBY"}<span className="monitor-divider" />{activeCamera?.id.toUpperCase()}<span className="monitor-divider" />H.264 / {activeCamera?.fps} FPS</div><div className="monitor-top-right"><span>NO AUDIO</span><span className="monitor-divider" /><span>1080 × 1920</span></div></div>
            <div className="video-stage" style={{ "--camera-accent": activeCamera?.accent ?? "#C7F36B" } as React.CSSProperties}>
              <div className="video-grid-overlay" />
              <img className="camera-image" src={activeCamera?.image} alt={`${activeCamera?.name} Überwachungsansicht`} style={{ transform: `scale(${ptz.zoom}) translate(${ptz.x}%, ${ptz.y}%)` }} />
              <video ref={videoRef} className="camera-video" src={STREAM_SOURCE} poster={activeCamera?.image} muted playsInline loop aria-label="Simulierter Videostream" />
              <div className="video-vignette" />
              <div className="video-readout video-readout-top"><span>CAM-{activeCamera?.id.slice(-2) ?? "01"}</span><span>{clock.toLocaleDateString("de-DE")} {clock.toLocaleTimeString("de-DE")}</span></div>
              <div className="video-readout video-readout-bottom"><span>WFLR / SECURE FEED</span><span>{ptz.zoom.toFixed(1)}×</span></div>
              <div className="crosshair" aria-hidden="true"><span /><span /><i /></div>
              <div className="focus-guard"><Focus size={13} /><span>PTZ LINK ACTIVE</span></div>
              {!isPlaying ? <div className="paused-overlay"><Pause size={21} /><span>STREAM PAUSED</span></div> : null}
              <div className="monitor-corner monitor-corner-tl" /><div className="monitor-corner monitor-corner-tr" /><div className="monitor-corner monitor-corner-bl" /><div className="monitor-corner monitor-corner-br" />
            </div>
            <div className="monitor-footer"><div className="monitor-footer-left"><span className="footer-key"><Clock3 size={12} /> {reviewDateLabel}</span><span className="footer-key"><Gauge size={12} /> {activeCamera?.fps} FPS</span><span className="footer-key"><Wifi size={12} /> 18.4 Mbps</span></div><div className="monitor-footer-right"><span className="signal-bars"><i /><i /><i /><i /></span><span>98% SIGNAL</span></div></div>
          </div>

          <div className="timeline-panel">
            <div className="timeline-heading"><SectionLabel icon={Archive}>REVIEW TIMELINE</SectionLabel><div className="timeline-date"><button type="button" aria-label="Vorheriger Tag" title="Vorheriger Tag" disabled={daysBack >= ARCHIVE_DAYS - 1} onClick={() => changeDay(daysBack + 1)}><ChevronLeft size={14} /></button><strong>{reviewDateLabel}</strong><button type="button" aria-label="Nächster Tag" title="Nächster Tag" disabled={daysBack === 0} onClick={() => changeDay(daysBack - 1)}><ChevronRight size={14} /></button></div><div className="timeline-heading-actions"><button type="button" onClick={() => setCurrentTime(Math.max(0, currentTime - 10))}>−10s</button><button type="button" onClick={() => setCurrentTime(Math.min(duration, currentTime + 10))}>+10s</button></div></div>
            <div className="timeline-ruler">{[0, 0.25, 0.5, 0.75, 1].map((part) => <span key={part}>{formatTime(duration * part)}</span>)}</div>
            <div className="timeline-track-wrap"><div className="timeline-markers"><i style={{ left: "18%" }} /><i style={{ left: "39%" }} /><i style={{ left: "71%" }} /><i style={{ left: "84%" }} /></div><input className="timeline-range" type="range" min="0" max={duration} step="1" value={currentTime} onChange={(event) => scrub(Number(event.target.value))} aria-label="Videoposition" /><div className="timeline-progress" style={{ width: `${(currentTime / duration) * 100}%` }} /><div className="timeline-thumb" style={{ left: `${(currentTime / duration) * 100}%` }} /></div>
            <div className="timeline-controls"><div className="play-controls"><MiniButton label="Zum Anfang" onClick={() => scrub(0)}><RotateCcw size={14} /></MiniButton><button type="button" className="play-button" onClick={togglePlayback}>{isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}</button><MiniButton label="Zum Ende" onClick={() => scrub(duration)}><Expand size={14} /></MiniButton><span className="timecode"><strong>{formatTime(currentTime)}</strong> / {formatTime(duration)}</span></div><div className="timeline-status"><span className="marker-key"><i className="marker-dot marker-dot-lime" />ACTIVITY</span><span className="marker-key"><i className="marker-dot marker-dot-amber" />MARKER</span><span>PLAYBACK · 1×</span></div></div>
          </div>
        </section>

        <aside className="control-rack">
          <div className="rack-header"><div><SectionLabel icon={SlidersHorizontal}>OPERATOR RACK</SectionLabel><div className="rack-title">Camera control</div></div><span className="rack-code">PTZ–{activeCamera?.id.slice(-2)}</span></div>

          <section className="rack-section ptz-section"><div className="rack-section-heading"><span>PTZ ORIENTATION</span><span className="mono-value">X {ptz.x > 0 ? "+" : ""}{ptz.x}° · Y {ptz.y > 0 ? "+" : ""}{ptz.y}°</span></div><div className="ptz-pad"><div className="ptz-ring" /><button type="button" className="ptz-control ptz-up" onClick={() => updatePtz("y", -3)} aria-label="Tilt nach oben"><ArrowUp size={17} /></button><button type="button" className="ptz-control ptz-right" onClick={() => updatePtz("x", 3)} aria-label="Pan nach rechts"><ArrowRight size={17} /></button><button type="button" className="ptz-control ptz-down" onClick={() => updatePtz("y", 3)} aria-label="Tilt nach unten"><ArrowDown size={17} /></button><button type="button" className="ptz-control ptz-left" onClick={() => updatePtz("x", -3)} aria-label="Pan nach links"><ArrowLeft size={17} /></button><button type="button" className="ptz-center" onClick={resetCamera} aria-label="Position zurücksetzen"><Crosshair size={16} /></button></div><div className="ptz-key-hint"><span><Move size={12} /> Aim with keys</span><kbd>W A S D</kbd></div></section>

          <section className="rack-section zoom-section"><div className="rack-section-heading"><span>OPTICAL ZOOM</span><strong className="zoom-value">{ptz.zoom.toFixed(1)}×</strong></div><div className="zoom-control"><MiniButton label="Zoom out" onClick={() => updatePtz("zoom", -0.5)} disabled={ptz.zoom <= 1}><ZoomOut size={15} /></MiniButton><input type="range" min="1" max="4" step="0.5" value={ptz.zoom} onChange={(event) => setPtz((current) => ({ ...current, zoom: Number(event.target.value) }))} aria-label="Zoomstufe" /><MiniButton label="Zoom in" onClick={() => updatePtz("zoom", 0.5)} disabled={ptz.zoom >= 4}><ZoomIn size={15} /></MiniButton></div><div className="zoom-scale"><span>1×</span><span>2×</span><span>3×</span><span>4×</span></div></section>

          <section className="rack-section record-section"><div className="rack-section-heading"><span>STREAM STATE</span><span className={`state-badge ${isRecording ? "state-badge-live" : ""}`}><span />{isRecording ? "RECORDING" : "STANDBY"}</span></div><div className="record-controls"><button type="button" className={`record-toggle ${isRecording ? "record-toggle-active" : ""}`} onClick={() => { setIsRecording((recording) => !recording); setLastAction(isRecording ? "Aufnahme gestoppt" : "Aufnahme gestartet"); }}><span className="record-toggle-dot" />{isRecording ? "Stop recording" : "Start recording"}</button><span className="record-duration">00:24:18</span></div></section>

          <section className="rack-section clip-section"><div className="rack-section-heading"><span>CLIP EDITOR</span><button type="button" className="text-action" onClick={() => { setInPoint(0); setOutPoint(duration); toast.info("Clip-Markierungen zurückgesetzt"); }}>RESET</button></div><div className="clip-range"><div className="clip-range-fill" style={{ left: `${(inPoint / duration) * 100}%`, right: `${100 - (outPoint / duration) * 100}%` }} /><span className="clip-handle clip-handle-left" style={{ left: `${(inPoint / duration) * 100}%` }} /><span className="clip-handle clip-handle-right" style={{ left: `${(outPoint / duration) * 100}%` }} /><input type="range" min="0" max={duration - 1} value={inPoint} onChange={(event) => setInPoint(Math.min(Number(event.target.value), outPoint - 1))} aria-label="Clip Anfang" /><input type="range" min="1" max={duration} value={outPoint} onChange={(event) => setOutPoint(Math.max(Number(event.target.value), inPoint + 1))} aria-label="Clip Ende" /></div><div className="clip-times"><div><span>IN</span><strong>{formatTime(inPoint)}</strong></div><div className="clip-duration"><span>DURATION</span><strong>{formatTime(clipLength)}</strong></div><div className="clip-time-out"><span>OUT</span><strong>{formatTime(outPoint)}</strong></div></div><button type="button" className="export-button" onClick={exportClip}><Download size={14} /> Export clip data <span>{MOD_KEY} E</span></button></section>

          <section className="rack-section details-section"><div className="rack-section-heading"><span>CAMERA DETAILS</span><button type="button" className="text-action" onClick={() => { setNewName(activeCamera?.name ?? ""); setNewLocation(activeCamera?.location ?? ""); setIsEditOpen((open) => !open); }}>EDIT</button></div>{isEditOpen ? <div className="edit-fields"><input value={newName} onChange={(event) => setNewName(event.target.value)} aria-label="Kameraname" placeholder="Kameraname" /><input value={newLocation} onChange={(event) => setNewLocation(event.target.value)} aria-label="Standort" placeholder="Standort" /><button type="button" onClick={saveCameraEdit}><Check size={13} /> Save changes</button></div> : <div className="detail-grid"><div><span>CAMERA ID</span><strong>{activeCamera?.id.toUpperCase()}</strong></div><div><span>RESOLUTION</span><strong>{activeCamera?.resolution}</strong></div><div><span>LATENCY</span><strong>84 ms</strong></div><div><span>STORAGE</span><strong>7 DAYS</strong></div></div>}</section>

          <div className="rack-bottom-actions"><button type="button" onClick={captureSnapshot}><Camera size={15} /><span>Screenshot</span><kbd>{MOD_KEY} S</kbd></button><button type="button" onClick={() => toast.info("Kamera ist bereits mit dem Leitstellenarchiv verknüpft")}><Info size={15} /><span>Feed details</span><ChevronRight size={14} /></button></div>
        </aside>
      </div>

      <footer className="statusbar"><div className="statusbar-left"><span><Radio size={12} /> ACTIVE SESSION</span><i /><span>{cameras.filter((camera) => camera.status === "online").length} OF {cameras.length} CAMERAS ONLINE</span><i /><span>LOCAL STORAGE ENABLED</span></div><div className="statusbar-right"><span className="last-action"><Activity size={12} />{lastAction}</span><span>BUILD 0.8.4</span></div></footer>

      {isAddOpen ? <div className="modal-backdrop" role="presentation" onMouseDown={() => setIsAddOpen(false)}><div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="add-camera-title" onMouseDown={(event) => event.stopPropagation()}><div className="modal-header"><div><SectionLabel icon={Plus}>CAMERA REGISTRY</SectionLabel><h2 id="add-camera-title">Neue Kamera registrieren</h2><p>Füge einen weiteren Ort zur lokalen Leitstelle hinzu.</p></div><MiniButton label="Dialog schließen" onClick={() => setIsAddOpen(false)}><X size={16} /></MiniButton></div><div className="modal-form"><label><span>Kameraname</span><input autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="z. B. Tiefgarage Nord" /></label><label><span>Standort / Bereich</span><input value={newLocation} onChange={(event) => setNewLocation(event.target.value)} placeholder="z. B. Nord · Parkhaus" /></label></div><div className="modal-footer"><button type="button" className="secondary-button" onClick={() => setIsAddOpen(false)}>Abbrechen</button><button type="button" className="primary-button" onClick={addCamera}><Plus size={15} /> Kamera registrieren</button></div></div></div> : null}
    </main>
  );
}

export default Home;
