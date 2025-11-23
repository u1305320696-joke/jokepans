'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { exchangeAlibabaCode } from '@/lib/alibaba';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

function CallbackContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const state = searchParams.get('state');
      const error = searchParams.get('error');

      if (error) {
        setStatus('error');
        setMessage(`Alibaba authentication failed: ${error}`);
        return;
      }

      if (!code || !state) {
        setStatus('error');
        setMessage('Missing authorization code. Please try again.');
        return;
      }

      try {
        const account = await exchangeAlibabaCode(code, state);

        if (account) {
          // Store account info in localStorage for demo
          localStorage.setItem(
            'alibabaAccount',
            JSON.stringify({
              alibabaId: account.alibabaId,
              alibabaName: account.alibabaName,
              connectedAt: account.connectedAt,
            })
          );

          setStatus('success');
          setMessage('Your Alibaba account has been connected successfully!');
        } else {
          setStatus('error');
          setMessage('Failed to connect to Alibaba. Please try again.');
        }
      } catch (error) {
        setStatus('error');
        setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };

    handleCallback();
  }, [searchParams]);

  return (
    <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#faf8f6' }}>
      <div className="max-w-md w-full mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {status === 'loading' && (
            <>
              <Loader className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: '#d4a5a5' }} />
              <h2 className="text-2xl font-bold mb-2" style={{ color: '#4a4a4a' }}>Connecting...</h2>
              <p className="text-gray-600">Please wait while we connect your Alibaba account.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mb-4">
                <CheckCircle className="w-16 h-16 mx-auto" style={{ color: '#d4a5a5' }} />
              </div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: '#d4a5a5' }}>Success!</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link
                href="/alibaba/dashboard"
                style={{ background: 'linear-gradient(135deg, #d4a5a5 0%, #e8a6b8 100%)' }}
                className="inline-block text-white py-3 px-8 rounded-lg font-bold hover:shadow-lg transition"
              >
                Go to Dashboard
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mb-4">
                <AlertCircle className="w-16 h-16 mx-auto" style={{ color: '#d4a5a5' }} />
              </div>
              <h2 className="text-2xl font-bold mb-2" style={{ color: '#d4a5a5' }}>Connection Failed</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link
                href="/alibaba"
                className="inline-block border-2 py-3 px-8 rounded-lg font-bold transition"
                style={{ borderColor: '#d4a5a5', color: '#d4a5a5' }}
              >
                Try Again
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function AlibabaCallbackPage() {
  return (
    <>
      <Header />
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#faf8f6' }}>
          <div className="max-w-md w-full mx-auto px-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <Loader className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: '#d4a5a5' }} />
              <h2 className="text-2xl font-bold mb-2" style={{ color: '#4a4a4a' }}>Connecting...</h2>
              <p className="text-gray-600">Please wait while we connect your Alibaba account.</p>
            </div>
          </div>
        </div>
      }>
        <CallbackContent />
      </Suspense>
      <Footer />
    </>
  );
}
