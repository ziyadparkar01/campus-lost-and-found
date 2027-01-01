import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { ItemForm } from '../components/ItemForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { ApiClientError } from '../services/apiClient';
import { itemService } from '../services/itemService';
import type {
  CategoryDto,
  ItemUpsertRequest,
  LocationDto,
  ReportType,
} from '../types/api';

interface ReportItemPageProps {
  mode: ReportType;
}

export function ReportItemPage({ mode }: ReportItemPageProps) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [refError, setRefError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    async function loadReferenceData() {
      setLoadingRefs(true);
      setRefError(null);
      try {
        const [cats, locs] = await Promise.all([
          itemService.getCategories(),
          itemService.getLocations(),
        ]);
        if (active) {
          setCategories(cats);
          setLocations(locs);
        }
      } catch (err) {
        if (active) {
          setRefError(
            err instanceof Error
              ? err.message
              : 'Could not load categories and campus locations.',
          );
        }
      } finally {
        if (active) setLoadingRefs(false);
      }
    }
    void loadReferenceData();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(payload: ItemUpsertRequest, imageFile: File | null) {
    setSubmitting(true);
    setServerError(null);
    setFieldErrors({});
    try {
      const created = await itemService.createItem(payload, imageFile);
      navigate(`/items/${created.id}`, {
        state: { justCreated: true },
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setServerError('Failed to submit report. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Link
          to="/items"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Browse Items
        </Link>
      </div>

      <div className="cc-card p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-ivory-200 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-navy">
                {mode === 'LOST' ? 'Report a Lost Item' : 'Report a Found Item'}
              </h1>
              <StatusBadge value={mode} />
            </div>
            <p className="mt-1.5 text-sm text-slate-600">
              {mode === 'LOST'
                ? 'Share where and when you lost your belonging so finders and campus staff can match it.'
                : 'Log an item you found on campus. Avoid posting unique serial numbers or secrets in the public description.'}
            </p>
          </div>
        </div>

        {loadingRefs && (
          <LoadingSpinner label="Loading categories and campus locations..." />
        )}

        {!loadingRefs && refError && (
          <AlertBanner variant="error" title="Unable to load form" message={refError} />
        )}

        {!loadingRefs && !refError && (
          <ItemForm
            key={mode}
            mode={mode}
            categories={categories}
            locations={locations}
            submitLabel={
              mode === 'LOST' ? 'Submit Lost Report' : 'Submit Found Report'
            }
            submitting={submitting}
            serverError={serverError}
            fieldErrors={fieldErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate(-1)}
          />
        )}
      </div>
    </div>
  );
}
