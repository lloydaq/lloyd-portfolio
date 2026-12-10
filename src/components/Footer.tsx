import { profile } from '../content/site';
import { OPEN_SHORTCUTS_EVENT } from './keyShortcuts';

export function Footer({ signature = false }: { signature?: boolean }) {
  return (
    <footer className={signature ? 'site-footer site-footer--signature' : 'site-footer'}>
      {/* Home only: the page lifts away to show the name, set as large as the screen allows. */}
      {signature && (
        <p className="site-footer__sign" aria-hidden="true">
          Lloyd <em>Dsouza</em>
        </p>
      )}
      <div className="container site-footer__inner">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        {/* Shown only where there is a keyboard and a mouse (see .site-footer__keys). */}
        <button
          type="button"
          className="site-footer__keys"
          onClick={() => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT))}
        >
          Press <kbd>?</kbd> for keyboard shortcuts
        </button>
        <ul aria-label="Elsewhere">
          <li>
            <a href={`mailto:${profile.email}`}>Email</a>
          </li>
          <li>
            <a href={profile.github} rel="me noopener">
              GitHub
            </a>
          </li>
          <li>
            <a href={profile.linkedin} rel="me noopener">
              LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
