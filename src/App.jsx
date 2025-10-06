import { useEffect, useMemo, useState } from 'react'
import Quiz from './components/Quiz'
import { parseQuestionsFromHtml } from './utils/parseHtml'
import { sampleQuestions } from './data/sampleQuestions'
import './index.css'

export default function App() {
  const [questions, setQuestions] = useState(null)
  const [error, setError] = useState(null)
  const [mode, setMode] = useState('practice') // 'practice' | 'exam'
  const [imgManifest, setImgManifest] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        // Try to load optional images manifest
        try {
          const man = await fetch('/images-manifest.json', { cache: 'no-cache' })
          if (man.ok) {
            const json = await man.json()
            if (!cancelled) setImgManifest(json)
          }
        } catch {}
        // Try to fetch migrated HTML from public
        const res = await fetch('/prueba.html', { cache: 'no-cache' })
        if (res.ok) {
          const text = await res.text()
          let q = parseQuestionsFromHtml(text)
          if (imgManifest && Array.isArray(q)) {
            const map = imgManifest || {}
            q = q.map(item => ({
              ...item,
              images: (item.images || []).map(im => ({
                ...im,
                src: map[im.src] || im.src,
              }))
            }))
          }
          if (!cancelled && q.length > 0) {
            setQuestions(q)
            return
          }
        }
      } catch (e) {
        // ignore, fallback to sample
        setError(null)
      }
      if (!cancelled) setQuestions(sampleQuestions)
    }
    load()
    return () => { cancelled = true }
  }, [])

  const displayed = useMemo(() => {
    if (!questions) return null
    if (mode === 'exam') {
      // Always include the matching question if present, then fill the rest randomly up to 33
      const all = [...questions]
      const matchIdx = all.findIndex(q => q.type === 'match' || /una la situación|una la situacion|uso adecuado de los medios/i.test(q.question || ''))
      const picked = []
      if (matchIdx >= 0) {
        picked.push(all[matchIdx])
        all.splice(matchIdx, 1)
      }
      // shuffle remaining
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[all[i], all[j]] = [all[j], all[i]]
      }
      const need = Math.max(0, Math.min(33, questions.length) - picked.length)
      return [...picked, ...all.slice(0, need)]
    }
    return questions
  }, [questions, mode])

  if (error) {
    return <div className="p-4 text-red-700">{String(error)}</div>
  }
  if (!questions || !displayed) {
    return (
      <div className="min-h-screen grid place-items-center bg-gray-50">
        <div className="text-gray-600">Cargando preguntas…</div>
      </div>
    )
  }
  return (
    <div>
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="text-sm text-gray-700">Modo:
            <button onClick={() => setMode('practice')} className={`ml-2 px-3 py-1.5 rounded border ${mode==='practice' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'}`}>Práctica</button>
            <button onClick={() => setMode('exam')} className={`ml-2 px-3 py-1.5 rounded border ${mode==='exam' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'}`}>Examen</button>
          </div>
          <div className="text-xs text-gray-500">{mode === 'exam' ? 'Se seleccionan 33 preguntas al azar. Retroalimentación al final.' : 'Retroalimentación al avanzar.'}</div>
        </div>
      </div>
      <Quiz key={`mode-${mode}`} questions={displayed} mode={mode} />
    </div>
  )
}
