import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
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
} from '../content/site';
import { projectSummaryText } from '../content/summary';
import { Close, Search } from './Icons';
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
  keys?: string;
  /** Only listed once something has been typed. */
  quiet?: boolean;
  /** Runs it. Returning text keeps the palette open and says it. */
  /** The section of this page it goes to: the keyboard goes there too. */
  to?: string;
  run: () => string | void | Promise<string>;
}

const follow = (url: string) => () => {
  window.location.href = url;
};
const newTab = (url: string, name: string) => () => {
  window.open(url, '_blank', 'noopener');
  return `Opening ${name} in a new tab.`;
};

/** Every word typed must start a word of the command, so "open flow" finds FlowCast. */
function matches(command: Command, query: string): boolean {
  const text = `${command.label} ${command.words ?? ''} ${command.group}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text));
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
  const went = useRef<string | undefined>(undefined);

  const commands = useMemo<Command[]>(() => {
    const toggle = () => document.querySelector<HTMLElement>('.theme-toggle');
    return [
      ...homeSections.map((s) => ({
        id: `go-${s.id}`,
        group: 'Go to',
        label: s.label,
        about: `The ${s.label.toLowerCase()} section of the home page.`,
        words: { projects: 'projects ls list work', about: 'journey timeline history', engineering: 'skills stack', contact: 'hire' }[s.id],
        keys: `g ${s.key}`,
        to: s.id,
        run: () => goTo(s.id),
      })),
      ...projects.map((p) => ({
        id: `open-${p.id}`,
        group: 'Works',
        label: p.title,
        about: `${p.tagline}. ${catalogue[p.id].status}.`,
        words: `open cat project case study ${p.subtitle ?? ''} ${p.tech.join(' ')}`,
        to: p.caseStudy.startsWith('/work/') ? undefined : p.id,
        run: p.caseStudy.startsWith('/work/') ? follow(p.caseStudy) : () => goTo(p.id),
      })),
      { id: 'resume', group: 'Résumé', label: 'Read the résumé', words: 'resume cv', about: 'One page.', keys: 'g r', run: follow(RESUME_PAGE) },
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
      { id: 'linkedin', group: 'Contact', label: 'LinkedIn', words: '', about: 'linkedin.com/in/lloyddso', run: newTab(profile.linkedin, 'LinkedIn') },
      {
        id: 'about',
        group: 'Ask',
        label: 'About Lloyd',
        words: 'whoami who help',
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
    () => commands.filter((c) => (query.trim() ? matches(c, query) : !c.quiet)),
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

  useEffect(() => {
    if (active) list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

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
      <div className="palette__panel">
        <div className="palette__field">
          <Search />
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

        <div ref={list} id={`${uid}-list`} className="palette__list" role="listbox" aria-label="Results">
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
                    onPointerMove={() => c !== active && (setAt(shown.indexOf(c)), setSaid(''))}
                    onClick={() => choose(c)}
                  >
                    <span>{c.label}</span>
                    {c.keys && <kbd aria-hidden="true">{c.keys}</kbd>}
                  </div>
                ))}
            </div>
          ))}
        </div>

        <p className="palette__say" role="status">
          {said || (active ? active.about : `Nothing here matches “${query}”. Try a work, a skill or “résumé”.`)}
        </p>
      </div>
    </dialog>
  );
}
