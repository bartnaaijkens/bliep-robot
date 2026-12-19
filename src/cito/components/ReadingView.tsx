import type { ReadingText } from '../lib/content/texts'

const withGaps = (s: string) => s.split(/(\[\d\])/).map((part, i) =>
  /^\[\d\]$/.test(part) ? <span key={i} className="gap">{part[1]}</span> : part)

function Parts({ parts }: { parts: string[] }) {
  return <>{parts.map((p, i) => (
    <div className="alinea" key={i}><span className="nr">{i + 1}</span><p>{withGaps(p)}</p></div>
  ))}</>
}

/** For a prediction question only the title and the opening are shown. */
export function ReadingView({ text, opening }: { text: ReadingText; opening: boolean }) {
  return (
    <article className="text">
      <small>{opening ? 'Het begin van een tekst' : text.kind}</small>
      <h2>{text.title}</h2>
      <Parts parts={opening ? text.parts.slice(0, 1) : text.parts} />
      {text.second && !opening && <>
        <hr />
        <small>{text.second.kind}</small>
        <h2>{text.second.title}</h2>
        <Parts parts={text.second.parts} />
      </>}
    </article>
  )
}
