import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';
import { Header } from './Header';
import { Artwork } from './Artwork';
import { createKonamiReader } from './konami';
import { Palette } from './Palette';
import { PipelineDiagram } from './PipelineDiagram';
import { applyTheme } from './theme';
import { ThemedShot } from './ThemedShot';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = 'dark';
});

describe('PipelineDiagram', () => {
  const graph = () => screen.getByRole('group', { name: 'TND analysis pipeline' });
  const detail = () => document.querySelector('.pipeline__detail') as HTMLElement;

  it('shows the initial stage and switches the detail panel on click', async () => {
    const user = userEvent.setup();
    render(<PipelineDiagram caption="Figure" initial="claims" animate={false} />);
    expect(within(detail()).getByRole('heading', { name: 'Claim analysis' })).toBeTruthy();

    await user.click(within(graph()).getByRole('button', { name: /Risk scoring/ }));
    expect(within(detail()).getByRole('heading', { name: 'Risk scoring' })).toBeTruthy();
    expect(within(graph()).getByRole('button', { name: /Risk scoring/ }).getAttribute('aria-pressed')).toBe('true');
    expect(detail().textContent).toContain('at 70 or above');
  });

  it('moves selection with the arrow keys and keeps one tab stop', async () => {
    const user = userEvent.setup();
    render(<PipelineDiagram caption="Figure" initial="browser" animate={false} />);
    const buttons = within(graph()).getAllByRole('button');
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);

    buttons[0]!.focus();
    await user.keyboard('{ArrowRight}');
    const api = within(graph()).getByRole('button', { name: /FastAPI/ });
    expect(api.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(api);

    await user.keyboard('{End}');
    expect(within(detail()).getByRole('heading', { name: 'Results page' })).toBeTruthy();
    await user.keyboard('{Home}');
    expect(within(detail()).getByRole('heading', { name: 'Browser' })).toBeTruthy();
  });
});

describe('Header', () => {
  it('switches and remembers the theme', async () => {
    const user = userEvent.setup();
    render(<Header base="" />);
    await user.click(screen.getByRole('button', { name: 'Switch to day theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(screen.getByRole('button', { name: 'Switch to night theme' })).toBeTruthy();
  });

  it('links sections in place on the home page and back home elsewhere', () => {
    const { unmount } = render(<Header base="" />);
    expect(screen.getByRole('link', { name: 'Works' }).getAttribute('href')).toBe('#projects');
    unmount();
    render(<Header base="/" />);
    expect(screen.getByRole('link', { name: 'Works' }).getAttribute('href')).toBe('/#projects');
  });
});

describe('Palette', () => {
  const field = () => screen.getByRole('combobox');
  const active = () => document.getElementById(field().getAttribute('aria-activedescendant')!)!;
  const options = () => screen.getAllByRole('option').map((o) => o.querySelector('span')!.textContent);

  it('starts with focus in the field and the first command active', () => {
    render(<Palette onClose={() => undefined} />);
    expect(document.activeElement).toBe(field());
    expect(active().getAttribute('aria-selected')).toBe('true');
    expect(options()).toEqual(expect.arrayContaining(['Works', 'TND', 'Scamuraii', 'Read the résumé', 'Switch to day', 'Reduce motion']));
  });

  it('understands the old terminal’s words', async () => {
    const user = userEvent.setup();
    render(<Palette onClose={() => undefined} />);
    for (const [typed, found] of [
      ['open flow', 'FlowCast'],
      ['resume', 'Read the résumé'],
      ['theme', 'Switch to day'],
      ['ls', 'Works'],
      ['email', 'Copy email address'],
      ['pytorch', 'FlowCast'],
      ['whoami', 'About Lloyd'],
      ['internship', 'About Lloyd'],
      ['cgpa', 'Read the résumé'],
      ['leakage', 'DataSentry'],
      ['scam calls', 'Scamuraii'],
    ] as const) {
      await user.clear(field());
      await user.type(field(), typed);
      expect(options(), typed).toContain(found);
    }
  });

  it('moves with the arrow keys, wraps, and says what the active command does', async () => {
    const user = userEvent.setup();
    render(<Palette onClose={() => undefined} />);
    await user.keyboard('{ArrowDown}');
    expect(active().textContent).toContain('Evidence');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(active().textContent).toContain('LinkedIn');
    expect(screen.getByRole('status').textContent).toBe('linkedin.com/in/lloyddso');
  });

  it('runs the active command with Enter and stays to report on it', async () => {
    const user = userEvent.setup();
    render(<Palette onClose={() => undefined} />);
    await user.type(field(), 'motion{Enter}');
    expect(document.documentElement.dataset.motion).toBe('reduce');
    expect(screen.getByRole('status').textContent).toBe('Motion reduced across the site.');
    await user.keyboard('{Enter}');
    expect(document.documentElement.dataset.motion).toBeUndefined();
  });

  it('answers a search with no match, and never finds an excluded project', async () => {
    const user = userEvent.setup();
    render(<Palette onClose={() => undefined} />);
    for (const name of ['jalsetu', 'focuscut']) {
      await user.clear(field());
      await user.type(field(), name);
      expect(screen.queryAllByRole('option')).toHaveLength(0);
      expect(screen.getByRole('status').textContent).toContain('Nothing here matches');
    }
  });
});

describe('Artwork', () => {
  const frames: (() => void)[] = [];
  beforeEach(() => {
    // Near the screen at once, and idle at once.
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private seen: (e: { isIntersecting: boolean }[]) => void) {}
        observe() {
          queueMicrotask(() => this.seen([{ isIntersecting: true }]));
        }
        disconnect() {}
      },
    );
    vi.stubGlobal('requestIdleCallback', (run: () => void) => frames.push(run));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    frames.length = 0;
  });

  it('is hidden from assistive technology, and keeps its poster where canvas is missing', async () => {
    // jsdom has no canvas: getContext returns null, as in a browser that refuses one.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { container } = render(<Artwork id="tnd" />);
    const art = container.querySelector<HTMLElement>('.art')!;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    await vi.waitFor(() => expect(frames.length).toBe(1));
    frames[0]!();
    await new Promise((done) => setTimeout(done, 50));
    expect(art.dataset.hung).toBeUndefined();
    expect(art.querySelector('use')!.getAttribute('href')).toBe('/art/tnd.svg#art');
    vi.restoreAllMocks();
  });
});

describe('Konami code', () => {
  it('fires once the whole sequence is in, and only then', () => {
    const read = createKonamiReader();
    const keys = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    expect(keys.map(read)).toEqual([...Array(9).fill(false), true]);
    expect(['ArrowUp', 'x', ...keys.slice(1)].map(read)).not.toContain(true);
  });
});

describe('Footer', () => {
  it('prints the current year', () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()}`))).toBeTruthy();
  });
});

describe('ThemedShot', () => {
  const shot = {
    light: '/shot-light.png',
    dark: '/shot-dark.png',
    width: 16,
    height: 10,
    alt: 'An application screen',
    caption: '',
  };

  it('shows the screenshot for the current theme and follows theme changes', async () => {
    render(<ThemedShot sizes="94vw" shot={shot} />);
    const img = screen.getByRole('img', { name: 'An application screen' });
    expect(img.getAttribute('src')).toBe('/shot-dark.png');
    await act(async () => applyTheme('light', false));
    expect(img.getAttribute('src')).toBe('/shot-light.png');
    await act(async () => applyTheme('dark', false));
    expect(img.getAttribute('src')).toBe('/shot-dark.png');
  });

  it('switches together with the header theme toggle', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Header base="" />
        <ThemedShot sizes="94vw" shot={shot} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Switch to day theme' }));
    expect(screen.getByRole('img', { name: 'An application screen' }).getAttribute('src')).toBe('/shot-light.png');
  });
});
