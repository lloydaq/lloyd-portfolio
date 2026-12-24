import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { education } from '../content/resume';
import { projects } from '../content/showcase';
import {
  availability,
  catalogue,
  homeSections,
  profile,
  RESUME_FULL_PAGE,
  RESUME_PAGE,
  RESUME_PDF,
  shortDate,
  skills,
  type WorkId,
} from '../content/site';
import { projectSummaryText } from '../content/summary';
import { Close } from './Icons';
import { goTo, setShortcutsOff, shortcutsOff } from './keyShortcuts';
import { setSiteMotionReduced, useSiteMotionReduced } from './motionPref';
import { useTheme } from './theme';
import { switchTheme } from './themeSwitch';
import { writeText } from './useCopy';
import '../styles/palette.css';

interface Command {
  id: string;
  group: string;
  label: string;
  /** What it does or says, shown while the command is the active one. */
  about: string;
  /** Other words that find it: the old terminal's commands, mostly. */
  words?: string;
  /** What is written about it, for a search that no name or keyword answers. */
  prose?: string;
  keys?: string;
  /** Only listed once something has been typed. */
  quiet?: boolean;
  /** The work it opens, whose colour marks its description. */
  art?: WorkId;
  /** The section of this page it goes to: the keyboard goes there too. */
  to?: string;
  /** Runs it. Returning text keeps the palette open and says it. */
  run: () => string | void | Promise<string>;
}

const follow = (url: string) => () => {
  window.location.href = url;
};
const newTab = (url: string, name: string) => () => {
  window.open(url, '_blank', 'noopener');
  return `Opening ${name} in a new tab.`;
};

/**
 * Every word typed must start a word of the command, so "open flow" finds FlowCast. A command
 * found by its name or keywords comes before one found by what is written about it, and the
 * groups stay whole, so the arrow keys follow what the eye sees.
 */
function find(commands: Command[], query: string): Command[] {
  const typed = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  const holds = (text: string) => typed.every((w) => w.test(text.toLowerCase()));
  const named = commands.filter((c) => holds(`${c.label} ${c.words ?? ''} ${c.group}`));
  const groups = [...new Set([...named, ...commands].map((c) => c.group))];
  return groups.flatMap((g) => [
    ...named.filter((c) => c.group === g),
    ...commands.filter((c) => c.group === g && !named.includes(c) && holds(`${c.label} ${c.words ?? ''} ${c.group} ${c.prose ?? ''}`)),
  ]);
}

/**
 * The command palette: the site's old terminal and its phone menu in one place. An ARIA
 * combobox whose list is always open: focus stays in the field, arrow keys move the active
 * option, Enter runs it. A native modal <dialog> keeps focus in and closes on Escape.
 */
export function Palette({ initial = '', onClose }: { initial?: string; onClose: (went?: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const uid = useId();
  const theme = useTheme();
  const still = useSiteMotionReduced();
  const [query, setQuery] = useState(initial);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState('');
  const [keysOff, setKeysOff] = useState(shortcutsOff);
  /** On a touch screen the menu shows whole: the keyboard waits until the field is tapped. */
  const [canType, setCanType] = useState(() => !window.matchMedia?.('(pointer: coarse)').matches);
  const went = useRef<string | undefined>(undefined);

  const commands = useMemo<Command[]>(() => {
    const toggle = () => document.querySelector<HTMLElement>('.theme-toggle');
    return [
      ...homeSections.map((s) => ({
        id: `go-${s.id}`,
        group: 'Go to',
        label: s.label,
        about: `The ${s.label.toLowerCase()} section of the home page.`,
        words: { projects: 'projects ls list work', about: 'journey timeline history', engineering: 'skills stack', contact: 'hire availability' }[s.id],
        keys: `g ${s.key}`,
        to: s.id,
        run: () => goTo(s.id),
      })),
      ...projects.map((p) => ({
        id: `open-${p.id}`,
        group: 'Works',
        label: p.title,
        about: `${p.tagline}. ${catalogue[p.id].status}. ${catalogue[p.id].caveat}`,
        art: p.id,
        words: `open cat project case study ${p.subtitle ?? ''} ${p.tech.join(' ')}`,
        prose: `${p.tagline} ${p.pitch} ${p.approach}`,
        to: p.caseStudy.startsWith('/work/') ? undefined : p.id,
        run: p.caseStudy.startsWith('/work/') ? follow(p.caseStudy) : () => goTo(p.id),
      })),
      { id: 'resume', group: 'Résumé', label: 'Read the résumé', words: 'resume cv education cgpa mite', prose: education.map((e) => `${e.title} ${e.school}`).join(' '), about: 'One page.', keys: 'g r', run: follow(RESUME_PAGE) },
      { id: 'resume-pdf', group: 'Résumé', label: 'Résumé as a PDF', words: 'resume cv download', about: 'One A4 page.', run: follow(RESUME_PDF) },
      { id: 'resume-full', group: 'Résumé', label: 'Detailed résumé', words: 'resume cv full', about: 'Every project in full.', run: follow(RESUME_FULL_PAGE) },
      {
        id: 'theme',
        group: 'This page',
        label: theme === 'dark' ? 'Switch to day' : 'Switch to night',
        words: 'theme dark light ink',
        about: 'The ink spreads from the theme button.',
        keys: 't',
        run: () => {
          const el = toggle();
          // Once the dialog is gone, so the ink's picture of the page is the page alone.
          if (el) window.setTimeout(() => switchTheme(el), 0);
        },
      },
      {
        id: 'motion',
        group: 'This page',
        label: still ? 'Allow motion again' : 'Reduce motion',
        words: 'motion animation still',
        about: still ? 'The artworks start moving again.' : 'Every artwork holds still, and nothing animates.',
        keys: 'm',
        run: () => {
          setSiteMotionReduced(!still);
          return still ? 'Motion allowed again.' : 'Motion reduced across the site.';
        },
      },
      {
        id: 'keys',
        group: 'This page',
        label: keysOff ? 'Turn single-key shortcuts on' : 'Turn single-key shortcuts off',
        words: 'keyboard speech',
        about: 'Ctrl or ⌘ and K opens this list either way.',
        run: () => {
          setShortcutsOff(!keysOff);
          setKeysOff(!keysOff);
          return keysOff ? 'Single-key shortcuts are on.' : 'Single-key shortcuts are off, here and on your next visit.';
        },
      },
      {
        id: 'copy-email',
        group: 'Contact',
        label: 'Copy email address',
        words: 'email mail contact',
        about: profile.email,
        run: () =>
          writeText(profile.email).then(
            () => `Copied ${profile.email}.`,
            () => `Could not copy. The address is ${profile.email}.`,
          ),
      },
      { id: 'github', group: 'Contact', label: 'GitHub', words: 'code', about: 'github.com/lloydaq', run: newTab(profile.github, 'GitHub') },
      { id: 'linkedin', group: 'Contact', label: 'LinkedIn', about: 'linkedin.com/in/lloyddso', run: newTab(profile.linkedin, 'LinkedIn') },
      {
        id: 'about',
        group: 'Ask',
        label: 'About Lloyd',
        words: 'whoami who help',
        prose: `${availability.detail} ${availability.where}`,
        quiet: true,
        about: 'Who he is, in short.',
        run: () => `${profile.name}, ${profile.role} at MITE. ${availability.detail}. ${availability.where}. Last confirmed ${shortDate(availability.asOf)}.`,
      },
      ...skills.map((g) => ({
        id: `skills-${g.name}`,
        group: 'Ask',
        label: `Skills: ${g.name}`,
        words: g.items.map((s) => s.name).join(' '),
        quiet: true,
        about: `${g.items.length} in the materials index.`,
        run: () => `${g.items.map((s) => s.name).join(', ')}.`,
      })),
      ...projects.map((p) => ({
        id: `copy-${p.id}`,
        group: 'Ask',
        label: `Copy summary: ${p.title}`,
        words: 'plain text notes',
        quiet: true,
        about: 'A plain-text summary with links, for your notes.',
        run: () =>
          writeText(projectSummaryText(p, window.location.origin)).then(
            () => `Summary of ${p.title} copied.`,
            () => 'Could not reach the clipboard.',
          ),
      })),
    ];
  }, [theme, still, keysOff]);

  const shown = useMemo(
    () => (query.trim() ? find(commands, query) : commands.filter((c) => !c.quiet)),
    [commands, query],
  );
  const active = shown[Math.min(at, shown.length - 1)];
  const optionId = (c: Command) => `${uid}-${c.id.replace(/\W+/g, '-')}`;

  // In the same step as the render, so no key typed meanwhile falls between page and field.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    const input = field.current;
    input?.focus();
    // Safari puts the caret before what is already there; the next letter belongs after it.
    input?.setSelectionRange(input.value.length, input.value.length);
  }, []);

  // An on-screen keyboard covers the page without resizing it, so the list is told what is left.
  useEffect(() => {
    const view = window.visualViewport;
    const fit = () => dialog.current?.style.setProperty('--view', `${view!.height * view!.scale}px`);
    view?.addEventListener('resize', fit);
    return () => view?.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    if (active) list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const point = (command: Command) => {
    setAt(shown.indexOf(command));
    setSaid('');
  };

  const choose = (command: Command) => {
    const words = command.run();
    if (words) void Promise.resolve(words).then(setSaid);
    else {
      went.current = command.to;
      dialog.current?.close();
    }
  };

  const onKey = (event: KeyboardEvent) => {
    const last = shown.length - 1;
    const to = { ArrowDown: at >= last ? 0 : at + 1, ArrowUp: at <= 0 ? last : at - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      setAt(to);
      setSaid('');
    } else if (event.key === 'Enter' && active) {
      event.preventDefault();
      choose(active);
    }
  };

  const groups = [...new Set(shown.map((c) => c.group))];

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Find anything"
      onClose={() => onClose(went.current)}
      // A press on the backdrop lands on the dialog itself; the panel fills the rest.
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="palette__panel slab slab--ink">
        <div className="palette__field">
          <input
            ref={field}
            type="text"
            role="combobox"
            aria-label="Find a work, a section or a command"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={active && optionId(active)}
            aria-autocomplete="list"
            placeholder="Try flowcast, résumé or theme"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            inputMode={canType ? undefined : 'none'}
            onClick={() => setCanType(true)}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
              setSaid('');
            }}
            onKeyDown={onKey}
          />
          <button type="button" className="palette__close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <Close />
          </button>
        </div>

        <div
          ref={list}
          id={`${uid}-list`}
          className="palette__list"
          role="listbox"
          aria-label="Results"
          data-index={!query.trim() || undefined}
          // A press on an option leaves the keyboard in the field.
          onMouseDown={(event) => event.preventDefault()}
        >
          {groups.map((g) => (
            <div key={g} role="group" aria-label={g} className="palette__group">
              <p className="palette__group-name" aria-hidden="true">
                {g}
              </p>
              {shown
                .filter((c) => c.group === g)
                .map((c) => (
                  <div
                    key={c.id}
                    id={optionId(c)}
                    role="option"
                    aria-selected={c === active}
                    className="palette__item"
                    // A finger that moves is scrolling, not pointing.
                    onPointerMove={(e) => e.pointerType !== 'touch' && c !== active && point(c)}
                    onClick={() => {
                      if (c !== active) point(c);
                      choose(c);
                    }}
                  >
                    <span>{c.label}</span>
                    {c.keys && <kbd aria-hidden="true">{c.keys}</kbd>}
                  </div>
                ))}
            </div>
          ))}
        </div>

        <p className="palette__say" role="status" data-art={active?.art}>
          {said || (active ? active.about : `Nothing here matches “${query}”. Try a work, a skill or “résumé”.`)}
        </p>
      </div>
    </dialog>
  );
}
