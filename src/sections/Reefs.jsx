import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Reveal, RichText } from '../atoms';

const content = {
  en: {
    num: "04", kicker: "Reefs", title: ["Things I've ", { em: "washed ashore." }],
    filters: ["All", "Live", "In progress", "Collab"],
    open: "Open",
    projects: [
      { id: 1, title: "Tech Store",     desc: "E-commerce mini-project — product grid, cart, checkout. Built hand-in-hand with a classmate.", tags: ["HTML", "CSS", "JS"], type: "Live · collab", thumb: "ocean",  href: "https://github.com/OdaIT/Mini-Projeto_Tiago_Danilo" },
      { id: 2, title: "Digital Menu",   desc: "A restaurant menu flow with categories, filters and a mobile-first layout.",                   tags: ["JS", "Flexbox"],     type: "Live",          thumb: "sand",   href: "https://github.com/OdaIT/Restaurante" },
      { id: 3, title: "Café App",       desc: "Final project — a React app for specialty coffee shops. Ordering, loyalty, and a touch of ritual.", tags: ["React", "Tailwind"], type: "In progress",  thumb: "sunset", href: "https://github.com/TimacDev/Grounds", wip: true },
      { id: 4, title: "This Portfolio", desc: "Rebuilt in React — a coastline for a navbar, waves between sections, and Baleal at the top.",       tags: ["React", "CSS"],      type: "Live",          thumb: "ocean",  href: "https://github.com/TimacDev/Portfolio-Evolved" }
    ]
  },
  pt: {
    num: "04", kicker: "Recifes", title: ["Coisas que ", { em: "deram à costa." }],
    filters: ["Todos", "Em linha", "Em curso", "Colab"],
    open: "Abrir",
    projects: [
      { id: 1, title: "Tech Store",       desc: "Mini-projeto de e-commerce — grelha, carrinho, checkout. Feito a quatro mãos com um colega.",           tags: ["HTML", "CSS", "JS"], type: "Em linha · colab", thumb: "ocean",  href: "https://github.com/OdaIT/Mini-Projeto_Tiago_Danilo" },
      { id: 2, title: "Menu Digital",     desc: "Menu de restaurante com categorias, filtros e layout mobile-first.",                                     tags: ["JS", "Flexbox"],     type: "Em linha",         thumb: "sand",   href: "https://github.com/OdaIT/Restaurante" },
      { id: 3, title: "Café App",         desc: "Projeto final — app em React para cafetarias de especialidade. Pedidos, fidelização, e um toque de ritual.", tags: ["React", "Tailwind"], type: "Em curso",         thumb: "sunset", href: "https://github.com/TimacDev/Grounds", wip: true },
      { id: 4, title: "Este Portefólio",  desc: "Reconstruído em React — uma costa por navbar, ondas entre secções, e o Baleal no topo.",                  tags: ["React", "CSS"],      type: "Em linha",         thumb: "ocean",  href: "https://github.com/TimacDev/Portfolio-Evolved" }
    ]
  }
};

const WIPE_MS = 450;  // keep in step with .reef-cell.leaving in styles.css
const GLIDE_MS = 450;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A card mounted after the first filter click is coming back: it wipes in instead of fading in.
function ReefCell({ id, delay, filtered, leaving, children }) {
  const [returning] = useState(filtered);
  return (
    <div data-id={id} className={"reef-cell" + (leaving ? " leaving" : returning ? " returning" : "")}>
      <Reveal delay={delay} instant={filtered}>{children}</Reveal>
    </div>
  );
}

export default function Reefs({ lang }) {
  const t = content[lang];
  // Store the index, not the label, so the selection survives a language switch. 0 = "All".
  const [filter, setFilter] = useState(0);
  const [filtered, setFiltered] = useState(false); // has any filter been clicked yet?
  const wanted = t.projects
    .filter(p => filter === 0 || p.type.toLowerCase().includes(t.filters[filter].toLowerCase()))
    .map(p => p.id);

  // The grid follows the filter in steps: unwanted cards wipe out, then the rest glide
  // into place while returning cards wipe in. `shown` is what is in the grid right now.
  const [shown, setShown] = useState(wanted);
  const [leaving, setLeaving] = useState([]);
  const grid = useRef(null);
  const before = useRef(null); // card positions just before `shown` changes

  function rememberPositions() {
    before.current = new Map([...grid.current.children].map(el => [el.dataset.id, el.getBoundingClientRect()]));
  }

  // Glide cards from their old position to the new one.
  useLayoutEffect(() => {
    if (!before.current) return;
    for (const el of grid.current.children) {
      el.getAnimations().forEach(a => { if (a.id === "glide") a.cancel(); });
      const from = before.current.get(el.dataset.id);
      if (!from || reducedMotion()) continue;
      const to = el.getBoundingClientRect();
      const x = from.left - to.left, y = from.top - to.top;
      if (!x && !y) continue;
      el.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
        { id: "glide", duration: GLIDE_MS, easing: "ease-in-out" }
      );
    }
    before.current = null;
  }, [shown]);

  // Pick the next step. A click during a wipe waits for it to finish, then uses the latest filter.
  useLayoutEffect(() => {
    if (leaving.length) return;
    const out = shown.filter(id => !wanted.includes(id));
    if (out.length) setLeaving(out);
    else if (wanted.length !== shown.length) { rememberPositions(); setShown(wanted); }
  }, [filter, shown, leaving]);

  useEffect(() => {
    if (!leaving.length) return;
    const timer = setTimeout(() => {
      rememberPositions();
      setShown(ids => ids.filter(id => !leaving.includes(id)));
      setLeaving([]);
    }, reducedMotion() ? 0 : WIPE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  return (
    <section id="reefs" className="sec" data-screen-label="04 Reefs">
      <Reveal>
        <div className="sec-head">
          <div>
            <div className="kicker"><span className="num">{t.num}</span><span>/ {t.kicker}</span></div>
            <h2><RichText tokens={t.title} /></h2>
          </div>
          <div className="reef-bar">
            {t.filters.map((f, i) => (
              <button key={i} className={i === filter ? "on" : ""} onClick={() => { setFilter(i); setFiltered(true); }}>{f}</button>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="reefs" ref={grid}>
        {t.projects.filter(p => shown.includes(p.id)).map((p, i) => (
          <ReefCell key={p.id} id={p.id} delay={i * 80} filtered={filtered} leaving={leaving.includes(p.id)}>
            <a className="reef" href={p.href} target="_blank" rel="noreferrer">
              <div className={"thumb " + p.thumb}>
                <div className="stripe-ph" />
                <span className="proj-label">{p.title.toLowerCase().replace(/\s+/g, "-")}.jpg</span>
              </div>
              <div className="body">
                <div className="tagline-row">
                  <span>{p.type}</span>
                  {p.wip && <span className="wip">● WIP</span>}
                </div>
                <h3>{p.title}</h3>
                <p className="desc">{p.desc}</p>
                <div className="foot">
                  <div className="stack">
                    {p.tags.map(tg => <span key={tg}>{tg}</span>)}
                  </div>
                  <span className="open">{t.open} →</span>
                </div>
              </div>
            </a>
          </ReefCell>
        ))}
      </div>
    </section>
  );
}
