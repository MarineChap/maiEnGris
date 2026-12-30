import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export function render(initial) {
  try {
    return renderToString(<App initial={initial} />)
  } catch {
    return ''
  }
}
