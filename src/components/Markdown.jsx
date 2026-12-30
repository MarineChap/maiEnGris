function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*|"[^"]+")/).map((part, i) => {
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (/^".+"$/.test(part)) return <q key={i}>{part.slice(1, -1)}</q>
    return part
  })
}

/** Mini-markdown des anecdotes : paragraphes, listes « - », gras et citations. */
export default function Markdown({ text }) {
  const lines = text.split('\n')
  const elements = []
  let i = 0
  while (i < lines.length) {
    if (lines[i].startsWith('- ')) {
      const items = []
      while (i < lines.length && lines[i].startsWith('- ')) items.push(lines[i++].slice(2))
      elements.push(
        <ul key={`ul-${i}`}>
          {items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}
        </ul>
      )
    } else if (lines[i].trim() === '') {
      i++
    } else {
      const textLines = []
      while (i < lines.length && !lines[i].startsWith('- ') && lines[i].trim() !== '') textLines.push(lines[i++])
      elements.push(
        <p key={`p-${i}`}>
          {textLines.map((l, j) => <span key={j}>{j > 0 && <br />}{renderInline(l)}</span>)}
        </p>
      )
    }
  }
  return elements
}
