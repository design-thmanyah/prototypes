import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { StillContext } from '../kit/reduced-motion'
import Demo from '../examples/thm-account-revamp'
import '../playground/preview.css'
createRoot(document.getElementById('root')!).render(<StrictMode><div id="example"><StillContext.Provider value={false}><Demo /></StillContext.Provider></div></StrictMode>)
