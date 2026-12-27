import type { CSSProperties } from 'react';
import { Figure } from '../../components/Figure';
import { figures } from '../../content/site';

const principles = [
  'Every technical claim is traceable to code, tests or the repository.',
  'What is implemented and what is planned are always kept apart.',
  'What is missing is left out and said so, never filled in.',
];

/** Each word knows how many letters come before it and how many it has, so the ink runs at one pace. */
function words(text: string) {
  let at = 0;
  return text.split(' ').map((word) => {
    const style = { '--at': at, '--long': word.length } as CSSProperties;
    at += word.length;
    return [<span key={at} style={style}>{word}</span>, ' '];
  });
}

export function Practice() {
  return (
    <section id="practice" className="practice" aria-labelledby="practice-h">
      <div className="practice__stage">
        <div className="practice__view">
          {/* It opens to the whole screen, so it is as wide as one. */}
          <Figure of={{ ...figures.dusk, sizes: '100vw' }} />
        </div>
        <h2 id="practice-h">Practice</h2>
        <ol role="list" className="title">
          {principles.map((text) => (
            <li key={text}>{words(text)}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
