import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Archive, Bell, Bookmark, Camera, ChevronDown, Circle, Download, Eye, FastForward,
  Filter, Gauge, Grid2X2, HardDrive, LayoutGrid, MapPin, Maximize, Menu, Minus,
  Pause, Play, Plus, Radio, RotateCcw, Search, Settings, ShieldCheck, SkipBack,
  SkipForward, SlidersHorizontal, Square, Sun, Volume2, X, ZoomIn, ZoomOut
} from 'lucide-react'
import './styles.css'

const cameraNames = [
  ['CAM-01', 'Nordzufahrt', 'Außenbereich'], ['CAM-02', 'Haupteingang', 'Gebäude A'],
  ['CAM-03', 'Lobby', 'Gebäude A'], ['CAM-04', 'Parkdeck Ebene 1', 'Parkhaus'],
  ['CAM-05', 'Parkdeck Ebene 2', 'Parkhaus'], ['CAM-06', 'Warenannahme', 'Logistik'],
  ['CAM-07', 'Innenhof Ost', 'Außenbereich'], ['CAM-08', 'Innenhof West', 'Außenbereich'],
  ['CAM-09', 'Serverraum Vorraum', 'Gebäude B'], ['CAM-10', 'Flur Nord', 'Gebäude B'],
  ['CAM-11', 'Flur Süd', 'Gebäude B'], ['CAM-12', 'Treppenhaus', 'Gebäude B'],
  ['CAM-13', 'Südtor', 'Außenbereich'], ['CAM-14', 'Besucherparkplatz', 'Außenbereich'],
  ['CAM-15', 'Werkstatt', 'Logistik'], ['CAM-16', 'Lagerhalle', 'Logistik'],
  ['CAM-17', 'Technikraum', 'Gebäude C'], ['CAM-18', 'Dachzugang', 'Gebäude C'],
  ['CAM-19', 'Kantine', 'Gebäude C'], ['CAM-20', 'Westzufahrt', 'Außenbereich']
]

const scenes = [
  'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1517142089942-ba376ce32a2e?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=1600&q=85'
]

const formatClock = (value) => {
  const total = Math.max(0, Math.floor(value))
  const hours = String(Math.floor(total / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

function App() {
  const [selectedId, setSelectedId] = useState(0)
  const [activeTab, setActiveTab] = useState('monitor')
  const [playing, setPlaying] = useState(true)
  const [position, setPosition] = useState(472)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [filter, setFilter] = useState('Alle Kameras')
  const [search, setSearch] = useState('')
  const [archive, setArchive] = useState(() => JSON.parse(localStorage.getItem('sentinel-archive') || '[]'))
  const [toast, setToast] = useState('')
  const [layout, setLayout] = useState('focus')

  const selected = cameraNames[selectedId]
  const filteredCameras = useMemo(() => cameraNames.filter(([id, name, area]) =>
    (filter === 'Alle Kameras' || area === filter) && `${id} ${name}`.toLowerCase().includes(search.toLowerCase())
  ), [filter, search])

  useEffect(() => {
    if (!playing) return undefined
    const timer = setInterval(() => setPosition((current) => current >= 86400 ? 0 : current + 1), 1000)
    return () => clearInterval(timer)
  }, [playing])

  useEffect(() => {
    localStorage.setItem('sentinel-archive', JSON.stringify(archive))
  }, [archive])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const selectCamera = (id) => {
    const next = cameraNames.findIndex(([cameraId]) => cameraId === id)
    setSelectedId(next)
    setPosition(472 + next * 19)
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const seek = (amount) => setPosition((current) => Math.min(86400, Math.max(0, current + amount)))
  const saveRecording = () => {
    const item = { id: Date.now(), camera: selected[0], name: selected[1], time: formatClock(position), date: '28. Aug 2026', duration: '00:30', scene: scenes[selectedId % scenes.length] }
    setArchive((items) => [item, ...items])
    setToast(`${selected[0]} wurde im Archiv gespeichert`)
  }
  const move = (x, y) => setPan((current) => ({ x: Math.max(-12, Math.min(12, current.x + x)), y: Math.max(-8, Math.min(8, current.y + y)) }))

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><ShieldCheck size={19} /></div><div><strong>SENTINEL</strong><span>SECURITY OPERATIONS</span></div></div>
        <div className="site-context"><MapPin size={15} /><span>WERK NORD · LEITSTELLE 01</span><ChevronDown size={15} /></div>
        <div className="top-actions"><span className="system-state"><Circle size={8} fill="currentColor" /> SYSTEME NORMAL</span><button className="icon-button" title="Einstellungen"><Settings size={18} /></button><div className="operator"><div className="avatar">MK</div><span>M. Keller</span><ChevronDown size={14} /></div></div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="side-nav"><button className={activeTab === 'monitor' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab('monitor')}><LayoutGrid size={18} /><span>Live-Monitor</span><b>20</b></button><button className={activeTab === 'archive' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab('archive')}><Archive size={18} /><span>Aufnahmen</span><b>{archive.length}</b></button><button className="nav-item"><Bell size={18} /><span>Ereignisse</span><b className="alert-count">3</b></button></div>
          <div className="camera-list-head"><span>KAMERAS</span><button className="tiny-button" title="Kameraansicht wechseln"><Grid2X2 size={15} /></button></div>
          <div className="camera-tools"><div className="search-box"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kamera suchen" /></div><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Alle Kameras</option><option>Außenbereich</option><option>Gebäude A</option><option>Gebäude B</option><option>Gebäude C</option><option>Parkhaus</option><option>Logistik</option></select></div>
          <div className="camera-list">{filteredCameras.map(([id, name, area], index) => <button key={id} className={id === selected[0] ? 'camera-row selected' : 'camera-row'} onClick={() => selectCamera(id)}><span className="camera-status"><Circle size={8} fill="currentColor" /></span><span className="camera-number">{id}</span><span className="camera-name"><strong>{name}</strong><small>{area}</small></span><span className="signal"><Radio size={13} /></span></button>)}</div>
          <div className="storage-card"><div className="storage-title"><HardDrive size={15} /><span>LOKALER SPEICHER</span><strong>68%</strong></div><div className="storage-bar"><i /></div><small>Aufbewahrung: 14 Tage</small></div>
        </aside>

        <main className="main-content">
          {activeTab === 'archive' ? <ArchiveView archive={archive} onClose={() => setActiveTab('monitor')} /> : <>
            <div className="content-heading"><div><div className="eyebrow"><span className="live-dot" /> LIVE-MONITORING</div><h1>Übersicht</h1></div><div className="heading-actions"><button className={layout === 'focus' ? 'view-toggle active' : 'view-toggle'} onClick={() => setLayout('focus')}><Maximize size={16} /> Fokus</button><button className={layout === 'grid' ? 'view-toggle active' : 'view-toggle'} onClick={() => setLayout('grid')}><Grid2X2 size={16} /> Raster</button></div></div>
            <div className={layout === 'grid' ? 'monitor-grid grid-layout' : 'monitor-grid'}>
              <section className="viewer-panel"><div className="viewer-topline"><div><span className="camera-live"><Circle size={8} fill="currentColor" /> LIVE</span><h2>{selected[1]} <span>{selected[0]}</span></h2></div><div className="viewer-meta"><span><Eye size={14} /> 1080p</span><span><Gauge size={14} /> 25 FPS</span><button className="icon-button dark" title="Vollbild"><Maximize size={17} /></button></div></div><div className="video-frame"><div className="scene-image" style={{ backgroundImage: `url(${scenes[selectedId % scenes.length]})`, transform: `scale(${zoom}) translate(${pan.x}%, ${pan.y}%)` }} /><div className="scanline" /><div className="video-overlay"><span>CAM {selected[0].replace('CAM-', '')} · {selected[1].toUpperCase()}</span><span>{formatClock(position)} CET</span></div><div className="privacy-label"><ShieldCheck size={13} /> AUFZEICHNUNG AKTIV</div></div><div className="timeline"><div className="timeline-head"><span>28. AUG 2026</span><span>00:00</span><span>12:00</span><span>24:00</span></div><input type="range" min="0" max="86400" value={position} onChange={(event) => { setPosition(Number(event.target.value)); setPlaying(false) }} /><div className="timeline-events"><i style={{ left: '22%' }} /><i style={{ left: '47%' }} /><i style={{ left: '72%' }} /></div><div className="timeline-time"><span>{formatClock(position)}</span><span>24:00:00</span></div></div><div className="playback-controls"><button className="control-button" title="Zum Anfang" onClick={() => setPosition(0)}><SkipBack size={18} /></button><button className="control-button" title="15 Sekunden zurück" onClick={() => seek(-15)}><RotateCcw size={17} /><small>15</small></button><button className="play-button" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button><button className="control-button" title="15 Sekunden vor" onClick={() => seek(15)}><FastForward size={17} /><small>15</small></button><button className="control-button" title="Zum Ende" onClick={() => setPosition(86400)}><SkipForward size={18} /></button><div className="control-divider" /><button className="control-button" title="Ton an/aus"><Volume2 size={18} /></button><button className="save-button" onClick={saveRecording}><Bookmark size={16} /> Aufnahme sichern</button></div></section>
              <aside className="control-panel"><div className="panel-heading"><div><span className="eyebrow">KAMERA STEUERUNG</span><h3>{selected[0]}</h3></div><button className="icon-button" title="Steuerung schließen"><Menu size={18} /></button></div><div className="control-section"><label>PTZ POSITION</label><div className="ptz-control"><button onClick={() => move(0, -2)}><ChevronDown size={18} className="up-icon" /></button><button onClick={() => move(-2, 0)}><ChevronDown size={18} className="left-icon" /></button><div className="ptz-center"><Circle size={12} fill="currentColor" /></div><button onClick={() => move(2, 0)}><ChevronDown size={18} className="right-icon" /></button><button onClick={() => move(0, 2)}><ChevronDown size={18} className="down-icon" /></button></div><div className="ptz-readout"><span>PAN {pan.x > 0 ? '+' : ''}{pan.x}°</span><span>TILT {pan.y > 0 ? '+' : ''}{pan.y}°</span></div></div><div className="control-section zoom-section"><label>OPTISCHER ZOOM <strong>{zoom.toFixed(1)}x</strong></label><div className="zoom-controls"><button onClick={() => setZoom((value) => Math.max(1, Number((value - 0.1).toFixed(1))))}><Minus size={17} /></button><input type="range" min="1" max="2.5" step="0.1" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><button onClick={() => setZoom((value) => Math.min(2.5, Number((value + 0.1).toFixed(1))))}><Plus size={17} /></button></div></div><div className="control-section"><label>BILDOPTIMIERUNG</label><div className="setting-row"><span><Sun size={15} /> Helligkeit</span><input type="range" defaultValue="62" /></div><div className="setting-row"><span><SlidersHorizontal size={15} /> Kontrast</span><input type="range" defaultValue="54" /></div></div><div className="camera-info"><div><span>STANDORT</span><strong>{selected[1]}</strong></div><div><span>STATUS</span><strong className="text-green">Verbunden</strong></div><div><span>LETZTES SIGNAL</span><strong>gerade eben</strong></div></div></aside>
            </div>
            <div className="bottom-strip"><div className="strip-title"><span className="eyebrow">AKTIVE ÜBERSICHT</span><strong>Alle Streams</strong></div>{cameraNames.slice(0, 5).map(([id, name], index) => <button key={id} className={index === selectedId ? 'mini-feed selected' : 'mini-feed'} onClick={() => selectCamera(id)}><img src={scenes[index % scenes.length]} alt="" /><span><i />{id}</span><small>{name}</small></button>)}<button className="more-cameras" onClick={() => setLayout('grid')}>+ 15 weitere <ChevronDown size={15} /></button></div>
          </>}
        </main>
      </div>
      {toast && <div className="toast"><Bookmark size={16} /> {toast}<button onClick={() => setActiveTab('archive')}><Archive size={14} /> Archiv öffnen</button><button className="toast-close" onClick={() => setToast('')}><X size={15} /></button></div>}
    </div>
  )
}

function ArchiveView({ archive, onClose }) {
  return <div className="archive-view"><div className="content-heading"><div><div className="eyebrow"><Archive size={14} /> LOKALES ARCHIV</div><h1>Gesicherte Aufnahmen</h1></div><button className="view-toggle" onClick={onClose}><Camera size={16} /> Live-Monitor</button></div>{archive.length === 0 ? <div className="empty-state"><Archive size={34} /><h2>Noch keine Aufnahmen gesichert</h2><p>Markiere einen Zeitpunkt im Live-Monitor und speichere ihn hier für die spätere Durchsicht.</p></div> : <div className="archive-grid">{archive.map((item) => <article className="archive-item" key={item.id}><img src={item.scene} alt="" /><div className="archive-item-body"><div><span className="camera-live"><Circle size={7} fill="currentColor" /> AUFNAHME</span><strong>{item.camera} · {item.name}</strong></div><span className="archive-date">{item.date} · {item.time} CET</span><div className="archive-actions"><button><Play size={14} /> Abspielen</button><button title="Download"><Download size={14} /></button></div></div></article>)}</div>}</div>
}

createRoot(document.getElementById('root')).render(<App />)
