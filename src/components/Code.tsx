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

/** Keeps the parts of a text that match in one piece, so no line ends inside a header name. */
export function Whole({ text, match, as: Tag }: { text: string; match: RegExp; as: 'code' | 'span' }) {
  return text.split(match).map((part, i) =>
    i % 2 === 1 ? (
      <Tag key={i} className="nowrap">
        {part}
      </Tag>
    ) : (
      part
    ),
  );
}
