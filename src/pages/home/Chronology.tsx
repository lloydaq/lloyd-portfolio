import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from '../../components/Icons';
import { certifications, education, volunteering } from '../../content/resume';
import { catalogue, shortDate, type WorkId } from '../../content/site';

interface Milestone {
  when: string;
  title: string;
  detail: string;
  work?: WorkId;
}

function milestones(): Milestone[] {
  const [be, pu, sslc] = education;
  const vr = certifications[0]!;
  const aivibex = volunteering[0]!;
  const start = (id: WorkId, title: string, detail: string): Milestone => ({
    when: shortDate(catalogue[id].first),
    title,
    detail,
    work: id,
  });
  return [
    { when: 'School', title: sslc!.title, detail: `${sslc!.school}, ${sslc!.detail}` },
    { when: 'Pre-university', title: pu!.title, detail: `${pu!.school}, ${pu!.detail}` },
    { when: 'Now, until 2028', title: 'BE in AI and ML', detail: `${be!.school}. ${be!.detail.split(' · ')[0]}` },
    { when: 'At MITE', title: `Helped run ${aivibex.title}`, detail: aivibex.role! },
    { when: vr.when.split(',')[0]!, title: vr.name, detail: `${vr.issuer}. ${vr.detail}` },
    start('tnd', 'TND begins', 'First commit. v1.0.0 followed on 19 October.'),
    start('datasentry', 'DataSentry begins', 'First commit.'),
    start('campussignal', 'CampusSignal begins', 'First commit.'),
    start('flowcast', 'FlowCast begins', 'First commit. v1.0.0 has a public demo.'),
    start('inkshift', 'Inkshift begins', 'First commit. v0.1.0 is on npm.'),
    start('scamuraii', 'Scamuraii begins', 'First commit, with Om Patkar.'),
    {
      when: '5–6 Dec 2026',
      title: 'ForgeX 2026: top 10',
      detail: 'Scamuraii, of 25 shortlisted teams of two. Run by Pace Wisdom.',
      work: 'scamuraii',
    },
  ];
}

export function Chronology() {
  const track = useRef<HTMLOListElement>(null);
  // The latest first, so the row opens on the work and not on school.
  const items = milestones().reverse();
  const last = items.length - 1;
  const [ends, setEnds] = useState({ start: true, end: false });
  /**
   * The row scrolls by itself, or the page moves it (chronology.css): then it is no scroller. Says
   * which milestone it is at, and goes to another, either way.
   */
  const row = () => {
    const el = track.current!;
    const byPage = getComputedStyle(el).overflowX !== 'auto';
    const box = el.closest('section')!.getBoundingClientRect();
    const long = byPage ? box.height - innerHeight : el.scrollWidth - el.clientWidth;
    const at = byPage ? -box.top : el.scrollLeft;
    const each = byPage ? long / last : el.children[1]!.getBoundingClientRect().width;
    return {
      at: at / each,
      start: at < 4,
      end: at > long - 4,
      go: (to: number) => {
        const left = Math.max(0, Math.min(to * each, long));
        if (byPage) window.scrollBy({ top: left - at, behavior: 'smooth' });
        else el.scrollTo({ left });
      },
    };
  };
  const onScroll = () => {
    const { start, end } = row();
    setEnds((was) => (was.start === start && was.end === end ? was : { start, end }));
  };
  useEffect(() => {
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });
  const step = (dir: 1 | -1) => {
    const { at, go } = row();
    go(Math.round(at) + dir);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.target !== track.current) return;
    const { key } = event;
    if (key === 'ArrowRight' || key === 'ArrowLeft') step(key === 'ArrowRight' ? 1 : -1);
    else if (key === 'Home' || key === 'End') row().go(key === 'Home' ? 0 : items.length);
    else return;
    event.preventDefault();
  };
  return (
    <section id="about" className="chronology" aria-labelledby="chronology-h">
      <div className="chronology__stage">
        <div className="section-head slab slab--ink">
          <h2 id="chronology-h">Chronology</h2>
          <div className="chronology__steps">
            <button type="button" className="tool" aria-label="Later" aria-disabled={ends.start} onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <button type="button" className="tool" aria-label="Earlier" aria-disabled={ends.end} onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        {/* Focusable, so the keyboard can move it: arrows, Home and End. */}
        <ol
          ref={track}
          className="track"
          tabIndex={0}
          aria-label="Milestones, latest first"
          style={{ '--last': last } as CSSProperties}
          onScroll={onScroll}
          onKeyDown={onKey}
        >
          {items.map((m, i) => (
            <li key={m.title} className="track__item" data-art={m.work} style={{ '--i': i } as CSSProperties}>
              <p className="track__when title">{m.when}</p>
              <h3>{m.title}</h3>
              <p>{m.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
