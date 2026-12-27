import { type FocusEvent } from 'react';
import { Figure } from '../../components/Figure';
import { Glow } from '../../components/Glow';
import { ArrowDown } from '../../components/Icons';
import { availability, figures, heroProof, profile, RESUME_PAGE, shortDate } from '../../content/site';

/** The samurai's eyes, on a sheet of 1150 by 220 laid over them; scripts/make-figures.mjs cuts the same two out of the picture. */
const EYES =
  'M33 80C45 64 55 60 69 62C85 72 105 84 135 90C200 94 240 102 279 110C330 130 370 155 412 173C385 192 330 206 279 206C220 200 160 186 121 167C85 148 60 118 33 80Z' +
  'M685 190C700 150 716 141 748 135C800 128 850 112 902 90C950 70 985 50 1030 43C1065 41 1095 34 1119 29C1095 52 1070 72 1025 108C990 135 950 157 902 173C850 190 770 200 710 184Z';

/** A keyboard that comes back up to the cover's links finds them faded: go to where they show. */
const backToCover = (event: FocusEvent<HTMLElement>) => {
  if (event.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' });
};

export function Cover() {
  return (
    <section id="top" className="cover" aria-labelledby="name">
      {/* How far down the page the cover still shows, for the bar. */}
      <span className="cover__extent" aria-hidden="true" />
      <div className="cover__stage" onFocus={backToCover}>
        {/* His name again, passing by behind the figure: decoration, drawn by the stylesheet, in two equal halves so it can loop. */}
        <div className="cover__back">
          <Glow at="cover" />
          <div className="cover__band" data-name={`${profile.name} `.repeat(3)} aria-hidden="true" />
        </div>
        <div className="cover__fire">
          <Figure of={figures.fire} />
        </div>
        {/* Its eyes are holes. They glow until the page comes close, then the fire shows through, and the page goes in. */}
        <div className="cover__figure">
          <svg className="cover__eyes" viewBox="0 0 1150 220" aria-hidden="true">
            <path fill="#f6e2b4" stroke="#f6e2b4" strokeWidth="20" d={EYES} />
          </svg>
          <Figure of={figures.samurai} first />
          <svg className="cover__lids" viewBox="0 0 1150 220" aria-hidden="true">
            <path fillRule="evenodd" d={`M-60 -30H1210V250H-60Z${EYES}`} />
          </svg>
        </div>
        <span className="cover__shade" aria-hidden="true" />
        <div className="cover__words">
          <h1 id="name" className="cover__name">
            {profile.name}
          </h1>
          <p className="cover__role title">{profile.role}, building intelligence that shows its work.</p>
          <p className="cover__proof">{heroProof}</p>
          <div className="actions">
            <a className="button button--primary" href="#projects">
              <span className="button__face">View Projects</span>
            </a>
            <a className="button" href={RESUME_PAGE}>
              Résumé
            </a>
          </div>
          <p className="cover__open">
            {availability.detail}. {availability.where}. <span className="nowrap">Last confirmed {shortDate(availability.asOf)}.</span>
          </p>
        </div>
        <a className="cover__scroll" href="#projects">
          Scroll <ArrowDown />
        </a>
      </div>
    </section>
  );
}
