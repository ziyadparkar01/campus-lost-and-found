import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function finalizeOAuth() {
      const errorCode = searchParams.get('error');
      if (errorCode) {
        navigate(`/login?error=${encodeURIComponent(errorCode)}`, {
          replace: true,
        });
        return;
      }

      const user = await refreshUser();
      if (!active) return;

      if (user) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/login?error=oauth_failed', { replace: true });
      }
    }

    void finalizeOAuth();

    return () => {
      active = false;
    };
  }, [navigate, refreshUser, searchParams]);

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="cc-card p-8 text-center">
        <LoadingSpinner label="Completing sign-in..." size="lg" />
      </div>
    </div>
  );
}
