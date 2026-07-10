// app/Dashboard.js
'use client';

import { useState, useMemo } from 'react';
import { suggestedPairings, suggestedAddOns } from '../lib/suggest';
import { TopBar, Ribbon } from './components/Chrome';
import Home from './components/Home';

const CAT_COLOR = {
  'A La Carte': 'var(--indigo)', 'Add Ons': 'var(--orchid)', 'Cold': 'var(--teal)',
  'Cold Beverage': 'var(--teal)', 'Cold Food': 'var(--teal-ink)', 'Frozen': 'var(--indigo)',
  'Goodies': 'var(--gold)', 'Hot': 'var(--coral)', 'Hot Beverage': 'var(--coral)',
  'Hot Food': 'var(--coral)', 'Modifier': 'var(--charcoal)',
};
const catColor = (c) => CAT_COLOR[c] || 'var(--indigo)';

export default function Dashboard({ services, mode }) {
  const [view, setView] = useState('home');       // 'home' | 'explore'
  const [selected, setSelected] = useState(null);  // service id -> detail overlay
  const [drawer, setDrawer] = useState(false);

  const [cats, setCats] = useState(new Set());
  const [attrs, setAttrs] = useState(new Set());
  const [regions, setRegions] = useState(new Set());
  const [staff, setStaff] = useState(new Set());
  const [intens, setIntens] = useState(new Set());
  const [q, setQ] = useState('');
  const [basket, setBasket] = useState([]);

  const active = useMemo(() => services.filter((s) => s.status === 'Active'), [services]);

  const filters = { cats, attrs, regions, staff, intens, q };

  const facetCounts = useMemo(() => {
    const count = (key, val) =>
      active.filter((s) => matches(s, filters, key)).filter((s) => {
        if (key === 'cats') return s.category === val;
        if (key === 'attrs') return (s.attrs || []).includes(val);
        if (key === 'regions') return s.regional === val;
        if (key === 'staff') return s.staff === val;
        if (key === 'intens') return s.intensity === val;
        return false;
      }).length;
    const uniq = (fn) => Array.from(new Set(active.flatMap(fn).filter(Boolean))).sort();
    return {
      cats: uniq((s) => [s.category]).map((v) => [v, count('cats', v)]),
      attrs: uniq((s) => s.attrs || []).map((v) => [v, count('attrs', v)]),
      regions: uniq((s) => [s.regional]).map((v) => [v, count('regions', v)]),
      staff: uniq((s) => [s.staff]).map((v) => [v, count('staff', v)]),
      intens: ['Low', 'Medium', 'High'].map((v) => [v, count('intens', v)]),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, cats, attrs, regions, staff, intens, q]);

  const filtered = useMemo(
    () => active.filter((s) => matches(s, filters)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, cats, attrs, regions, staff, intens, q]
  );

  const toggle = (setter, set, val) => {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    setter(next);
  };
  const resetAll = () => { setCats(new Set()); setAttrs(new Set()); setRegions(new Set()); setStaff(new Set()); setIntens(new Set()); setQ(''); };
  const anyFilter = cats.size || attrs.size || regions.size || staff.size || intens.size || q;

  const inBasket = (id) => basket.includes(id);
  const toggleBasket = (id) => setBasket((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));

  const goHome = () => { setSelected(null); setView('home'); };
  const goExplore = () => { setSelected(null); setView('explore'); };
  const openService = (id) => { setSelected(id); setView('explore'); };

  const current = selected ? services.find((s) => s.id === selected) : null;

  return (
    <>
      <TopBar
        mode={mode}
        view={drawer ? 'build' : view}
        basketCount={basket.length}
        onHome={goHome}
        onExplore={goExplore}
        onBuild={() => setDrawer(true)}
      />

      {view === 'home' ? (
        <div className="page">
          <Home
            services={services}
            basketCount={basket.length}
            onExplore={goExplore}
            onExploreWith={() => goExplore()}
            onBuild={() => setDrawer(true)}
            onOpen={openService}
          />
        </div>
      ) : (
        <div className="shell">
          <aside className="rail">
            <div className="rail-note">Pick any combination. Choices within a group widen your results — nothing drops to zero.</div>
            <Facet label="Category" opts={facetCounts.cats} on={cats} onToggle={(v) => toggle(setCats, cats, v)} />
            <Facet label="Strategic Attribute" opts={facetCounts.attrs} on={attrs} onToggle={(v) => toggle(setAttrs, attrs, v)} />
            <Facet label="Region" opts={facetCounts.regions} on={regions} onToggle={(v) => toggle(setRegions, regions, v)} />
            <Facet label="Staffing" opts={facetCounts.staff} on={staff} onToggle={(v) => toggle(setStaff, staff, v)} />
            <Facet label="Inferred Complexity" opts={facetCounts.intens} on={intens} onToggle={(v) => toggle(setIntens, intens, v)} note="Inferred from staffing, pre-supply tier, and crate footprint. Not a CAL price." />
            {anyFilter ? <button className="reset" onClick={resetAll}>Clear all filters</button> : null}
          </aside>

          <main className="main">
            {current ? (
              <Detail s={current} all={active} onBack={() => setSelected(null)} onOpen={openService} inBasket={inBasket} toggleBasket={toggleBasket} />
            ) : (
              <>
                <div className="resbar">
                  <span className="count">{filtered.length}</span>
                  <span className="lbl">{filtered.length === 1 ? 'service' : 'services'}{anyFilter ? ' match your filters' : ' in the catalogue'}</span>
                  <input className="search" placeholder="Search services…" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>
                <div className="grid">
                  {filtered.map((s) => (
                    <button key={s.id} className="card" onClick={() => setSelected(s.id)}>
                      <div className="accentbar" style={{ background: catColor(s.category) }} />
                      <div className="pad">
                        <div className="cat">{s.category}{s.subcategory ? ` · ${s.subcategory}` : ''}</div>
                        <div className="nm">{s.name}</div>
                        <div className="row">
                          {s.staff ? <span className="tag">{s.staff}</span> : null}
                          {s.intensity ? <span className={`intensity ${s.intensity}`}>{s.intensity}</span> : null}
                          {s.flavors.length > 1 ? <span className="tag flav">{s.flavors.length} flavors</span> : null}
                          {s.regional ? <span className="tag">{s.regional}</span> : null}
                        </div>
                      </div>
                    </button>
                  ))}
                  {filtered.length === 0 ? <div className="empty">No services match this combination. Try removing a filter.</div> : null}
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {drawer ? (
        <BasketDrawer services={services} basket={basket} onClose={() => setDrawer(false)} onRemove={(id) => setBasket((b) => b.filter((x) => x !== id))} onClear={() => setBasket([])} onOpen={(id) => { setDrawer(false); openService(id); }} />
      ) : null}

      <div className="footer-ribbon-wrap"><Ribbon /></div>
    </>
  );
}

// OR within a facet, AND across facets. skipKey lets a facet ignore its own selection for counts.
function matches(s, f, skipKey) {
  if (skipKey !== 'cats' && f.cats.size && !f.cats.has(s.category)) return false;
  if (skipKey !== 'attrs' && f.attrs.size && ![...f.attrs].some((a) => (s.attrs || []).includes(a))) return false;
  if (skipKey !== 'regions' && f.regions.size && !f.regions.has(s.regional)) return false;
  if (skipKey !== 'staff' && f.staff.size && !f.staff.has(s.staff)) return false;
  if (skipKey !== 'intens' && f.intens.size && !f.intens.has(s.intensity)) return false;
  if (skipKey !== 'q' && f.q) {
    const hay = `${s.name} ${s.category} ${s.subcategory} ${(s.attrs || []).join(' ')} ${s.flavors.map((x) => x.name).join(' ')}`.toLowerCase();
    if (!hay.includes(f.q.toLowerCase())) return false;
  }
  return true;
}

function Facet({ label, opts, on, onToggle, note }) {
  if (!opts.length) return null;
  return (
    <div className="facet">
      <span className="eyebrow">{label}</span>
      <div>
        {opts.map(([val, n]) => (
          <button key={val} className={`chip ${on.has(val) ? 'on' : ''}`} onClick={() => onToggle(val)}>
            {val} <span className="n">{n}</span>
          </button>
        ))}
      </div>
      {note ? <div className="inferred-note">{note}</div> : null}
    </div>
  );
}

function Detail({ s, all, onBack, onOpen, inBasket, toggleBasket }) {
  const pairings = suggestedPairings(s, all);
  const addOns = suggestedAddOns(s, all);
  const priceParts = [s.pricing.d2, s.pricing.d3, s.pricing.d4].filter((v) => v && v !== 'n/a');

  return (
    <div className="detail">
      <button className="back" onClick={onBack}>← Back to results</button>
      <span className="eyebrow">{s.category}{s.subcategory ? ` · ${s.subcategory}` : ''}</span>
      <hr className="rule-teal" />
      <h2 className="disp-lg">{s.name}</h2>
      <div className="meta">
        {s.staff ? <span className="tag">{s.staff}</span> : null}
        {s.intensity ? <span className={`intensity ${s.intensity}`}>{s.intensity} intensity</span> : null}
        {s.tier ? <span className="tag">{s.tier}</span> : null}
        {s.regional ? <span className="tag">{s.regional}</span> : null}
        {s.exclusivity && s.exclusivity !== 'None' ? <span className="tag flav">{s.exclusivity}</span> : null}
      </div>

      <div className="section">
        <button className={`add-btn ${inBasket(s.id) ? 'in' : ''}`} onClick={() => toggleBasket(s.id)}>
          {inBasket(s.id) ? '✓ In your suggestions' : '+ Add to suggestions'}
        </button>
      </div>

      <div className="section">
        <h4 className="sub">Service Documentation</h4>
        {s.psmLink ? (
          <div>
            <a className="psm" href={s.psmLink} target="_blank" rel="noreferrer">Open latest PSM →</a>
            {s.psmStatus ? <span className="psm-date">Status: {s.psmStatus}</span> : null}
          </div>
        ) : (
          <div><span className="psm disabled">No PSM linked</span>{s.psmStatus ? <span className="psm-date">{s.psmStatus}</span> : null}</div>
        )}
      </div>

      <div className="section">
        <h4 className="sub">At a Glance</h4>
        <dl className="kv">
          {s.id ? (<><dt>Service ID</dt><dd>{s.id}</dd></>) : null}
          {s.psTier ? (<><dt>Pre-supply tier</dt><dd>{s.psTier}</dd></>) : null}
          {s.crate ? (<><dt>Crate footprint</dt><dd>{s.crate}</dd></>) : null}
          {priceParts.length ? (<><dt>Day-tier rates</dt><dd>{[s.pricing.d2 && `2-day ${s.pricing.d2}`, s.pricing.d3 && `3-day ${s.pricing.d3}`, s.pricing.d4 && `4-day ${s.pricing.d4}`].filter(Boolean).join('  ·  ')}</dd></>) : null}
          {s.attrs.length ? (<><dt>Strategic attributes</dt><dd>{s.attrs.join(', ')}</dd></>) : null}
        </dl>
      </div>

      {s.flavors.length ? (
        <div className="section">
          <h4 className="sub">Flavors &amp; Enhancements ({s.flavors.length})</h4>
          <div className="flavor-list">
            {s.flavors.map((f, i) => (
              <span key={i} className="flavor-item">
                {f.name}
                {f.psmLink ? <a href={f.psmLink} target="_blank" rel="noreferrer">PSM</a> : null}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {pairings.length ? (
        <div className="section">
          <h4 className="sub">Suggested Pairings</h4>
          <div className="sugg-grid">
            {pairings.map((p) => (
              <button key={p.id} className="sugg" onClick={() => onOpen(p.id)}>
                <div className="accentbar" style={{ background: catColor(p.category) }} />
                <div className="spad"><div className="nm">{p.name}</div><div className="cat">{p.category}</div></div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {addOns.length ? (
        <div className="section">
          <h4 className="sub">Suggested Add-Ons</h4>
          <div className="sugg-grid">
            {addOns.map((p) => (
              <button key={p.id} className="sugg" onClick={() => onOpen(p.id)}>
                <div className="accentbar" style={{ background: catColor(p.category) }} />
                <div className="spad"><div className="nm">{p.name}</div><div className="cat">{p.category}</div></div>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function BasketDrawer({ services, basket, onClose, onRemove, onClear, onOpen }) {
  const items = basket.map((id) => services.find((s) => s.id === id)).filter(Boolean);
  const exportText = () => {
    const lines = items.map((s) => `• ${s.name}${s.category ? ` (${s.category})` : ''}${s.psmLink ? ` — PSM: ${s.psmLink}` : ''}`);
    navigator.clipboard?.writeText(`CAL Suggested Services\n\n${lines.join('\n')}`);
  };
  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <div className="drawer" role="dialog" aria-label="Your suggestions">
        <div className="drawer-head">
          <h3>Your Suggestions</h3>
          <button onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty">Pick a few services and add them here to build a set you can present together.</div>
          ) : (
            items.map((s) => (
              <div key={s.id} className="basket-item">
                <button className="basket-open" onClick={() => onOpen(s.id)}>
                  <div className="nm">{s.name}</div>
                  <div className="cat">{s.category}</div>
                </button>
                <button className="rm" onClick={() => onRemove(s.id)} aria-label={`Remove ${s.name}`}>×</button>
              </div>
            ))
          )}
        </div>
        {items.length ? (
          <div className="drawer-foot">
            <button className="export-btn" onClick={exportText}>Copy list to clipboard</button>
            <button className="reset" style={{ marginTop: 12 }} onClick={onClear}>Clear all</button>
          </div>
        ) : null}
      </div>
    </>
  );
}
