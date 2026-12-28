import { Figure } from '../../components/Figure';
import { usedIn } from '../../content/showcase';
import { catalogue, figures, RESUME_PAGE, skills } from '../../content/site';
import { PORTFOLIO_REPO } from './repo';

export function Materials() {
  return (
    <section id="engineering" className="materials" aria-labelledby="materials-h">
      <div className="section-head">
        <h2 id="materials-h">Materials</h2>
        <p>An index, like the one at the back of a catalogue. The numbers are the works each thing was used in.</p>
      </div>
      <div className="materials__dragon">
        <Figure of={figures.dragon} />
      </div>
      <div className="materials__groups">
        {skills.map((group) => (
          <div key={group.name} className="materials__group">
            <h3>{group.name}</h3>
            <ul role="list">
              {group.items.map((skill) => {
                const works = usedIn(skill);
                return (
                  <li key={skill.name} data-wide={works.length + (skill.portfolio ? 2 : 0) > 2 || undefined}>
                    <span>{skill.name}</span>
                    <span className="materials__refs">
                      {works.map((w) => (
                        <a key={w.id} href={w.caseStudy.startsWith('/work/') ? w.caseStudy : `#${w.id}`} aria-label={`${Number(catalogue[w.id].no)}: ${skill.name} in ${w.title}`}>
                          {Number(catalogue[w.id].no)}
                        </a>
                      ))}
                      {skill.portfolio && (
                        <a href={PORTFOLIO_REPO} aria-label={`${skill.name} in this site’s code`}>
                          site
                        </a>
                      )}
                      {skill.source === 'resume' && (
                        <a href={RESUME_PAGE} aria-label={`${skill.name} on the résumé; no work here uses it`}>
                          résumé
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
