// app/components/Chrome.js
'use client';

export function Ribbon() {
  return (
    <div className="ribbon" aria-hidden="true">
      <span className="c1" /><span className="c2" /><span className="c3" />
      <span className="c4" /><span className="c5" /><span className="c6" /><span className="c7" />
    </div>
  );
}

export function TopBar({ mode, view, onHome, onExplore, onBuild, basketCount }) {
  return (
    <div className="topbar">
      <button className="brand" onClick={onHome} aria-label="Home">
        <span className="logo-box">Crêpes<br />à Latte<small>Experiential Hospitality</small></span>
      </button>
      <div className="divider" />
      <div className="title">Services Explorer</div>
      <nav className="topnav">
        <button className={`navlink ${view === 'home' ? 'on' : ''}`} onClick={onHome}>Menu</button>
        <button className={`navlink ${view === 'explore' ? 'on' : ''}`} onClick={onExplore}>Explore</button>
        <button className={`navlink ${view === 'build' ? 'on' : ''}`} onClick={onBuild}>
          Build Suggestions{basketCount ? <span className="navbadge">{basketCount}</span> : null}
        </button>
      </nav>
      <span className={`mode-pill ${mode === 'live' ? 'live' : ''}`}>
        {mode === 'live' ? 'Live · Smartsheet' : 'Snapshot'}
      </span>
    </div>
  );
}
