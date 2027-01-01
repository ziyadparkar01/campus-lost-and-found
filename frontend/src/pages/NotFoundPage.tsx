import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="cc-card fl-scale-in p-8 sm:p-12">
        <div className="fl-float mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-ivory">
          <BrandMark className="h-12 w-12" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-campus">
          404 &bull; Page Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Looks like this page got lost too.
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="cc-btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link to="/items" className="cc-btn-secondary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Browse Items
          </Link>
        </div>
      </div>
    </div>
  );
}
