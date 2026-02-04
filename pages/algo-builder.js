import { useState } from 'react';
import Layout from '../components/Layout';

const STATS = [
  { id: 'ppg', label: 'Points Per Game (Offense)', key: 'avgPoints' },
  { id: 'opp_ppg', label: 'Defense (Points Allowed)', key: 'avgPointsAgainst' },
  { id: 'reb', label: 'Rebounding', key: 'avgRebounds' },
  { id: 'tpp', label: '3-Point %', key: 'threePointFieldGoalPct' },
  { id: 'ato', label: 'Assist/Turnover Ratio', key: 'assistTurnoverRatio' },
  { id: 'margin', label: 'Scoring Margin', key: 'scoringMargin' },
  { id: 'rank', label: 'Strength of Schedule / Rank', key: 'rank' },
  { id: 'momentum', label: 'Recent Momentum', key: 'winStreak' }
];

const TARGET_TOTAL = 10000;
const INITIAL_VAL = 1250;

export default function AlgoBuilder() {
  const [weights, setWeights] = useState(
    STATS.reduce((acc, stat) => ({ ...acc, [stat.id]: INITIAL_VAL }), {})
  );
  
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getImportanceLabel = (val) => {
    if (val < 500) return '(Very Low Importance)';
    if (val < 1000) return '(Low Importance)';
    if (val >= 1150 && val <= 1350) return '(Average)'; 
    if (val < 2000) return '(High Importance)';
    return '(Very High Importance)';
  };

  const getLabelColor = (val) => {
    if (val < 1000) return 'text-gray-500';
    if (val >= 1150 && val <= 1350) return 'text-blue-400';
    if (val < 2000) return 'text-yellow-400';
    return 'text-red-500 font-bold';
  };

  const handleSliderChange = (id, newValue) => {
    setWeights(prev => ({
      ...prev,
      [id]: Number(newValue)
    }));
  };

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
        const res = await fetch('/api/run-custom-algo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ weights })
        });
        
        const data = await res.json();
        
        if (data.success && data.results.length > 0) {
            setPrediction(data.results[0]); 
        } else {
            setError(data.message || "No upcoming games found to analyze.");
        }
    } catch (e) {
        console.error(e);
        setError("Failed to run simulation. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const currentTotal = Object.values(weights).reduce((a,b) => a + b, 0);
  const pointsRemaining = TARGET_TOTAL - currentTotal;
  const isBalanced = currentTotal === TARGET_TOTAL;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 text-white min-h-screen">
        <div className="mb-8 text-center md:text-left">
            <h1 className="text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
                ALGORITHM BUILDER
            </h1>
            <p className="text-gray-400 max-w-2xl">
              Don't trust our model? Build your own. Adjust the sliders below to determine what stats matter most.
              <br/>You must use exactly <strong>10,000 points</strong>.
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6 bg-gray-900/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-800 shadow-xl">
                
                <div className="sticky top-0 z-10 bg-gray-900/95 pb-4 mb-4 border-b border-gray-800 pt-2 -mt-2">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Budget</span>
                        <div className="text-right">
                            <div className={`text-2xl font-mono font-black ${isBalanced ? 'text-green-400' : 'text-yellow-500'}`}>
                                {currentTotal.toLocaleString()} / 10,000
                            </div>
                            {!isBalanced && (
                                <div className="text-xs font-bold text-red-400">
                                    {pointsRemaining > 0 
                                        ? `You have ${pointsRemaining} points left to spend` 
                                        : `You are over by ${Math.abs(pointsRemaining)} points`
                                    }
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="w-full h-2 bg-gray-800 rounded-full mt-2 overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-300 ${isBalanced ? 'bg-green-500' : (pointsRemaining < 0 ? 'bg-red-500' : 'bg-yellow-500')}`}
                            style={{ width: `${Math.min((currentTotal / TARGET_TOTAL) * 100, 100)}%` }}
                        ></div>
                    </div>
                </div>

                {STATS.map((stat) => (
                    <div key={stat.id} className="relative group">
                        <div className="flex justify-between items-end mb-2">
                            <label className="text-sm font-bold text-gray-200">{stat.label}</label>
                            <div className="text-right">
                                <span className={`text-xs mr-2 font-medium ${getLabelColor(weights[stat.id])}`}>
                                    {getImportanceLabel(weights[stat.id])}
                                </span>
                                <span className="text-yellow-500 font-mono font-bold text-lg">
                                    {weights[stat.id]}
                                </span>
                            </div>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="3000" 
                            step="50"
                            value={weights[stat.id]}
                            onChange={(e) => handleSliderChange(stat.id, parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500 hover:accent-yellow-400 transition-all"
                        />
                    </div>
                ))}
            </div>

            <div className="space-y-6">
                
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <h2 className="text-xl font-bold mb-2">How to use</h2>
                    <ul className="list-disc list-inside text-sm text-gray-400 space-y-2">
                        <li>Move sliders independently to set importance.</li>
                        <li>Watch the <strong>Total Budget</strong> at the top.</li>
                        <li>You must hit exactly <strong>10,000</strong> to run the model.</li>
                    </ul>
                </div>

                <button 
                    onClick={runSimulation}
                    disabled={loading || !isBalanced}
                    className={`w-full py-5 text-lg font-black rounded-xl transition-all shadow-lg transform active:scale-95
                        ${loading || !isBalanced 
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50' 
                            : 'bg-yellow-500 hover:bg-yellow-400 text-black hover:shadow-yellow-500/20'
                        }
                    `}
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            CRUNCHING NUMBERS...
                        </span>
                    ) : !isBalanced ? (
                        `ADJUST ${Math.abs(pointsRemaining)} POINTS TO RUN`
                    ) : (
                        'ANALYZE TODAY\'S SLATE'
                    )}
                </button>

                {error && (
                    <div className="p-4 bg-red-900/50 border border-red-500/50 text-red-200 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}

                {prediction && (
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-yellow-500/30 p-8 rounded-2xl animate-fade-in shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-yellow-500/10 rounded-full blur-xl"></div>
                        
                        <div className="relative z-10 text-center">
                            <div className="text-yellow-500 font-bold tracking-widest text-xs uppercase mb-2">Algorithm Result</div>
                            <h3 className="text-2xl font-bold text-white mb-6 pb-4 border-b border-gray-700">
                                {prediction.game}
                            </h3>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-800/50 p-3 rounded-lg">
                                    <div className="text-gray-400 text-xs uppercase">Winner</div>
                                    <div className="text-xl font-black text-white">{prediction.winner}</div>
                                </div>
                                <div className="bg-gray-800/50 p-3 rounded-lg">
                                    <div className="text-gray-400 text-xs uppercase">Projected Margin</div>
                                    <div className="text-xl font-black text-yellow-400">{prediction.spreadPrediction} PTS</div>
                                </div>
                            </div>

                            <div className="bg-gray-800/80 p-4 rounded-lg text-left">
                                <p className="text-gray-300 text-sm italic leading-relaxed">
                                    <span className="text-yellow-500 font-bold not-italic mr-2">Why:</span> 
                                    {prediction.reason}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </Layout>
  );
}