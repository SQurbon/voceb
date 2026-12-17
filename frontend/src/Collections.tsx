import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { apiGet, getWords, type Collection, type WordPage } from './api'

const sections = {
  beginner: { name: 'Beginner', levels: 'A1', description: 'Kundalik hayotdagi eng asosiy so‘zlar.' },
  elementary: { name: 'Elementary', levels: 'A2', description: 'Tanish mavzularda gapirish uchun so‘zlar.' },
  intermediate: { name: 'Intermediate', levels: 'B1–B2', description: 'Fikrni batafsil ifodalash uchun lug‘at.' },
  advanced: { name: 'Advanced', levels: 'C1–C2', description: 'Murakkab matn va suhbatlar uchun lug‘at.' },
  ielts: { name: 'IELTS lug‘ati', levels: '', description: 'Imtihonda uchraydigan mavzular va akademik leksika.' },
} satisfies Record<Collection, { name: string; levels: string; description: string }>

type Counts<T> = { id: T; total: number }[]
const unitsPath = '/darajalar/elementary/unit'
const wordsPerPack = 10
type Load<T> = { data: T } | { error: true } | undefined

function useCounts<T>(path: string) {
  const [result, setResult] = useState<Load<Counts<T>>>()
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    apiGet<{ data: Counts<T> }>(path, controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ data })
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ error: true })
    })
    return () => controller.abort()
  }, [path, attempt])
  return { result, retry: () => { setResult(undefined); setAttempt((n) => n + 1) } }
}

function Feedback({ error, retry }: { error: boolean; retry: () => void }) {
  return error ? <div className="panel feedback" role="alert">
    <p>So‘zlar yuklanmadi.</p><button className="button secondary" onClick={retry}>Qayta urinish</button>
  </div> : <p role="status">Yuklanmoqda…</p>
}

function missing() {
  return <main className="page-content"><p>Bu bo‘lim yoki to‘plam topilmadi.</p>
    <Link className="button secondary" to="/">Darajalarga qaytish</Link>
  </main>
}

function isCollection(value: string | undefined): value is Collection {
  return value !== undefined && Object.hasOwn(sections, value)
}

export function CollectionOverview() {
  const { result, retry } = useCounts<Collection>('/api/collections')
  const totals = result && 'data' in result ? new Map<string, number>(result.data.map(({ id, total }) => [id, total])) : undefined
  return <main className="page-content">
    <div className="page-heading"><h1>Darajani tanlang</h1>
      <p>Inglizcha so‘zlarni o‘zbekcha va ruscha tarjimalari bilan yodlang.</p>
    </div>
    {!totals && <Feedback error={Boolean(result)} retry={retry} />}
    <div className="collection-grid">
      {Object.entries(sections).map(([id, section]) => <Link key={id} to={`/darajalar/${id}`}
        className={`panel collection-card ${id === 'ielts' ? 'ielts-card' : ''}`}>
        {section.levels && <span className="level-label">{section.levels}</span>}
        <h2>{section.name}</h2>
        <p>{section.description}</p>
        {totals && <strong>{totals.get(id) ?? 0} ta so‘z <span aria-hidden="true">→</span></strong>}
      </Link>)}
    </div>
  </main>
}

const packsPerPage = 12

function readNumber(value: string | null | undefined) {
  if (!value || !/^[1-9]\d*$/.test(value)) return undefined
  const number = Number(value)
  return Number.isSafeInteger(number) ? number : undefined
}

export function CollectionRoute() {
  const { collection } = useParams()
  if (collection === 'elementary') return <ElementaryUnits />
  return isCollection(collection) ? <CollectionPacks key={collection} collection={collection} /> : missing()
}

function ElementaryUnits() {
  const { result, retry } = useCounts<number>('/api/collections/elementary/units')
  return <main className="page-content">
    <Link className="text-link back-link" to="/">← Darajalar</Link>
    <div className="page-heading"><h1>Elementary (A2)</h1><p>O‘rganish uchun unitni tanlang.</p></div>
    {result && 'data' in result ? <div className="collection-grid">
      {result.data.map(({ id, total }) => <Link key={id} className="panel collection-card pack-card" to={`${unitsPath}/${id}`}>
        <h2>{id}-unit</h2><span>{total ? `${total} ta so‘z` : 'So‘zlar hali qo‘shilmagan'}</span>
      </Link>)}
    </div> : <Feedback error={Boolean(result)} retry={retry} />}
  </main>
}

export function UnitRoute() {
  const { unit: value } = useParams()
  const unit = readNumber(value)
  return unit && unit <= 10 ? <CollectionPacks key={unit} collection="elementary" unit={unit} /> : missing()
}

function CollectionPacks({ collection, unit }: { collection: Collection; unit?: number }) {
  const { result, retry } = useCounts<Collection | number>(unit ? '/api/collections/elementary/units' : '/api/collections')
  const basePath = unit ? `${unitsPath}/${unit}` : `/darajalar/${collection}`
  const [params, setParams] = useSearchParams()
  const size = readNumber(params.get('hajm'))
  const selectedSize = unit === 2 ? wordsPerPack : size && size <= 100 ? size : undefined
  const total = result && 'data' in result ? result.data.find(({ id }) => id === (unit ?? collection))?.total ?? 0 : undefined
  const count = selectedSize && total !== undefined ? Math.ceil(total / selectedSize) : 0
  const totalPages = Math.ceil(count / packsPerPage)
  const page = Math.max(1, Math.min(totalPages, readNumber(params.get('sahifa')) ?? 1))
  const offset = (page - 1) * packsPerPage
  const section = sections[collection]

  function chooseSize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('size')
    if (typeof value === 'string') setParams({ hajm: value })
  }

  return <main className="page-content">
    <Link className="text-link back-link" to={unit ? "/darajalar/elementary" : "/"}>← {unit ? "Elementary unitlari" : "Darajalar"}</Link>
    <div className="page-heading"><h1>{unit ? `${unit}-unit` : `${section.name}${section.levels ? ` (${section.levels})` : ""}`}</h1>
      {total !== undefined && <p>{total} ta so‘z</p>}
    </div>
    {total === undefined ? <Feedback error={Boolean(result)} retry={retry} />
      : total === 0 ? <p className="panel">Bu bo‘limga hali so‘z qo‘shilmagan.</p> : <>
        {unit !== 2 && <form className="panel pack-settings" onSubmit={chooseSize}>
          <div className="filters account-fields"><label>Har bir to‘plamdagi so‘zlar soni
            <input key={selectedSize} type="number" name="size" min={1} max={100} step={1} defaultValue={selectedSize ?? 10} required />
          </label></div>
          <button className="button primary">To‘plamlarni ko‘rish</button>
        </form>}
        {selectedSize && <>
          <h2 className="pack-heading">{count} ta to‘plam</h2>
          <div className="collection-grid">
            {Array.from({ length: Math.min(packsPerPage, count - offset) }, (_, index) => {
              const pack = offset + index + 1
              const words = Math.min(selectedSize, total - (pack - 1) * selectedSize)
              return <Link key={pack} className="panel collection-card pack-card" to={`${basePath}/${selectedSize}/${pack}`}>
                <h3>{pack}-to‘plam</h3><span>{words} ta so‘z <span aria-hidden="true">→</span></span>
              </Link>
            })}
          </div>
          {totalPages > 1 && <nav className="pagination" aria-label="To‘plam sahifalari">
            <button className="button secondary" disabled={page <= 1}
              onClick={() => setParams({ hajm: String(selectedSize), sahifa: String(page - 1) })}>Oldingi</button>
            <span>{page} / {totalPages}</span>
            <button className="button secondary" disabled={page >= totalPages}
              onClick={() => setParams({ hajm: String(selectedSize), sahifa: String(page + 1) })}>Keyingi</button>
          </nav>}
        </>}
      </>}
  </main>
}

export function PackRoute() {
  const { collection: section, size, pack, unit: unitParam } = useParams()
  const unit = readNumber(unitParam)
  const collection = unitParam ? 'elementary' : section
  if (unitParam && (!unit || unit > 10)) return missing()
  const limit = readNumber(size)
  const page = readNumber(pack)
  return isCollection(collection) && limit && limit <= 100 && page && Number.isSafeInteger((page - 1) * limit)
    ? <PackReader key={`${collection}/${unit}/${limit}/${page}`} collection={collection} unit={unit} limit={limit} page={page} /> : missing()
}

function PackReader({ collection, unit, limit, page }: { collection: Collection; unit?: number; limit: number; page: number }) {
  const [result, setResult] = useState<Load<WordPage>>()
  const [attempt, setAttempt] = useState(0)
  const [index, setIndex] = useState(0)
  const basePath = unit ? `${unitsPath}/${unit}` : `/darajalar/${collection}`
  const returnUrl = `${basePath}?hajm=${limit}&sahifa=${Math.ceil(page / packsPerPage)}`
  useEffect(() => {
    const controller = new AbortController()
    getWords({ level: '', topic: '', collection, unit, limit, page }, controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ data })
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ error: true })
    })
    return () => controller.abort()
  }, [collection, unit, limit, page, attempt])

  const words = result && 'data' in result ? result.data.data : undefined
  const word = words?.[index]
  return <main className="page-content">
    <Link className="text-link back-link" to={returnUrl}>← To‘plamlarga qaytish</Link>
    <div className="page-heading"><h1>{page}-to‘plam</h1><p>{sections[collection].name}{unit && ` · ${unit}-unit`}</p></div>
    {!words ? <Feedback error={Boolean(result)} retry={() => { setResult(undefined); setAttempt((n) => n + 1) }} />
      : word ? <section className="panel flashcard" aria-label="So‘z kartasi">
        <div className="flashcard-progress"><p>{index + 1} / {words.length} ta so‘z</p>
          <progress aria-label="To‘plam jarayoni" value={index + 1} max={words.length} />
        </div>
        <div className="flashcard-content" aria-live="polite">
          <h2 lang="en">{word.english}</h2>
          <dl className="pack-translations">
            <div><dt>O‘zbekcha</dt><dd>{word.uzbek}</dd></div>
            <div><dt>Ruscha</dt><dd lang={word.russian ? 'ru' : undefined}>{word.russian || 'Tarjima hali qo‘shilmagan'}</dd></div>
          </dl>
          {(word.example_en || word.example_uz) && <div className="examples"><p lang="en">{word.example_en}</p><p>{word.example_uz}</p></div>}
        </div>
        <div className="actions">
          <button className="button secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Oldingi so‘z</button>
          {index + 1 < words.length
            ? <button className="button primary" onClick={() => setIndex(index + 1)}>Keyingi so‘z</button>
            : <Link className="button primary" to={returnUrl}>To‘plamni yakunlash</Link>}
        </div>
      </section> : <p className="panel">Bu to‘plamda so‘z qolmagan. To‘plamlar ro‘yxatini qayta oching.</p>}
  </main>
}
