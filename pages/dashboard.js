import { useRouter }        from 'next/router'
import { getServerSession } from 'next-auth'
import { authOptions }      from './api/auth/[...nextauth]'
import clientPromise        from '../lib/mongodb'
import Layout               from '../components/Layout'
import styled               from 'styled-components'
import Link                 from 'next/link'
import { useState, useEffect } from 'react'
import useSWR from 'swr' 
import { ErrorBoundary } from "react-error-boundary"
import * as Sentry from "@sentry/nextjs"
import MatchupStats from '../components/MatchupStats';

const PageWrapper = styled.div`
  min-height: calc(100vh - 160px);
  padding: 0 0rem;
  background: #f9fafb;
`

const HeaderContainer = styled.section`
  display: flex;
  justify-content: space-between;
  align-items: center; 
  margin: 0rem 0 1rem 0;
  width: 100%;
  padding: 0 0rem;
  margin-top: -0.3rem;

`

const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  text-align: left;
  

`

const HeroTitle = styled.h1`
  font-size: 1.7rem;
  color: #1f2937;
  margin-top: 0rem;
  line-height: .8;
  
`

const HeroText = styled.p`
  font-size: 1.05rem;
  color: #4b5563;
  margin-top: 0.5rem;
  margin-bottom: 0;
`

const HeaderButton = styled.a`
  display: inline-block;
  background: #fff;
  border: 1px solid #d1d5db;
  color: #374151;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.7rem 1rem;
  border-radius: 0.5rem;
  text-decoration: none;
  white-space: nowrap;
  transition: all 0.2s;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  margin-top: 3rem;
  

  &:hover { 
    background: #f9fafb; 
    border-color: #9ca3af;
    color: #111827;
  }
`

const PicksGrid = styled.div`
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
  position: relative; 
  max-width: 100%;
  margin: 0 auto;
  padding-bottom: 2rem;
  padding-top: .5rem;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
`

const LockedOverlay = styled.div`
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  z-index: 10;
  backdrop-filter: blur(4px);
  background: rgba(249, 250, 251, 0.4);
  display: flex;
  justify-content: center;
  align-items: flex-start; 
  padding-top: 8.5vh;
  border-radius: 1rem;
`

const OverlayContent = styled.div`
  background: white;
  padding: 2rem;
  margin-top: 1.5rem;
  border-radius: 1.25rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  width: 90%;
  max-width: 450px;
  text-align: center;
  border: 1px solid #e5e7eb;
  position: sticky;
  top: 100px;
`

const Card = styled.div`
  display: block;
  background: #ffffff; 
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.25rem;
  text-decoration: none;
  color: inherit;
  transition: transform 0.15s, box-shadow 0.15s;
  
  -webkit-tap-highlight-color: transparent;
  outline: none;
  user-select: none;
  
  cursor: default; 
  padding-top: default;

  opacity: 1; 
  filter: none;

  &:hover { 
    transform: ${props => props.$isLocked ? 'none' : 'translateY(-2px)'}; 
    box-shadow: ${props => props.$isLocked ? 'none' : '0 8px 16px rgba(0,0,0,.06)'}; 
  }
`

const Button = styled.button`
  background: #4f46e5;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  padding: 0.9rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  width: 100%;
  margin-bottom: 0.75rem;
  transition: background 0.2s;
  &:hover { background: #4338ca; }
`

const LinkButton = styled.a`
  display: block;
  background: #111827;
  color: white;
  font-size: 0.95rem;
  font-weight: 500;
  padding: 0.75rem 1.25rem;
  border-radius: 0.5rem;
  text-decoration: none;
  width: 100%;
  text-align: center;
  &:hover { background: #0b0f1a; }
`

const Sport = styled.h2`
  font-size: 1.1rem;
  color: #4f46e5;
  margin: 0; 
`

const Teams = styled.p`
  font-size: 1rem;
  color: #374151;
  margin-bottom: 0.5rem;
  margin-top: 0.5rem;
`

const Info = styled.p`
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 0.35rem;
`

const InsightsWrap = styled.div`
  margin-top: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: .5rem;
  background: #fafafa;
  overflow: hidden;
`

const InsightsHeader = styled.div`
  background: #f3f4f6;
  padding: .5rem .75rem;
  font-weight: 750;
  color: #374151;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  border-bottom: 1px solid #e5e7eb;
`

const InsightsBody = styled.div`
  padding: .75rem;
`

const InsightLine = styled.p`
  font-size: 0.8rem;
  color: #374151;
  margin-top: .2rem;
  margin-bottom: 0.4rem;
  line-height: 1.4;
  &:last-child { margin-bottom: .2rem; }
`

const SimWrap = styled.div`
  margin-top: .5rem;
  border: 1px solid #e5e7eb;
  border-radius: .5rem;
  background: #fafafa;
  overflow: hidden;
`

const SimHeader = styled.button`
  width: 100%;
  text-align: left;
  background: #f3f4f6;
  border: 0;
  padding: .5rem .75rem;
  font-weight: 600;
  color: #374151;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
`

const SimBody = styled.div`
  padding: .6rem .75rem;
  border-top: 1px solid #e5e7eb;
  max-width: 100%;
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: ${props => 
    props.isNCAAB ? '56px repeat(2, 1fr) 56px' :
    props.isNFL ? '56px repeat(4, 1fr) 56px' : 
    '56px repeat(9, minmax(16px, 1fr)) 56px'
  };
  gap: .25rem;
  align-items: center;
  overflow-x: auto;
`

const Cell = styled.div`
  font-size: .8rem;
  text-align: center;
  white-space: nowrap;
`

const TeamLabel = styled.div`
  font-size: .85rem;
  font-weight: 600;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
`

const RunBtn = styled.button`
  margin-top: .5rem;
  background: #4f46e5;
  color: #fff;
  border: 0;
  border-radius: .5rem;
  padding: .45rem .75rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { background: #4338ca; }
`

const Note = styled.div`
  font-size: .75rem;
  color: #6b7280;
  margin-top: .25rem;
`

const SuccessRateSpan = styled.span`
  font-weight: 700;
  color: #1f2937;
  font-family: 'monospace';
  text-shadow: 0  0px rgba(31, 41, 55, 0.5);
  display: inline;
`;

const OddsBadge = styled.span`
  background: #eef2ff;
  color: #4f46e5;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: bold;
`;

const fetcher = (url) => fetch(url).then((res) => res.json());

function ErrorFallback({ error }) {
  useEffect(() => {
    Sentry.captureException(error, {
      tags: { location: "Dashboard Pick Card" },
    });
  }, [error]);

  return (
    <Card style={{ border: '1px solid #fee2e2', background: '#fef2f2', cursor: 'default' }}>
      <Sport style={{ color: '#991b1b' }}>System Error</Sport>
      <p style={{ color: '#991b1b', fontSize: '0.85rem', marginTop: '0.5rem' }}>
        We couldn't load the details for this pick. Our team has been notified.
      </p>
    </Card>
  );
}

function InlineCounter({ targetPercentage = 63.4 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 2000; 
    const steps = 100;
    const increment = (targetPercentage || 0) / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= targetPercentage) {
        setCount(targetPercentage);
        clearInterval(timer);
      } else { setCount(start); }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [targetPercentage]);

  return <SuccessRateSpan>{count.toFixed(1)}%</SuccessRateSpan>;
}

function fmtEST(dateVal) {
  if (!dateVal) return 'TBD';
  const d = new Date(dateVal);
  if (isNaN(d)) return 'TBD';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: 'numeric',
    hour12: true,
  }).format(d) + ' EST';
}

function winProbFromStars(stars) {
  switch (Number(stars)) {
    case 1: return 0.60
    case 2: return 0.70
    case 3: return 0.78
    case 4: return 0.85
    case 5: return 0.90
    default: return 0.50
  }
}

function parseTeamsPair(teams) {
  const [away, home] = (teams || '').split(' vs ').map(s => (s || '').trim())
  return { away: away || 'Away', home: home || 'Home' }
}

function parsePickTeam(pick) {
  if (!pick) return null
  return pick
    .replace(/\s*Game\s*\d+\s*/i, '')
    .replace(/\s*ML\s*/i, '')
    .split(' ')[0] 
    .trim()
}

function inferPickSide(teams, pickTeam) {
  const { away, home } = parseTeamsPair(teams)
  if (!pickTeam) return { pickIsAway: null, pickTeam, oppTeam: null }
  const low = s => (s || '').toLowerCase()
  const p = low(pickTeam)
  const isAway = p && (low(away).includes(p) || p.includes(low(away)))
  const isHome = p && (low(home).includes(p) || p.includes(low(home)))
  if (isAway) return { pickIsAway: true, pickTeam: away, oppTeam: home }
  if (isHome) return { pickIsAway: false, pickTeam: home, oppTeam: away }
  return { pickIsAway: null, pickTeam, oppTeam: null }
}

function randRuns(base = 0.25) {
  const r = Math.random()
  if (r < base) return 0
  if (r < base + 0.55) return 1
  if (r < base + 0.85) return 2
  return 3
}

function randNFLScore() {
    const r = Math.random();
    if (r < 0.4) return 0;  
    if (r < 0.75) return 7; 
    if (r < 0.95) return 3; 
    return 10; 
}

function randNCAABScore() {
    return Math.floor(25 + Math.random() * 20);
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms))
}

function Simulator({ pickData }) {
  const { sport, teams, pick, rating, starRating } = pickData;
  const isNFL = sport === 'NFL';
  const isNCAAB = sport === 'NCAAB';
  const currentRating = rating ?? starRating;

  const [open, setOpen] = useState(false)
  const [log, setLog] = useState([])
  const [tot, setTot] = useState({ away: 0, home: 0 })
  const [running, setRunning] = useState(false)
  const [finalText, setFinalText] = useState('')

  const pTeam = parsePickTeam(pick)
  const { away, home } = parseTeamsPair(teams)
  const { pickIsAway, pickTeam } = inferPickSide(teams, pTeam)
  const prob = winProbFromStars(currentRating); 

  let periods = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (isNFL) periods = [1, 2, 3, 4];
  if (isNCAAB) periods = [1, 2];

  const periodKey = isNFL ? 'quarter' : isNCAAB ? 'half' : 'inning';

  async function run() {
    setRunning(true)
    setLog([])
    setTot({ away: 0, home: 0 })
    setFinalText('')

    const pickWins = Math.random() < prob
    const winnerSide = pickIsAway == null
      ? (pickWins ? 'away' : 'home')
      : (pickWins ? (pickIsAway ? 'away' : 'home') : (pickIsAway ? 'home' : 'away'))

    let a = 0, h = 0

    for (const period of periods) {
      let ar, hr;
      if (isNCAAB) { ar = randNCAABScore(); hr = randNCAABScore(); }
      else if (isNFL) { ar = randNFLScore(); hr = randNFLScore(); }
      else { ar = randRuns(0.35); hr = randRuns(0.35); }
      
      if (period === periods.length) {
        const wantPickSide = winnerSide;
        const curPickScore = (wantPickSide === 'away') ? a : h;
        const curOppScore  = (wantPickSide === 'away') ? h : a;
        if (curPickScore + (wantPickSide === 'away' ? ar : hr) <= curOppScore + (wantPickSide === 'away' ? hr : ar)) {
           const boost = isNCAAB ? 4 : isNFL ? 3 : 1;
           if (wantPickSide === 'away') ar += boost; else hr += boost;
        }
      }
      a += ar; h += hr;
      setLog(prev => [...prev, { [periodKey]: period, away: ar, home: hr }]);
      setTot({ away: a, home: h });
      await sleep(350);
    }
    setFinalText(`${away} ${a} — ${home} ${h}`)
    setRunning(false)
  }

  return (
    <SimWrap onClick={(e) => { e.stopPropagation() }}>
      <SimHeader type="button" onClick={(e) => { e.stopPropagation(); setOpen(o => !o) }}>
        <span>Simulator</span> <span>{open ? '▾' : '▸'}</span>
      </SimHeader>
      {open && (
        <SimBody onClick={(e) => e.stopPropagation()}>
          <Grid isNFL={isNFL} isNCAAB={isNCAAB}>
            <Cell></Cell>
            {periods.map(n => <Cell key={n}>{n}</Cell>)}
            <Cell><strong>T</strong></Cell>
            <TeamLabel title={away}>{away}</TeamLabel>
            {periods.map(n => {
              const row = log.find(r => r[periodKey] === n)
              return <Cell key={`a-${n}`}>{row ? row.away : '—'}</Cell>
            })}
            <Cell><strong>{tot.away}</strong></Cell>
            <TeamLabel title={home}>{home}</TeamLabel>
            {periods.map(n => {
              const row = log.find(r => r[periodKey] === n)
              return <Cell key={`h-${n}`}>{row ? row.home : '—'}</Cell>
            })}
            <Cell><strong>{tot.home}</strong></Cell>
          </Grid>
          <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '.5rem' }}>
            <RunBtn disabled={running} onClick={(e) => { e.preventDefault(); e.stopPropagation(); run() }}>
              {running ? 'Simulating…' : 'Simulate'}
            </RunBtn>
            <Note>
              {pickTeam ? `Pick: ${pickTeam} • ` : ''}Win chance ≈ {Math.round(prob*100)}%
              {finalText ? ` • Final: ${finalText}` : ''}
            </Note>
          </div>
        </SimBody>
      )}
    </SimWrap>
  )
}

export default function Dashboard({ session = null, isSubscribed = false, initialPicks = [], successRate = 0 }) {
  const router = useRouter()

  const { data, isValidating } = useSWR(isSubscribed ? '/api/get-active-picks' : null, fetcher, {
    fallbackData: { picks: initialPicks },
    refreshInterval: 300000, 
  });

  const picks = data?.picks || initialPicks;

  const hasFreePick = picks.some(p => p.isFree);
  
  const freePickData = picks.find(p => p.isFree);
  let freePickDayName = "Friday"; 
  if (freePickData && freePickData.gameTime) {
      freePickDayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date(freePickData.gameTime));
  }

  const handleStartTrial = async () => {
    if (window.self !== window.top) { router.push('/dashboard'); return; }
    
    try {
      const res = await fetch('/api/create-checkout-session', { method: 'POST' })
      const { url } = await res.json()
      router.push(url)
    } catch (err) { alert('Unable to start checkout right now.'); }
  }

  const getHeroTitle = () => {
    if (isSubscribed) return "Today's Picks";
    if (hasFreePick) return `Friday's Free Pick`; 
    return; 
  };

  const getHeroText = () => {
    if (isSubscribed) return "Good luck.";
    if (hasFreePick) return "Come back every Friday for a free pick.";
    return; 
  };

  return (
    <Layout>
      <PageWrapper>
        {(isSubscribed || hasFreePick) && (
        <HeaderContainer>
          <HeaderLeft>
            <HeroTitle>{getHeroTitle()}</HeroTitle>
            <HeroText>{getHeroText()}</HeroText>
          </HeaderLeft>
          
          <Link href="/pick-history" passHref legacyBehavior>
            <HeaderButton>Pick History</HeaderButton>
          </Link>
        </HeaderContainer>
        )}

        <div style={{ position: 'relative' }}>
          
          <PicksGrid>
            {picks.map((p, idx) => (
              <ErrorBoundary key={p._id || idx} FallbackComponent={ErrorFallback}>
                <Card $isLocked={!isSubscribed && !p.isFree}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Sport>{p.sport}</Sport>
                    {p.odds && <OddsBadge>{p.odds}</OddsBadge>}
                  </div>
                  <Teams>{p.teams}</Teams>
                  
                  {p.pick && <Info>Pick: <strong>{(isSubscribed || p.isFree) ? p.pick : "HIDDEN"}</strong></Info>}
                  {(p.rating != null || p.starRating != null) && (<Info>Rating: {p.rating ?? p.starRating}/5 ⭐</Info>)}
                  <Info>Time: {fmtEST(p.gameTime)}</Info>

                  {(isSubscribed || p.isFree) && (
                    <>
                      {p.aiInsights && (
                        <InsightsWrap>
                          <InsightsHeader>
                            Matchup Analysis
                          </InsightsHeader>
                          <InsightsBody>
                            {p.aiInsights.map((fact, i) => (
                              <InsightLine key={i}>• {fact}</InsightLine>
                            ))}
                          </InsightsBody>
                        </InsightsWrap>
                      )}

                      
                      <MatchupStats pickStr={p.pick} />
                      
                      
                      {p.outperformValue && (
                        <Info style={{ fontStyle: 'italic', marginTop: '0.65rem', color: '#6b7280' }}>
                          {p.speal ? p.speal : `${p.pick} simulates to outperform their odds by ${p.outperformValue} (≥ 0.10).`}
                        </Info>
                      )}
                      {p.rationale && <Info style={{ fontStyle: 'italic', marginTop: '0.35rem' }}>{p.rationale}</Info>}
                    </>
                  )}
                </Card>
              </ErrorBoundary>
            ))}

            {picks.length === 0 && (
              <Card $isLocked={true} style={{gridColumn: '1 / -1', textAlign: 'center'}}>
                <Teams>Simulating matchups... Come back shortly</Teams>
              </Card>
            )}

            {!isSubscribed && !hasFreePick && (
              <LockedOverlay>
                <OverlayContent>
                  <HeroTitle style={{fontSize: '1.65rem'}}>Locked Content</HeroTitle>
                  <HeroText style={{fontSize: '0.95rem', marginBottom: '1.5rem'}}>
                    Join the <strong><InlineCounter targetPercentage={successRate} /></strong> win rate club.
                  </HeroText>
                  

                  <Button onClick={handleStartTrial}>Start 7-Day Free Trial</Button>
                  
                  <Link href="/pick-history" passHref legacyBehavior>
                    <LinkButton>View Pick History</LinkButton>
                  </Link>
                  <p style={{fontSize: '0.7rem', color: '#9ca3af', marginTop: '1rem'}}>
                    Cancel anytime. No commitment.
                  </p>
                </OverlayContent>
              </LockedOverlay>
            )}
          </PicksGrid>
        </div>
      </PageWrapper>
    </Layout>
  )
}
export async function getServerSideProps(context) {
  const client = await clientPromise;
  const db = client.db();
  const now = new Date();

  const normalize = (name) => (name || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();

  let successRate = 0.0;
  try {

    const [mlbP, nflP, ncaabP] = await Promise.all([
      db.collection('picks').find({}).toArray(),
      db.collection('nfl-picks').find({}).toArray(),
      db.collection('ncaab-picks').find({}).toArray()
    ]);
    const allHist = [...mlbP, ...nflP, ...ncaabP].filter(p => p.result && p.result !== 'pending');
    let wins = 0, losses = 0;
    allHist.forEach(p => {
        const r = String(p.result).toLowerCase();
        if (['win', 'won'].includes(r)) wins++; 
        else if (['loss', 'lost'].includes(r)) losses++;
    });
    if (wins + losses > 0) successRate = Math.ceil((wins / (wins + losses)) * 1000) / 10;
  } catch (e) { console.error(e); }

  const rawSession = await getServerSession(context.req, context.res, authOptions);
  const isSubscribed = rawSession?.user?.role === 'admin' ? true : (rawSession?.user?.isSubscribed ?? false);

  let initialPicks = [];
  try {
    const activeGameQuery = { gameTime: { $gte: now } };
    
    const [mlb, nfl, ncaab, statsDoc] = await Promise.all([
      db.collection('picks').find(activeGameQuery).limit(1).toArray(),
      db.collection('nfl-picks').find(activeGameQuery).sort({ createdAt: -1 }).limit(1).toArray(),
      db.collection('ncaab-picks').find(activeGameQuery).sort({ createdAt: -1 }).limit(2).toArray(),
      db.collection('ncaab-stats').findOne({ type: 'latest' })
    ]);

    const apTop25 = statsDoc?.rankings || {};

    const findRankForTeam = (teamName) => {
        if (!teamName) return null;
        if (!apTop25 || Object.keys(apTop25).length === 0) return null;
        const cleanInput = teamName.toLowerCase().replace(/\./g, "").replace(/\bst\b/g, "state").trim();
        const rankedKeys = Object.keys(apTop25);
        rankedKeys.sort((a, b) => b.length - a.length);

        for (const key of rankedKeys) {
            const cleanKey = key.toLowerCase().replace(/\./g, "").replace(/\bst\b/g, "state");
            if (cleanInput.includes(cleanKey)) {
                const inputHasState = cleanInput.includes("state");
                const keyHasState = cleanKey.includes("state");
                if (inputHasState && !keyHasState) continue; 
                const inputHasTech = cleanInput.includes("tech");
                const keyHasTech = cleanKey.includes("tech");
                if (inputHasTech && !keyHasTech) continue; 
                return apTop25[key];
            }
        }
        return null;
    };

    const allRawPicks = [...mlb, ...nfl, ...ncaab];
    const estFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' });
    
    const hasFridayGames = allRawPicks.some(p => {
        if (!p.gameTime) return false;
        return estFormat.format(new Date(p.gameTime)) === 'Friday';
    });

    initialPicks = allRawPicks.map(p => {
      let formattedTeams = p.teams;
      if (p.sport === 'NCAAB' && p.teams) {
          const [away, home] = p.teams.split(' vs ');
          if (away && home) {
              const awayRank = findRankForTeam(away);
              const homeRank = findRankForTeam(home);
              formattedTeams = `${awayRank ? `#${awayRank} ` : ''}${away} vs ${homeRank ? `#${homeRank} ` : ''}${home}`;
          }
      }

      const dayName = p.gameTime ? estFormat.format(new Date(p.gameTime)) : '';
      

      let isFreeDay = false;
      if (hasFridayGames) {
          isFreeDay = (dayName === 'Friday');
      } else {
          isFreeDay = (dayName === 'Saturday');
      }

      const showPick = isSubscribed || isFreeDay;

      return {
        _id:             p._id.toString(),
        sport:           p.sport ?? 'MLB',
        teams:           formattedTeams, 
        pick:            showPick ? (p.pick ?? null) : "HIDDEN",
        gameTime:        p.gameTime ? new Date(p.gameTime).toISOString() : now.toISOString(),
        starRating:      p.starRating ?? p.rating ?? null,
        rating:          p.rating ?? null,
        odds:            showPick ? (p.odds ?? null) : "+???",
        aiInsights:      showPick ? (p.aiInsights ?? null) : null,
        isFree:          isFreeDay
      };
    });
    
    initialPicks.sort((a, b) => new Date(a.gameTime) - new Date(b.gameTime));

      {
        if (!isSubscribed) {
        initialPicks = [
            { _id: 'dummy1', sport: 'NCAAB', teams: 'Duke vs North Carolina', gameTime: now.toISOString(), odds: '-110', pick: 'HIDDEN', isFree: false, rating: 5 },
            { _id: 'dummy2', sport: 'NFL', teams: 'Chiefs vs Ravens', gameTime: now.toISOString(), odds: '-3.5', pick: 'HIDDEN', isFree: false, rating: 5 },
            { _id: 'dummy3', sport: 'NBA', teams: 'Lakers vs Warriors', gameTime: now.toISOString(), odds: '220.5', pick: 'HIDDEN', isFree: false, rating: 5 },
            { _id: 'dummy4', sport: 'MLB', teams: 'Yankees vs Red Sox', gameTime: now.toISOString(), odds: '+105', pick: 'HIDDEN', isFree: false, rating: 5 }
        ];
    }
  }
  } catch (e) { console.error(e); }

  return { 
    props: { 
      session: JSON.parse(JSON.stringify(rawSession)), 
      isSubscribed: !!isSubscribed, 
      initialPicks, 
      successRate 
    } 
  };
}