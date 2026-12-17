import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { apiGet, apiPost, getWords, levels } from './api'
import type { Level, Word, WordPage } from './api'

import { Account, type User } from './Account'
import { CollectionOverview, CollectionRoute, PackRoute, UnitRoute } from './Collections'
import { SavedResults } from './SavedResults'

const topicNames: Record<string, string> = {
  food: 'Oziq-ovqat', education: 'Ta’lim', home: 'Uy', people: 'Odamlar',
  feelings: 'His-tuyg‘ular', descriptions: 'Ta’riflar', time: 'Vaqt', places: 'Joylar',
  'free time': 'Bo‘sh vaqt', travel: 'Sayohat', 'daily life': 'Kundalik hayot',
  health: 'Salomatlik', nature: 'Tabiat', 'elementary unit 1': 'Elementary · 1-unit',
}
const topicLabel = (topic: string) => Object.hasOwn(topicNames, topic) ? topicNames[topic] : topic

type Outcome = 'known' | 'repeat'
type Answer = { word: Word; outcome: Outcome }
type Session = { words: Word[]; answers: Answer[]; revealed: boolean }
type Filters = { level: Level; topic: string }

function useTopics() {
  const [topics, setTopics] = useState<string[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    apiGet<{ data: string[] }>('/api/topics', controller.signal).then(({ data }) => {
      if (controller.signal.aborted) return
      setTopics(data)
      setStatus('ready')
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error')
    })
    return () => controller.abort()
  }, [attempt])

  return {
    topics, status,
    retry() { setStatus('loading'); setAttempt((value) => value + 1) },
  }
}

function FilterFields({ filters, onChange, topics }: {
  filters: Filters; onChange: (filters: Filters) => void; topics: ReturnType<typeof useTopics>
}) {
  return <>
    <label>Daraja
      <select value={filters.level} onChange={(event) => onChange({ ...filters, level: event.target.value as Level })}>
        <option value="">Barcha darajalar</option>
        {levels.map((level) => <option key={level} value={level}>{level}</option>)}
      </select>
    </label>
    <label>Mavzu
      <select value={filters.topic} disabled={topics.status !== 'ready'}
        onChange={(event) => onChange({ ...filters, topic: event.target.value })}>
        <option value="">Barcha mavzular</option>
        {topics.topics.map((topic) => <option key={topic} value={topic}>{topicLabel(topic)}</option>)}
      </select>
    </label>
    {topics.status === 'error' && <div className="filter-notice" role="status">
      Mavzular yuklanmadi. <button type="button" className="text-link" onClick={topics.retry}>Qayta urinish</button>
    </div>}
  </>
}

function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return <div className="page-heading"><h1>{title}</h1><p>{children}</p></div>
}

function WordMeaning({ word }: { word: Word }) {
  return <div className="meaning">
    <p className="translation">{word.uzbek}</p>
    {word.russian && <p className="russian-translation" lang="ru">{word.russian}</p>}
    {(word.example_en || word.example_uz) && <div className="examples"><p lang="en">{word.example_en}</p><p>{word.example_uz}</p></div>}
  </div>
}

function Dictionary({ topics }: { topics: ReturnType<typeof useTopics> }) {
  const [query, setQuery] = useState({ q: '', level: '' as Level, topic: '', page: 1 })
  const [attempt, setAttempt] = useState(0)
  const [response, setResponse] = useState<{ query: typeof query; attempt: number; data?: WordPage }>()
  const current = response?.query === query && response.attempt === attempt ? response : undefined

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      getWords({ ...query, limit: 12 }, controller.signal).then((data) => {
        if (controller.signal.aborted) return
        const lastPage = Math.max(1, data.pagination.totalPages)
        if (query.page > lastPage) {
          setQuery((active) => active === query ? { ...query, page: lastPage } : active)
          return
        }
        setResponse({ query, attempt, data })
      }).catch(() => {
        if (!controller.signal.aborted) setResponse({ query, attempt })
      })
    }, 250)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [query, attempt])

  const data = current?.data
  return <main className="page-content">
    <PageHeading title="Lug‘at">Inglizcha so‘zlarni tarjima va misollar bilan o‘rganing.</PageHeading>
    <div className="panel filters dictionary-filters">
      <label>So‘z qidirish
        <input type="search" placeholder="Masalan, book yoki kitob" maxLength={100} value={query.q}
          onChange={(event) => setQuery({ ...query, q: event.target.value, page: 1 })} />
      </label>
      <FilterFields filters={query} topics={topics} onChange={(filters) => setQuery({ ...query, ...filters, page: 1 })} />
    </div>
    <div className="list-status" role="status">
      {!current ? 'So‘zlar yuklanmoqda…' : data ? `${data.pagination.total} ta natija` : ''}
    </div>
    {current && !data && <div className="panel feedback" role="alert">
      <p>Lug‘at yuklanmadi.</p>
      <button className="button secondary" onClick={() => setAttempt((value) => value + 1)}>Qayta urinish</button>
    </div>}
    {data && (data.data.length === 0
      ? <div className="panel feedback">So‘z topilmadi. Qidiruv yoki filtrlarni o‘zgartiring.</div>
      : <div className="word-grid">{data.data.map((word) => <article className="panel word-card" key={word.id}>
        <div className="word-meta"><span>{word.level}</span><span>{topicLabel(word.topic)}</span></div>
        <h2 lang="en">{word.english}</h2>
        <WordMeaning word={word} />
      </article>)}</div>)}
    <nav className="pagination" aria-label="Lug‘at sahifalari" hidden={!data || data.pagination.totalPages < 2}>
      <button className="button secondary" disabled={query.page === 1}
        onClick={() => setQuery({ ...query, page: query.page - 1 })}>Oldingi</button>
      <span>{query.page} / {data?.pagination.totalPages}</span>
      <button className="button secondary" disabled={!data || query.page >= data.pagination.totalPages}
        onClick={() => setQuery({ ...query, page: query.page + 1 })}>Keyingi</button>
    </nav>
  </main>
}

function Practice({ topics, session, setSession, user }: {
  topics: ReturnType<typeof useTopics>; session: Session | null; user: User | null
  setSession: React.Dispatch<React.SetStateAction<Session | null>>
}) {
  const [filters, setFilters] = useState<Filters>({ level: '', topic: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'empty' | 'error'>('idle')
  const [due, setDue] = useState(false)
  const [request, setRequest] = useState<(Filters & { due: boolean }) | null>(null)
  const [pending, setPending] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [submission, setSubmission] = useState<{ id: string; outcome: Outcome } | null>(null)

  useEffect(() => {
    if (!request) return
    const controller = new AbortController()
    const selection = request
    async function start() {
      try {
        let words: Word[]
        if (selection.due) {
          const result = await apiGet<{ data: Word[] }>('/api/progress/due', controller.signal)
          words = result.data
        } else {
          const options = { ...selection, page: 1, limit: 10 }
          const first = await getWords(options, controller.signal)
          const page = 1 + Math.floor(Math.random() * first.pagination.totalPages)
          const result = page > 1 ? await getWords({ ...options, page }, controller.signal) : first
          words = result.data.length ? result.data : first.data
        }
        if (controller.signal.aborted) return
        if (words.length) setSession({ words, answers: [], revealed: false })
        setStatus(words.length ? 'idle' : 'empty')
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }
    void start()
    return () => controller.abort()
  }, [request, setSession])

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('loading')
    setRequest({ ...filters, due })
  }

  const word = session?.words[session.answers.length]
  async function answer(outcome: Outcome, word: Word) {
    if (user) {
      const attempt = submission ?? { id: crypto.randomUUID(), outcome }
      setSubmission(attempt)
      setPending(true)
      setSaveError('')
      try {
        await apiPost('/api/progress/answers', { wordId: word.id, answer: attempt.outcome, attemptId: attempt.id })
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : 'Javob saqlanmadi.')
        return
      } finally {
        setPending(false)
      }
      setSubmission(null)
    }
    setSession((active) => {
      if (!active?.revealed || active.words[active.answers.length]?.id !== word.id) return active
      return { ...active, revealed: false, answers: [...active.answers, { word, outcome }] }
    })
  }

  return <main className="page-content">
    <PageHeading title="Mashq">Tarjimani eslang, so‘ng javobingizni tekshiring.</PageHeading>
    {session && word ? <section className="panel flashcard" aria-label="Flashcard">
      <div className="flashcard-progress">
        <p aria-live="polite">{session.answers.length + 1} / {session.words.length} ta karta</p>
        <progress aria-label="Mashq jarayoni" value={session.answers.length} max={session.words.length} />
      </div>
      <div className="flashcard-content" key={word.id} aria-live="polite">
        <h2 lang="en">{word.english}</h2>
        {session.revealed && <WordMeaning word={word} />}
      </div>
      {session.revealed
        ? <div className="actions">
          <button className="button secondary" disabled={pending || Boolean(submission && submission.outcome !== 'repeat')} onClick={() => void answer('repeat', word)}>Takrorlash kerak</button>
          <button className="button primary" disabled={pending || Boolean(submission && submission.outcome !== 'known')} onClick={() => void answer('known', word)}>Bildim</button>
        </div>
        : <button className="button primary" onClick={() => setSession((active) => active && { ...active, revealed: true })}>
          Tarjimani ko‘rish
        </button>}
      {pending && <p role="status">Javob saqlanmoqda…</p>}
      {saveError && <p role="alert">{saveError} Shu tugmani yana bosing.</p>}
    </section> : session ? <>
      <SessionSummary answers={session.answers} />
      <div className="actions session-actions">
        <button className="button primary" onClick={() => { setRequest(null); setSession(null) }}>Yangi mashq</button>
        <Link className="button secondary" to="/natijalar">Natijalarni ko‘rish</Link>
      </div>
    </> : <form className="panel practice-form" onSubmit={start}>
      {user && <div className="filters account-fields"><label>Mashq turi
        <select value={due ? 'due' : 'regular'} disabled={status === 'loading'}
          onChange={(event) => { setDue(event.target.value === 'due'); setStatus('idle') }}>
          <option value="regular">Lug‘atdan mashq</option>
          <option value="due">Bugun takrorlanadigan so‘zlar</option>
        </select>
      </label></div>}
      {!due && <div className="filters"><FilterFields filters={filters} topics={topics} onChange={setFilters} /></div>}
      <button className="button primary" disabled={status === 'loading'}>Mashqni boshlash</button>
      {status === 'loading' && <p role="status">Kartalar yuklanmoqda…</p>}
      {status === 'empty' && <p role="status">{due ? 'Bugun takrorlanadigan so‘zlar yo‘q.' : 'Bu tanlov bo‘yicha so‘z topilmadi. Boshqa daraja yoki mavzuni tanlang.'}</p>}
      {status === 'error' && <p role="alert">Kartalar yuklanmadi. Yana urinib ko‘ring.</p>}
    </form>}
  </main>
}

function SessionSummary({ answers }: { answers: Answer[] }) {
  const repeat = answers.filter(({ outcome }) => outcome === 'repeat')
  return <>
    <dl className="summary">
      <div className="panel"><dt>Jami kartalar</dt><dd>{answers.length}</dd></div>
      <div className="panel"><dt>Bildim</dt><dd>{answers.length - repeat.length}</dd></div>
      <div className="panel"><dt>Takrorlash kerak</dt><dd>{repeat.length}</dd></div>
    </dl>
    {repeat.length > 0 && <section className="panel review">
      <h2>Takrorlanadigan so‘zlar</h2>
      <ul>{repeat.map(({ word }) => <li key={word.id}><strong lang="en">{word.english}</strong><span>{word.uzbek}</span></li>)}</ul>
    </section>}
  </>
}

function Results({ answers }: { answers: Answer[] | null }) {
  return <main className="page-content">
    <PageHeading title="Natijalar">Oxirgi yakunlangan mashq natijasi.</PageHeading>
    {answers ? <SessionSummary answers={answers} /> : <div className="panel feedback">
      <p>Hali yakunlangan mashq yo‘q.</p>
      <Link className="button primary" to="/mashq">Mashqqa o‘tish</Link>
    </div>}
  </main>
}

function ApiStatus() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking')
  useEffect(() => {
    const controller = new AbortController()
    apiGet('/api/health', controller.signal).then(() => {
      if (!controller.signal.aborted) setStatus('online')
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('offline')
    })
    return () => controller.abort()
  }, [])

  const labels = { checking: 'Tekshirilmoqda', online: 'Backend ulandi', offline: 'Backend bilan aloqa yo‘q' }
  return <span className={`api-status ${status}`} role="status">{labels[status]}</span>
}

export default function App() {
  const [user, setUser] = useState<User | null>()
  const [sessionError, setSessionError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    apiGet<{ user: User | null }>('/api/auth/session', controller.signal).then((result) => {
      if (!controller.signal.aborted) setUser(result.user)
    }).catch(() => {
      if (!controller.signal.aborted) { setSessionError(true); setUser(null) }
    })
    return () => controller.abort()
  }, [attempt])
  return <Workspace key={user?.id ?? 'guest'} user={user} onUser={(next) => { setUser(next); setSessionError(false) }}
    sessionError={sessionError} retrySession={() => { setUser(undefined); setSessionError(false); setAttempt((n) => n + 1) }} />
}

function Workspace({ user, onUser, sessionError, retrySession }: {
  user: User | null | undefined; onUser: (user: User | null) => void; sessionError: boolean; retrySession: () => void
}) {
  const [logoutPending, setLogoutPending] = useState(false)
  const [logoutError, setLogoutError] = useState(false)
  async function logout() {
    setLogoutPending(true)
    setLogoutError(false)
    try {
      await apiPost('/api/auth/logout', {})
      onUser(null)
    } catch {
      setLogoutError(true)
    } finally {
      setLogoutPending(false)
    }
  }
  const topics = useTopics()
  const [{ session, lastResult }, setPractice] = useState<{
    session: Session | null; lastResult: Answer[] | null
  }>({ session: null, lastResult: null })
  const setSession = useCallback<React.Dispatch<React.SetStateAction<Session | null>>>((update) => {
    setPractice((previous) => {
      const active = typeof update === 'function' ? update(previous.session) : update
      const completed = active && active.answers.length === active.words.length
      return { session: active, lastResult: completed ? active.answers : previous.lastResult }
    })
  }, [])

  return <div className="app-shell">
    <header className="site-header">
      <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">S</span>so‘zla</Link>
      <nav className="main-nav" aria-label="Asosiy navigatsiya">
        <NavLink to="/" end>Darajalar</NavLink>
        <NavLink to="/sozlar">Lug‘at</NavLink>
        <NavLink to="/mashq">Mashq</NavLink>
        <NavLink to="/natijalar">Natijalar</NavLink>
      </nav>
      <div className="account-nav">
        <ApiStatus />
        {user ? <button className="button secondary" disabled={logoutPending} onClick={() => void logout()}>Chiqish</button>
          : user === null && <Link className="button secondary" to="/kirish">Kirish</Link>}
      </div>
    </header>
    {logoutError && <p role="alert">Chiqishda xatolik yuz berdi. Yana urinib ko‘ring.</p>}
    {sessionError && <div className="panel feedback" role="status">
      <p>Hisob holatini tekshirib bo‘lmadi.</p>
      <button className="button secondary" onClick={retrySession}>Qayta tekshirish</button>
    </div>}
    <Routes>
      <Route path="/" element={<CollectionOverview />} />
      <Route path="/darajalar/:collection" element={<CollectionRoute />} />
      <Route path="/darajalar/:collection/:size/:pack" element={<PackRoute />} />
      <Route path="/darajalar/elementary/unit/:unit" element={<UnitRoute />} />
      <Route path="/darajalar/elementary/unit/:unit/:size/:pack" element={<PackRoute />} />
      <Route path="/sozlar" element={<Dictionary topics={topics} />} />
      <Route path="/mashq" element={user === undefined ? <p role="status">Hisob tekshirilmoqda…</p> : <Practice topics={topics} session={session} setSession={setSession} user={user} />} />
      <Route path="/natijalar" element={user === undefined ? <p role="status">Hisob tekshirilmoqda…</p> : user ? <SavedResults /> : <Results answers={lastResult} />} />
      <Route path="/kirish" element={user === undefined ? <p role="status">Hisob tekshirilmoqda…</p> : <Account key="login" mode="login" user={user} onSignIn={onUser} />} />
      <Route path="/royxatdan-otish" element={user === undefined ? <p role="status">Hisob tekshirilmoqda…</p> : <Account key="register" mode="register" user={user} onSignIn={onUser} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </div>
}
