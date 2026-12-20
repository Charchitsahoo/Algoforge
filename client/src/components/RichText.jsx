import { Fragment } from 'react';

// Problem text is plain text with `code` spans and blank-line paragraph breaks. It is rendered as React
// elements, never as HTML, so nothing in the data can inject markup.
export default function RichText({ text, className }) {
  if (!text) return null;
  const paragraphs = String(text).split(/\n{2,}/);
  return (
    <div className={className}>
      {paragraphs.map((para, i) => (
        <p key={i} className="rich-p">
          {para.split('`').map((part, j) => (j % 2 === 1 ? <code key={j}>{part}</code> : <Fragment key={j}>{part}</Fragment>))}
        </p>
      ))}
    </div>
  );
}
