import { useEffect, useState } from 'react'
import { apiGet } from './api'

interface SavedProgress {
  practiced: number
  due: number
  recent: { id: number; english: string; uzbek: string; answer: 'known' | 'repeat'; practicedAt: string }[]
}

export function SavedResults() {
  const [saved, setSaved] = useState<SavedProgress | null>()
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    apiGet<SavedProgress>('/api/progress', controller.signal).then((result) => {
      if (!controller.signal.aborted) setSaved(result)
    }).catch(() => {
      if (!controller.signal.aborted) setSaved(null)
    })
    return () => controller.abort()
  }, [attempt])

  return <main className="page-content">
    <div className="page-heading"><h1>Natijalar</h1><p>Mashq tarixi va takrorlash rejasi.</p></div>
    {saved ? <>
      <dl className="summary">
        <div className="panel"><dt>Mashq qilingan so‘zlar</dt><dd>{saved.practiced}</dd></div>
        <div className="panel"><dt>Bugun takrorlanadigan so‘zlar</dt><dd>{saved.due}</dd></div>
      </dl>
      <section className="panel review">
        <h2>Oxirgi mashqlar</h2>
        {saved.recent.length ? <ul>{saved.recent.map((item) => <li key={item.id}>
          <strong lang="en">{item.english}</strong><span>{item.uzbek}</span>
          <span>{item.answer === 'known' ? 'Bildim' : 'Takrorlash kerak'}</span>
          <time dateTime={item.practicedAt}>{new Date(item.practicedAt).toLocaleString('uz-UZ')}</time>
        </li>)}</ul> : <p>Hali mashqlar yo‘q.</p>}
      </section>
    </> : saved === null ? <div className="panel feedback" role="alert">
      <p>Natijalar yuklanmadi.</p>
      <button className="button secondary" onClick={() => { setSaved(undefined); setAttempt((n) => n + 1) }}>Qayta urinish</button>
    </div> : <p role="status">Natijalar yuklanmoqda…</p>}
  </main>
}
