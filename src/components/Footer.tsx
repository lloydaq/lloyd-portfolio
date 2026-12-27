import { profile } from '../content/site';

/** `slab` closes the home page in ink, under the figure that stands on it. */
export function Footer({ slab = false }: { slab?: boolean }) {
  return (
    <footer className={slab ? 'site-footer slab slab--ink' : 'site-footer'}>
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p className="site-footer__keys">
        Press <kbd>/</kbd> to find anything
      </p>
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
    </footer>
  );
}
