import { profile } from '../content/site';

/** `slab` carries on the red of the home page's contact section. */
export function Footer({ slab = false }: { slab?: boolean }) {
  return (
    <footer className={slab ? 'site-footer slab slab--red' : 'site-footer'}>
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
