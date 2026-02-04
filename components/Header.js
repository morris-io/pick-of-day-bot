import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Header() {
  const router = useRouter();

  const handleIframeNav = (e, href) => {
    if (typeof window !== 'undefined' && window.self !== window.top) {
      e.preventDefault();
      router.push('/dashboard');
    }
  };

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-blue-700">PoD Bot</Link>
        <nav className="space-x-6">
          <Link 
            href="/login" 
            onClick={(e) => handleIframeNav(e, '/login')}
            className="text-gray-600 hover:text-blue-700 font-medium"
          >
            Login
          </Link>
          <Link 
            href="/register" 
            onClick={(e) => handleIframeNav(e, '/register')}
            className="text-gray-600 hover:text-blue-700 font-medium"
          >
            Sign Up
          </Link>
        </nav>
      </div>
    </header>
  );
}