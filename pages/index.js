import { useRouter }        from 'next/router'
import { getSession }       from 'next-auth/react'
import clientPromise        from '../lib/mongodb'
import Layout               from '../components/Layout'
import styled               from 'styled-components'
import Link                 from 'next/link'
import { useState, useEffect } from 'react'

const PageWrapper = styled.div`
  min-height: calc(100vh - 160px);
  padding: 0 0rem;
  background: #f9fafb;
`

const Hero = styled.section`
  max-width: 700px;
  margin: 1.75rem 1; 
  text-align: center;
`

const HeroTitle = styled.h1`
  font-size: 1.83rem;
  color: #1f2937;
  margin-bottom: 0.75rem;
`

const HeroText = styled.p`
  font-size: 1.05rem;
  color: #4b5563;
  line-height: 1.4;
  margin-bottom: 1.5rem;
`

const PicksGrid = styled.div`
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
  position: relative; 
  max-width: 100%;
  margin: 0 auto;
  padding-bottom: 2rem;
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
  color: inherit;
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
  cursor: pointer;
  &:hover { background: #0b0f1a; }
`

const BlueLink = styled.a`
  display: block;
  background: #4f46e5;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  padding: 0.9rem 1.5rem;
  border-radius: 0.5rem;
  text-decoration: none;
  width: 100%;
  text-align: center;
  margin-bottom: 0.75rem;
  transition: background 0.2s;
  cursor: pointer;
  &:hover { background: #4338ca; }
`

const BlackButton = styled.button`
  background: #111827;
  color: white;
  font-size: 0.95rem;
  font-weight: 500;
  padding: 0.75rem 1.25rem;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  width: 100%;
  margin-bottom: 0.75rem;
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

const OddsBadge = styled.span`
  background: #eef2ff;
  color: #4f46e5;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: bold;
`;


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

  return <span style={{fontWeight: 800, color: '#1f2937', fontFamily: 'monospace'}}>{count.toFixed(1)}%</span>;
}

function fmtEST(dateVal) {
  const now = new Date();
  const d = dateVal ? new Date(dateVal) : now;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    month: 'short', day: 'numeric',
    hour: 'numeric', minute: 'numeric',
    hour12: true,
  }).format(d) + ' EST';
}

export default function Home({ successRate = 64.0, backgroundPicks = [], hasFreePick = false }) {
  const router = useRouter()

  const handleStartTrial = async () => {
    if (window.self !== window.top) { router.push('/dashboard'); return; }
    
    
    try {
      const res = await fetch('/api/create-checkout-session', { method: 'POST' })
      const { url } = await res.json()
      router.push(url)
    } catch (err) { alert('Unable to start checkout right now.'); }
  }

  return (
    <Layout>
      <PageWrapper>

        <div style={{ position: 'relative', minHeight: '600px' }}>
          
          <PicksGrid>
            {backgroundPicks.map((p, idx) => (
              <Card key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <Sport>{p.sport}</Sport>
                  <OddsBadge>{p.odds || "+???"}</OddsBadge>
                </div>
                <Teams>{p.teams}</Teams>
                <Info>Pick: <strong>HIDDEN</strong></Info>
                <Info>Rating: ?/5 ⭐</Info>
                <Info>Time: {fmtEST(p.gameTime)}</Info>
              </Card>
            ))}
          </PicksGrid>

          <LockedOverlay>
            <OverlayContent>
              <HeroTitle style={{fontSize: '1rem'}}>Unlock daily picks to beat the books with our proprietary algorithm.</HeroTitle>
              <HeroText style={{fontSize: '0.95rem', marginBottom: '1.5rem'}}>
                Join the <strong><InlineCounter targetPercentage={successRate} /></strong> win rate club.
              </HeroText>
              
              {hasFreePick ? (
                <>
                  <Link href="/dashboard" passHref legacyBehavior>
                    <BlueLink>View Free Pick</BlueLink>
                  </Link>
                  
                  <BlackButton onClick={handleStartTrial}>Start 7-Day Free Trial</BlackButton>
                </>
              ) : (
                <>
                  <Button onClick={handleStartTrial}>Start 7-Day Free Trial</Button>
                  
                  <Link href="/pick-history" passHref legacyBehavior>
                    <LinkButton>View Pick History</LinkButton>
                  </Link>
                </>
              )}
              
              <p style={{fontSize: '0.7rem', color: '#9ca3af', marginTop: '1rem'}}>
                Cancel anytime. No commitment.
              </p>
            </OverlayContent>
          </LockedOverlay>

        </div>
      </PageWrapper>
    </Layout>
  )
}

export async function getServerSideProps(context) {
  const session = await getSession(context);
  if (session) {
    return {
      redirect: {
        destination: '/dashboard',
        permanent: false,
      },
    }
  }

  const client = await clientPromise;
  const db = client.db();
  const now = new Date();

  let successRate = 64.0; 
  let hasFreePick = false;
  
  let backgroundPicks = [
      { sport: 'NCAAB', teams: 'Duke vs North Carolina', gameTime: now.toISOString(), odds: '-110' },
      { sport: 'NFL', teams: 'Chiefs vs Ravens', gameTime: now.toISOString(), odds: '-3.5' },
      { sport: 'NBA', teams: 'Lakers vs Warriors', gameTime: now.toISOString(), odds: '220.5' },
      { sport: 'MLB', teams: 'Yankees vs Red Sox', gameTime: now.toISOString(), odds: '+105' }
  ];

  try {
    const [mlbH, nflH, ncaabH] = await Promise.all([
      db.collection('picks').find({}).toArray(),
      db.collection('nfl-picks').find({}).toArray(),
      db.collection('ncaab-picks').find({}).toArray()
    ]);

    const allHist = [...mlbH, ...nflH, ...ncaabH].filter(p => p.result && p.result !== 'pending');
    let wins = 0, losses = 0;
    allHist.forEach(p => {
        const r = String(p.result).toLowerCase();
        if (['win', 'won'].includes(r)) wins++; 
        else if (['loss', 'lost'].includes(r)) losses++;
    });

    if (wins + losses > 0) {
        successRate = Math.ceil((wins / (wins + losses)) * 1000) / 10;
    }

    const activeQuery = { gameTime: { $gte: now } };
    
    const [mlb, nfl, ncaab] = await Promise.all([
      db.collection('picks').find(activeQuery).limit(50).toArray(),
      db.collection('nfl-picks').find(activeQuery).sort({ createdAt: -1 }).limit(50).toArray(),
      db.collection('ncaab-picks').find(activeQuery).sort({ createdAt: -1 }).limit(50).toArray()
    ]);

    const realActivePicks = [...mlb, ...nfl, ...ncaab];
    realActivePicks.sort((a, b) => new Date(a.gameTime) - new Date(b.gameTime));

    const estFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' });
    
    const hasFridayGames = realActivePicks.some(p => {
        return estFormat.format(new Date(p.gameTime)) === 'Friday';
    });

    hasFreePick = realActivePicks.some(p => {
        const dayName = estFormat.format(new Date(p.gameTime));
        
        if (hasFridayGames) {
            return dayName === 'Friday';
        } else {
            return dayName === 'Saturday';
        }
    });

    backgroundPicks = backgroundPicks.slice(0, 4);

  } catch (e) { console.error(e); }

  return {
    props: {
      successRate,
      backgroundPicks, 
      hasFreePick 
    }
  }
}