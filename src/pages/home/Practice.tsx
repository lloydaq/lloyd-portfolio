import { Figure } from '../../components/Figure';
import { figures } from '../../content/site';

export function Practice() {
  return (
    <section id="practice" className="practice" aria-labelledby="practice-h">
      <div className="practice__view">
        <Figure of={figures.dusk} />
      </div>
      <h2 id="practice-h">Practice</h2>
      <ol className="title">
        <li>Every technical claim is traceable to code, tests or the repository.</li>
        <li>What is implemented and what is planned are always kept apart.</li>
        <li>What is missing is left out and said so, never filled in.</li>
      </ol>
    </section>
  );
}
