import { Fragment } from 'react';

/** Paths and names break only after "/" and "_". */
export function Breakable({ text }: { text: string }) {
  const parts = text.split(/(?<=[/_])/);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <wbr />}
        </Fragment>
      ))}
    </>
  );
}

/** `backticked` names as code. Each stays whole: half a file name cannot be searched for. */
export function Names({ text }: { text: string }) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}
