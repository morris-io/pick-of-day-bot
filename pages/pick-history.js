import styled from 'styled-components'
import Layout from '../components/Layout'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

const Wrap = styled.div`
  min-height: calc(100vh - 160px);
  padding: 0;  
  background: #f9fafb;
  margin-top: .1rem;
`

const Header = styled.div`
  max-width: 980px;
  margin: 0 auto 1rem;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`

const Title = styled.h1`
  font-size: 1.7rem;
  color: #1f2937;
  margin: 0;
  margin-bottom: 1rem;

`

const Summary = styled.div`
  max-width: 980px;
  margin: 0.25rem auto 1rem;
  display: grid;
  grid-template-columns: 1fr;
  gap: .5rem;

  @media (min-width: 720px) {
    grid-template-columns: auto auto auto;
    align-items: center;
  }
`

const SummaryPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: .75rem;
  padding: .5rem .75rem;
  color: #111827;
  font-weight: 600;
`

const ControlsContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: .5rem; 
`

const FilterGroup = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center; 
  flex-shrink: 1; 
  min-width: 0;
`

const Select = styled.select`
  display: inline-flex;
  padding: 0.6rem 0.60rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background: white;
  font-size: 0.95rem;
  min-width: 80px; 
`

const Button = styled.button`
  display: inline-block;
  background: #fff;
  border: 1px solid #d1d5db;
  color: #374151;
  font-size: 0.9rem;
  border-radius: 0.5rem;
  padding: 0.7rem 1.4rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: all 0.2s;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);

  &:hover { 
    background: #f9fafb; 
    border-color: #9ca3af;
    color: #111827;
  }
`

const List = styled.div`
  max-width: 980px;
  margin: 0 auto;
  display: grid;
  gap: 0.75rem;
`

const Card = styled.div`
  display: block;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem 1.1rem;
  color: inherit;
  text-decoration: none;
`

const RowTop = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
`

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: .5rem;
  flex-wrap: wrap;
`

const Algo = styled.span`
  font-size: .85rem;
  font-weight: 700;
  color: #4f46e5;
  text-transform: uppercase;
  letter-spacing: .02em;
`

const OddsBadge = styled.span`
  background: #f3f4f6;
  color: #374151;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
`

const ResultBadge = styled.span`
  font-size: .75rem;
  font-weight: 700;
  padding: .25rem .5rem;
  border-radius: .5rem;
  letter-spacing: .02em;
  color: #0b1020;
  ${({ $variant }) => {
    if ($variant === 'win')   return 'background:#bbf7d0;border:1px solid #86efac;'
    if ($variant === 'loss')  return 'background:#fecaca;border:1px solid #fca5a5;'
    if ($variant === 'push')  return 'background:#fee2e2;border:1px solid #fecaca;'
    return 'background:#e5e7eb;border:1px solid #d1d5db; color:#374151;'
  }}
`

const Teams = styled.div`
  font-weight: 600;
  color: #111827;
  margin: 0.25rem 0;
`

const Muted = styled.div`
  font-size: .9rem;
  color: #6b7280;
`

const Italic = styled.div`
  font-size: .85rem;
  color: #4b5563;
  font-style: italic;
  margin-top: .35rem;
`

const Pager = styled.div`
  max-width: 980px;
  margin: 1rem auto 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #6b7280;
`

function fmtEST(isoOrDate) {
  if (!isoOrDate) return 'TBD'
  const d = new Date(isoOrDate)
  if (isNaN(d)) return 'TBD'
  return (
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      month: 'short', day: 'numeric',
      hour: 'numeric', minute: 'numeric',
      hour12: true,
    }).format(d) + ' EST'
  )
}

function useQuerySync(defaults) {
  const router = useRouter()
  const [state, setState] = useState(() => {
    const q = router.query || {}
    return {
      algo: (q.algo ?? defaults.algo),
      days: String(q.days ?? defaults.days),
      page: Number(q.page ?? defaults.page),
      pageSize: Number(q.pageSize ?? defaults.pageSize),
    }
  })
  useEffect(() => {
    const q = router.query || {}
    setState(s => ({
      ...s,
      algo: (q.algo ?? s.algo),
      days: String(q.days ?? s.days),
      page: Number(q.page ?? s.page),
      pageSize: Number(q.pageSize ?? s.pageSize),
    }))
  }, [router.query])
  return [state, (next) => setState(next)]
}

function normResult(val) {
  if (!val) return 'pending'
  const v = String(val).toLowerCase()
  if (v === 'win' || v === 'won') return 'win'
  if (v === 'loss' || v === 'lost') return 'loss'
  if (v === 'push' || v === 'tie') return 'push'
  return 'pending'
}


export default function PickHistory({ rows, total, page, pageSize, algo, days, stats }) {
  const router = useRouter()
  const [controls, setControls] = useQuerySync({ algo, days, page, pageSize })

  function applyFilters(e) {
    e.preventDefault()
    const q = new URLSearchParams({
      algo: controls.algo,
      days: String(controls.days),
      page: '1',
      pageSize: String(controls.pageSize),
    })
    router.push(`/pick-history?${q.toString()}`)
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const hasPrev = page > 1
  const hasNext = page < totalPages

  const wins = stats?.wins ?? 0
  const losses = stats?.losses ?? 0
  const pushes = stats?.pushes ?? 0
  const finished = wins + losses + pushes
  const successRate = finished > 0 ? Math.round((wins / (wins + losses)) * 100) : 0

  return (
    <Layout>
      <Wrap>
        <Header>
          <Title>Pick History</Title>
        </Header>

        <Header>
          <ControlsContainer>
              <FilterGroup>
                  <Select
                      value={controls.algo}
                      onChange={e => setControls(s => ({ ...s, algo: e.target.value }))}
                      aria-label="Algorithm"
                  >
                      <option value="all">All Models</option>
                      <option value="whip">MLB</option>
                      <option value="nfl">NFL</option>
                      <option value="ncaab">NCAAB</option>
                  </Select>

                  <Select
                      value={controls.days}
                      onChange={e => setControls(s => ({ ...s, days: e.target.value }))}
                      aria-label="Lookback"
                  >
                      <option value="7">7 days</option>
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                      <option value="860">All time</option>
                  </Select>
              </FilterGroup>
              <Button type="button" onClick={applyFilters}>Apply</Button>
          </ControlsContainer>
        </Header>

        <Summary>
          <SummaryPill>
            Record:&nbsp;{wins}–{losses}{pushes ? `–${pushes}` : ''}
          </SummaryPill>
          <SummaryPill>
            Success Rate:&nbsp;{successRate}% {finished > 0 ? `(${wins} of ${wins + losses})` : ''}
          </SummaryPill>
        </Summary>

        <List>
          {rows.length === 0 ? (
            <Muted>No picks found for this range.</Muted>
          ) : rows.map(p => {
              const r = normResult(p.result)
              return (
                <Card key={p._id}>
                  <RowTop>
                    <Left>
                      <Algo>{p.sport}</Algo>
                      {p.odds && <OddsBadge>{p.odds}</OddsBadge>}
                      <ResultBadge $variant={r}>
                        {r === 'win' ? 'WIN' : r === 'loss' ? 'LOSS' : r === 'push' ? 'PUSH' : 'PENDING'}
                      </ResultBadge>
                    </Left>
                    <Muted>{fmtEST(p.gameTime)}</Muted>
                  </RowTop>

                  <Teams>{p.teams}</Teams>

                  <Muted>
                    {p.pick ? <>Pick: <strong>{p.pick}</strong></> : null}
                    {p.pick ? ' • ' : ''}
                    {p.starRating != null ? <>{p.starRating}/5 ⭐</> : null}
                  </Muted>

                  {p.finalScore ? (
                    <Muted style={{ marginTop: '.25rem', fontWeight: 600 }}>
                      Final: {p.finalScore}
                    </Muted>
                  ) : null}

                  {p.rationale ? <Italic>{p.rationale}</Italic> : null}

                </Card>
              )
            })}
        </List>

        <Pager>
          <div>
            Page {page} of {totalPages} • {total} total
          </div>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <Link
              href={{
                pathname: '/pick-history',
                query: { algo: controls.algo, days: controls.days, pageSize, page: String(page - 1) }
              }}
              style={{ pointerEvents: hasPrev ? 'auto' : 'none', opacity: hasPrev ? 1 : 0.5 }}
            >
              <span style={{cursor: 'pointer'}}>‹ Prev</span>
            </Link>
            <Link
              href={{
                pathname: '/pick-history',
                query: { algo: controls.algo, days: controls.days, pageSize, page: String(page + 1) }
              }}
              style={{ pointerEvents: hasNext ? 'auto' : 'none', opacity: hasNext ? 1 : 0.5 }}
            >
              <span style={{cursor: 'pointer'}}>Next ›</span>
            </Link>
          </div>
        </Pager>
      </Wrap>
    </Layout>
  )
}

export async function getServerSideProps(context) {
  const clientPromise = await import('../lib/mongodb')
  const client = await clientPromise.default
  const db = client.db()
  const now = new Date()

  const { query } = context
  const algo = query.algo || 'all'
  const days = parseInt(query.days || '860', 10)
  const page = parseInt(query.page || '1', 10)
  const pageSize = parseInt(query.pageSize || '10', 10)

  const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  const mlbCol = db.collection('picks');
  const nflCol = db.collection('nfl-picks');
  const ncaabCol = db.collection('ncaab-picks');

  const matchBase = { createdAt: { $gte: since } }

  let allPicks = [];

  const [mlbPicks, nflPicks, ncaabPicks] = await Promise.all([
    mlbCol.find(matchBase).toArray(),
    nflCol.find({ date: { $gte: since.toISOString().split('T')[0] } }).toArray(),
    ncaabCol.find({ date: { $gte: since.toISOString().split('T')[0] } }).toArray()
  ]);

  allPicks.push(...mlbPicks);
  
  allPicks.push(...nflPicks.map(p => ({
    ...p,
    algorithm: 'disparity',
    starRating: p.rating,
    gameTime: p.gameTime ? new Date(p.gameTime) : p.createdAt,
    sport: 'NFL'
  })));
  
  allPicks.push(...ncaabPicks.map(p => ({
    ...p,
    algorithm: 'rank-disparity',
    starRating: p.rating,
    gameTime: p.gameTime ? new Date(p.gameTime) : p.createdAt,
    sport: 'NCAAB'
  })));

  let filteredPicks = allPicks.filter(p => p.gameTime && new Date(p.gameTime) < now);

  if (algo !== 'all') {
      if (algo === 'nfl') {
          filteredPicks = filteredPicks.filter(p => p.sport === 'NFL');
      } else if (algo === 'ncaab') {
          filteredPicks = filteredPicks.filter(p => p.sport === 'NCAAB');
      } else if (algo === 'whip' || algo === 'series') {
          filteredPicks = filteredPicks.filter(p => 
             (p.algorithm && p.algorithm.toLowerCase().includes(algo)) ||
             (p.model && p.model.toLowerCase().includes(algo))
          );
      }
  }

  filteredPicks.sort((a, b) => new Date(b.gameTime) - new Date(a.gameTime));

  let wins = 0, losses = 0, pushes = 0, pending = 0;
  for (const pick of filteredPicks) {
      const result = normResult(pick.result);
      if (result === 'win') wins++;
      else if (result === 'loss') losses++;
      else if (result === 'push') pushes++;
      else pending++;
  }

  const total = filteredPicks.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paginatedRows = filteredPicks.slice(start, end);

  const rows = paginatedRows.map(d => ({
    _id: d._id.toString(),
    sport: d.sport ?? 'MLB', 
    teams: d.teams ?? '',
    pick: d.pick ?? null,
    rationale: d.rationale ?? null,
    gameTime: d.gameTime ? new Date(d.gameTime).toISOString() : null,
    algorithm: d.algorithm ?? null,
    starRating: d.starRating ?? d.rating ?? null,
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : null,
    result: d.result ?? null,
    finalScore: d.finalScore ?? null,
    odds: d.odds ?? null,
  }));

  return {
    props: {
      rows: JSON.parse(JSON.stringify(rows)),
      total,
      page,
      pageSize,
      algo,
      days,
      stats: { wins, losses, pushes, pending }
    }
  }
}