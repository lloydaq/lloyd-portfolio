import { Figure } from '../../components/Figure';
import { useCopy } from '../../components/useCopy';
import { availability, figures, profile, RESUME_FULL_PAGE, RESUME_PAGE, RESUME_PDF, shortDate } from '../../content/site';
import { PORTFOLIO_REPO } from './repo';

/**
 * One touch, and the paper splits: the way down to Contact. Two copies of the picture, one for each
 * half of the sheet; the second is shown only where the page can tear.
 */
export function Crack() {
  return (
    <div className="crack">
      <div className="crack__stage">
        {['left', 'right'].map((side) => (
          <div key={side} className={`crack__half crack__half--${side}`}>
            <div className="crack__travel">
              <div className="crack__sheet">
                <Figure of={figures.crack} />
              </div>
              {side === 'right' && <div className="crack__blank" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Contact() {
  const [state, copy] = useCopy();
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <div className="contact__page">
        <h2 id="contact-h">Contact</h2>
        <p className="contact__email">
          {/* Two blocks on a phone, which would read as two words. */}
          <a href={`mailto:${profile.email}`} aria-label={profile.email}>
            {profile.email.split(/(?=@)/).map((part) => (
              <span key={part}>{part}</span>
            ))}
          </a>
        </p>
        <div className="contact__block slab slab--red">
          <div className="contact__figure">
            <Figure of={figures.robot} />
          </div>
          <div className="actions">
            <button type="button" className="button button--primary" onClick={() => void copy(profile.email)}>
              <span className="button__face">Copy email address</span>
            </button>
            <a className="button" href={profile.github} rel="me noopener">
              GitHub
            </a>
            <a className="button" href={profile.linkedin} rel="me noopener">
              LinkedIn
            </a>
            <span className="contact__status" role="status">
              {state === 'copied' ? 'Email address copied.' : state === 'failed' ? 'Could not copy. Select the address above.' : ''}
            </span>
          </div>
          <div className="contact__columns">
            <div id="resume">
              <h3>Résumé</h3>
              <ul className="links">
                <li>
                  <a href={RESUME_PAGE}>One page, on the web</a>
                </li>
                <li>
                  <a href={RESUME_PDF} download="Lloyd-Dsouza-Resume.pdf">
                    One page, as a PDF
                  </a>
                </li>
                <li>
                  <a href={RESUME_FULL_PAGE}>Detailed résumé</a>
                </li>
              </ul>
            </div>
            <div>
              <h3>Availability</h3>
              <p>
                {availability.detail}. {availability.where}. Set by hand, last confirmed {shortDate(availability.asOf)}.
              </p>
            </div>
            <div>
              <h3>Colophon</h3>
              <p>
                Set in Fraunces and Inter Tight. The prints are cut live by a small canvas engine written for this
                site; they are pictures, not data. The figures belong to their artists; the fire is by{' '}
                <span lang="zh">@狩野千浤</span> on Weibo. No tracking, no cookies, no third-party requests.{' '}
                <a href={PORTFOLIO_REPO}>Read the source</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
