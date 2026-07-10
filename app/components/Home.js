// app/components/Home.js
'use client';

const CAT_COLOR = {
  'A La Carte': 'var(--indigo)', 'Add Ons': 'var(--orchid)', 'Cold': 'var(--teal)',
  'Cold Beverage': 'var(--teal)', 'Cold Food': 'var(--teal-ink)', 'Frozen': 'var(--indigo)',
  'Goodies': 'var(--gold)', 'Hot': 'var(--coral)', 'Hot Beverage': 'var(--coral)',
  'Hot Food': 'var(--coral)', 'Modifier': 'var(--charcoal)',
};
const catColor = (c) => CAT_COLOR[c] || 'var(--indigo)';

// Order the menu the way someone reading a menu expects it.
const MENU_ORDER = [
  'Hot Food', 'Cold Food', 'A La Carte', 'Frozen',
  'Hot Beverage', 'Cold Beverage', 'Hot', 'Cold',
  'Goodies', 'Add Ons', 'Modifier',
];

export default function Home({ services, onExplore, onExploreWith, onBuild, onOpen, basketCount }) {
  const active = services.filter((s) => s.status === 'Active');

  // group by category for the full menu
  const byCat = {};
  for (const s of active) (byCat[s.category] ||= []).push(s);
  const cats = MENU_ORDER.filter((c) => byCat[c]).concat(
    Object.keys(byCat).filter((c) => !MENU_ORDER.includes(c)).sort()
  );

  return (
    <div className="home">
      {/* Welcome band */}
      <section className="welcome">
        <span className="eyebrow">Welcome</span>
        <hr className="rule-teal" />
        <h1 className="display welcome-h">The CAL Service Explorer</h1>
        <p className="welcome-lede">
          Browse the full Crêpes à Latte menu, explore services by what they do for an
          activation, and pull together a set of suggestions to present to a client — all in one place.
        </p>
        <p className="welcome-who">
          Crêpes à Latte is a 100% employee-owned, female-led experiential hospitality partner.
          Since 2001 we&apos;ve combined creativity, operational excellence, and contagious
          kindness to turn hospitality into a tool for engagement and brand impact.
        </p>
      </section>

      {/* Action entry points */}
      <section className="actions">
        <button className="action" onClick={onExplore} style={{ '--a': 'var(--indigo)' }}>
          <span className="action-bar" />
          <span className="action-h">Explore Services</span>
          <span className="action-d">Filter the full catalogue by category, region, staffing, and more.</span>
          <span className="action-go">Open explorer →</span>
        </button>

        <button className="action" onClick={() => onExploreWith('attrs')} style={{ '--a': 'var(--magenta)' }}>
          <span className="action-bar" />
          <span className="action-h">By Strategic Attribute</span>
          <span className="action-d">Find services by what they deliver — wellness, showpiece, comfort, and more.</span>
          <span className="action-go">Browse attributes →</span>
        </button>

        <button className="action" onClick={() => onExploreWith('intens')} style={{ '--a': 'var(--gold)' }}>
          <span className="action-bar" />
          <span className="action-h">By Inferred Complexity</span>
          <span className="action-d">Sort by relative resource intensity. Inferred from staffing, pre-supply, and crate footprint — not a price.</span>
          <span className="action-go">Browse complexity →</span>
        </button>

        <button className="action" onClick={onBuild} style={{ '--a': 'var(--teal-ink)' }}>
          <span className="action-bar" />
          <span className="action-h">Build Suggestions{basketCount ? ` (${basketCount})` : ''}</span>
          <span className="action-d">Collect a few services into a set you can present together and copy out.</span>
          <span className="action-go">Open builder →</span>
        </button>
      </section>

      {/* Full menu by category */}
      <section className="menu">
        <span className="eyebrow">The Full Menu</span>
        <hr className="rule-teal" />
        {cats.map((cat) => (
          <div key={cat} className="menu-group">
            <div className="menu-cat-head">
              <span className="menu-cat-dot" style={{ background: catColor(cat) }} />
              <h3 className="menu-cat-name">{cat}</h3>
              <span className="menu-cat-count">{byCat[cat].length}</span>
            </div>
            <div className="menu-items">
              {byCat[cat]
                .slice()
                .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
                .map((s) => (
                  <button key={s.id} className="menu-item" onClick={() => onOpen(s.id)}>
                    <span className="mi-name">{s.name}</span>
                    <span className="mi-meta">
                      {s.flavors.length > 1 ? `${s.flavors.length} flavors` : (s.subcategory || '')}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
