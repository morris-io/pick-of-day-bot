import Layout from '../components/Layout';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from './api/auth/[...nextauth]';
import { useState } from 'react';

export default function Admin() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleGenerate = async (sport) => {
    setLoading(true);
    setMessage('');
    try {
      const endpoint = sport === 'NCAAB' 
        ? '/api/generate-ncaab-pick' 
        : sport === 'NFL' 
        ? '/api/generate-nfl-pick'
        : '/api/generate-mlb-pick';

      const res = await fetch(endpoint);
      const data = await res.json();
      
      if (data.success && data.pick) {
        setMessage(`Success! Generated ${sport} pick: ${data.pick.teams}`);
      } else if (data.success && !data.pick) {
        setMessage(` No pick found: ${data.message || 'No suitable games.'}`);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('Request failed.');
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    setLoading(true);
    setMessage('Checking results');
    try {
      const res = await fetch('/api/check-results');
      const data = await res.json();
      
      if (data.updated > 0) {
        setMessage(`Settled ${data.updated} picks!`);
      } else {
        setMessage('No new results to settle.');
      }
    } catch (err) {
      console.error(err);
      setMessage('❌ Verification failed.');
    }
    setLoading(false);
  };

  const stats = {
    users: 532,
    activeSubscribers: 294,
    picksPostedToday: 3, 
    totalRevenue: "$9,840",
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold text-blue-700 mb-8">Admin Dashboard</h1>


          {/* Quick Actions */}
          <div className="bg-white p-6 rounded shadow mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Quick Actions</h2>
            
            {message && (
              <div className="mb-4 p-3 bg-blue-50 text-blue-800 rounded border border-blue-200">
                {message}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Generators */}
              <div className="space-y-3">
                 <h3 className="font-medium text-gray-500 uppercase text-xs tracking-wider">Pick Generation</h3>
                 <button 
                   onClick={() => handleGenerate('NCAAB')}
                   disabled={loading}
                   className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 transition w-full disabled:opacity-50"
                 >
                   {loading ? '...' : 'Force Generate NCAAB'}
                 </button>

                 <button 
                   onClick={() => handleGenerate('NFL')}
                   disabled={loading}
                   className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 transition w-full disabled:opacity-50"
                 >
                   Force Generate NFL
                 </button>
              </div>

              {/* Verification */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-500 uppercase text-xs tracking-wider">Management</h3>
                
                <button 
                    onClick={handleVerify}
                    disabled={loading}
                    className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition w-full disabled:opacity-50"
                >
                    {loading ? 'Checking' : 'Run Result Verification all sports'}
                </button>

                <Link href="/admin/create-pick">
                  <button className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition w-full">
                    Create Custom Pick
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export async function getServerSideProps(ctx) {
  const session = await getServerSession(ctx.req, ctx.res, authOptions);

  if (!session) {
    return { redirect: { destination: '/login', permanent: false } };
  }
  if (session.user.role !== 'admin') {
    return { redirect: { destination: '/dashboard', permanent: false } };
  }

  return { props: {} };
}