import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type MouseEvent } from 'react';
import { homeSections, RESUME_PAGE } from '../content/site';
import { Disc, Search, Still, Waves } from './Icons';
import { celebrate, createKonamiReader } from './konami';
import { createKeyReader, focusSection, isTyping, run, shortcutsOff } from './keyShortcuts';
import { setSiteMotionReduced, useReducedMotion, useSiteMotionReduced } from './motionPref';
import { applyTheme, readStoredTheme, systemTheme, useTheme } from './theme';
import { switchTheme } from './themeSwitch';

type PaletteType = ComponentType<{ initial: string; onClose: (went?: string) => void }>;
const loadPalette = () => import('./Palette').then((m) => m.Palette as PaletteType);

/** The sections worth a place in the bar; the palette lists every one. */
const inBar = homeSections.filter((s) => ['projects', 'about', 'engineering', 'contact'].includes(s.id));

export function Header({ base }: { base: '' | '/' }) {
  const theme = useTheme();
  const still = useSiteMotionReduced();
  /** Already still because the system asks for it, whatever the switch says. */
  const allStill = useReducedMotion();
  const [Palette, setPalette] = useState<PaletteType | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  /** What was typed while the palette's code was still on its way; null when it is not. */
  const typed = useRef<string | null>(null);

  const warm = () => void loadPalette().catch(() => undefined);
  const openPalette = () => {
    typed.current ??= '';
    void loadPalette().then(
      (C) => {
        setPalette(() => C);
        setOpen(true);
      },
      () => (typed.current = null),
    );
  };

  // Open, with the keyboard in its field: keys are nobody's to hold back any more.
  useLayoutEffect(() => {
    if (open) typed.current = null;
  }, [open]);

  // Follow the system theme until the visitor picks one.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!query) return;
    const onChange = () => {
      if (!readStoredTheme()) applyTheme(systemTheme(), false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Single-key shortcuts, "g then a letter", and the old cheat code.
  useEffect(() => {
    const press = createKeyReader();
    const konami = createKonamiReader();
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openPalette();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      if (typed.current !== null) {
        // The palette is opening: this belongs in its field, not to a shortcut or a link.
        if (event.key.length === 1) typed.current += event.key;
        if (event.key.length === 1 || event.key === 'Enter') event.preventDefault();
        return;
      }
      if (shortcutsOff()) return;
      if (konami(event.key)) celebrate();
      const action = press(event.key, performance.now());
      if (!action) return;
      event.preventDefault();
      if (action.type === 'palette') openPalette();
      else run(action);
    };
    document.addEventListener('keydown', onKey);
    // Links to the terminal, from before it became the palette, still open it.
    if (window.location.hash === '#terminal') openPalette();
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Ink bleed from the click point; a keyboard press (detail 0) spreads from the button.
  const toggleTheme = (event: MouseEvent<HTMLButtonElement>) =>
    switchTheme(event.currentTarget, event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY });

  // The bar is dark for as long as it lies on the cover, or on a scene that is dark from edge to edge.
  const [overCover, setOverCover] = useState(base === '');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const under = new Set<Element>();
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) under.add(target);
          else under.delete(target);
        }
        setOverCover(under.size > 0);
      },
      { rootMargin: '-4% 0px -95% 0px' },
    );
    // The scenes come with the frame after this one. Practice and Chronology are dark only while they are held.
    const frame = requestAnimationFrame(() => {
      const held = [...document.querySelectorAll('.practice__stage, .chronology .section-head')].filter((e) => getComputedStyle(e.closest('section')!.firstElementChild!).position === 'sticky');
      for (const e of [...document.querySelectorAll('.cover__extent, .evidence'), ...held]) seen.observe(e);
    });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [allStill]);

  return (
    <>
      <header className="site-header glass" data-over-cover={overCover || undefined}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <a className="site-header__name" href={base === '' ? '#top' : '/'} aria-label="LD: Lloyd Dsouza, home">
          LD
        </a>
        <nav className="site-nav" aria-label="Main">
          <ul>
            {inBar.map((s) => (
              <li key={s.id}>
                <a href={`${base}#${s.id}`}>{s.label}</a>
              </li>
            ))}
            <li>
              <a href={RESUME_PAGE}>Résumé</a>
            </li>
          </ul>
        </nav>
        <div className="site-tools">
          <button
            ref={opener}
            type="button"
            className="tool tool--palette"
            aria-haspopup="dialog"
            onClick={openPalette}
            onPointerEnter={warm}
            onFocus={warm}
          >
            <Search />
            <span className="tool__wide">Find anything</span>
            <span className="tool__narrow">Menu</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
          <button
            type="button"
            className="tool motion-toggle"
            onClick={() => setSiteMotionReduced(!still)}
            aria-pressed={allStill}
            aria-label="Reduce motion"
            title={allStill && !still ? 'Your system already asks for reduced motion' : still ? 'Motion reduced: press to allow it again' : 'Reduce motion'}
          >
            {allStill ? <Still /> : <Waves />}
            <span className="motion-toggle__word">Motion</span>
          </button>
          <button
            type="button"
            className="tool theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to day theme' : 'Switch to night theme'}
          >
            <Disc />
            {/* Both words are in the page's HTML, and the theme picks one, so neither shows wrong. */}
            <span className="theme-toggle__word" aria-hidden="true">
              <span className="by-day">Night</span>
              <span className="by-night">Day</span>
            </span>
          </button>
        </div>
      </header>
      {Palette && open && (
        <Palette
          initial={typed.current ?? ''}
          onClose={(went) => {
            setOpen(false);
            if (went) focusSection(went);
            else opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
