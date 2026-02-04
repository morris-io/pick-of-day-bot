import { useState } from 'react';
import styled from 'styled-components';

const StatsWrap = styled.div`
  margin-top: .5rem;
  border: 1px solid #e5e7eb;
  border-radius: .5rem;
  background: #fafafa;
  overflow: hidden;
`;

const StatsHeader = styled.button`
  width: 100%;
  text-align: left;
  background: #f3f4f6;
  border: 0;
  padding: .5rem .75rem;
  font-weight: 600;
  color:rgb(31, 32, 33);
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-family: inherit;
  font-size: .8rem;
`;

const StatsBody = styled.div`
  border-top: 1px solid #e5e7eb;
  background: #fff;
  display: flex;
  flex-direction: column;
`;

const TeamHeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 750;
  color: #6b7280;
  text-transform: uppercase;
  border-bottom: 2px solid #f3f4f6;
  padding: 0.75rem 0.75rem 0.5rem 0.75rem; 
  background: #fff;
  flex-shrink: 0; 
`;

const StatsScrollArea = styled.div`
  padding: 0 0.75rem 0.6rem 0.75rem;
  max-height: 220px; 
  overflow-y: auto; 
  
  &::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
`;

const StatRowStyled = styled.div`
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.9rem;
  
  &:last-child { border-bottom: none; }
`;

const StatVal = styled.div`
  width: 25%;
  text-align: center;
  font-family: monospace;
  font-size: 0.8rem;
  font-weight: 500; 
  color: #9ca3af;
  `;

const StatLabel = styled.div`
  width: 50%;
  text-align: center;
  color: #9ca3af;
  text-transform: uppercase;
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  font-weight: 700;
`;

const ErrorMsg = styled.div`
  font-size: 0.75rem;
  color: #ef4444; 
  text-align: center;
  padding: 0.5rem;
`;

export default function MatchupStats({ pickStr }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState(null);

  const getCleanName = (str) => {
    if (!str) return '';
    return str.replace(/[\+\-]?\d+(\.\d+)?/g, '').trim();
  };

  const formatStat = (val, label) => {
    if (val === null || val === undefined) return '-';
    if (label.includes('%')) return Number(val).toFixed(0) + '%';
    if (label === 'Efficiency') return Number(val).toFixed(1);
    if (label === 'Ast/TO' || label === 'Steals') return Number(val).toFixed(1);
    return Math.round(Number(val));
  };

  const loadStats = async () => {
    if (stats) {
      setIsOpen(!isOpen);
      return;
    }

    setLoading(true);
    setError(null);
    setIsOpen(true);

    try {
      const teamName = getCleanName(pickStr);
      const res = await fetch('/api/analyze-pick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userPick: teamName }),
      });
      const data = await res.json();

      if (data.error) throw new Error(data.error);
      setStats(data);
    } catch (err) {
      setError(err.message || 'Stats unavailable');
      setTimeout(() => setIsOpen(false), 3000);
    }
    setLoading(false);
  };

  const StatRow = ({ label, pickVal, oppVal, higherIsBetter = true }) => {
    const pNum = Number(pickVal);
    const oNum = Number(oppVal);
    
    const isPickBetter = higherIsBetter ? pNum > oNum : pNum < oNum;
    const isOppBetter = higherIsBetter ? oNum > pNum : oNum < pNum;

    return (
      <StatRowStyled>
        <StatVal isBetter={isPickBetter}>{formatStat(pickVal, label)}</StatVal>
        <StatLabel>{label}</StatLabel>
        <StatVal isBetter={isOppBetter}>{formatStat(oppVal, label)}</StatVal>
      </StatRowStyled>
    );
  };

  return (
    <StatsWrap onClick={(e) => e.stopPropagation()}>
      <StatsHeader type="button" onClick={(e) => { e.stopPropagation(); loadStats(); }}>
        <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
           <span>Stats</span>
        </div>
        <span style={{ fontSize: '1.2rem', lineHeight: '0.5' }}>{loading ? '...' : (isOpen ? '▾' : '▸')}</span>
      </StatsHeader>

      {error && <ErrorMsg>{error}</ErrorMsg>}

      {isOpen && stats && !loading && (
        <StatsBody onClick={(e) => e.stopPropagation()}>
           
           <TeamHeaderRow>
              <span style={{ width: '25%', textAlign: 'center' }}>
                {stats.stats.pick.shortName || stats.team}
              </span>
              
              <span style={{ width: '50%', textAlign: 'center', color: '#9ca3af', fontWeight: '600' }}>
                vs
              </span>
              
              <span style={{ width: '25%', textAlign: 'center' }}>
                {stats.stats.opponent.shortName || stats.opponent}
              </span>
           </TeamHeaderRow>
           
           <StatsScrollArea>              
              <StatRow label="PPG" pickVal={stats.stats.pick.ppg} oppVal={stats.stats.opponent.ppg} />
              <StatRow label="DEF PPG" pickVal={stats.stats.pick.oppPpg} oppVal={stats.stats.opponent.oppPpg} higherIsBetter={false} />
              <StatRow label="Margin" pickVal={stats.stats.pick.scoringMargin} oppVal={stats.stats.opponent.scoringMargin} />
              
              <StatRow label="FG %" pickVal={stats.stats.pick.fieldGoalPct} oppVal={stats.stats.opponent.fieldGoalPct} />
              <StatRow label="3PT %" pickVal={stats.stats.pick.threePct} oppVal={stats.stats.opponent.threePct} />
              <StatRow label="FT %" pickVal={stats.stats.pick.freeThrowPct} oppVal={stats.stats.opponent.freeThrowPct} />
              
              <StatRow label="Rebounds" pickVal={stats.stats.pick.rebounding} oppVal={stats.stats.opponent.rebounding} />
              <StatRow label="Efficiency" pickVal={stats.stats.pick.scoringEfficiency} oppVal={stats.stats.opponent.scoringEfficiency} />

              <StatRow label="Ast/TO" pickVal={stats.stats.pick.assistTurnoverRatio} oppVal={stats.stats.opponent.assistTurnoverRatio} />
              <StatRow label="Steals" pickVal={stats.stats.pick.steals} oppVal={stats.stats.opponent.steals} />
           </StatsScrollArea>
        </StatsBody>
      )}
    </StatsWrap>
  );
}