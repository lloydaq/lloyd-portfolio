import { profile } from '../content/site';

export function Footer() {
  return (
    <footer className="site-footer">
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
