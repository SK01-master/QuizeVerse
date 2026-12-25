import { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

interface Segment {
  kind: 'text' | 'inline' | 'display';
  content: string;
}

/**
 * Splits a string containing KaTeX delimiters (`$$...$$` or `$...$`) into renderable segments.
 */
function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\])+\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', content: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ kind: 'display', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ kind: 'inline', content: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
    match = regex.exec(input);
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'text', content: input.slice(lastIndex) });
  }

  return segments;
}

export function MathText({ text, className = '' }: MathTextProps) {
  const segments = useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <span key={idx}>{seg.content}</span>;
        }
        const html = katex.renderToString(seg.content, {
          displayMode: seg.kind === 'display',
          throwOnError: false,
          strict: false,
        });
        return (
          <span
            key={idx}
            className={seg.kind === 'display' ? 'block my-2 overflow-x-auto' : 'inline-block align-baseline'}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}
