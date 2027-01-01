import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Lock, Trash2 } from 'lucide-react';
import { resolveApiUrl } from '../services/apiClient';
import type {
  CategoryDto,
  ItemUpsertRequest,
  LocationDto,
  ReportType,
} from '../types/api';
import { toDateTimeLocalValue, toIsoFromLocalDateTime } from '../utils/formatters';
import { AlertBanner } from './AlertBanner';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

interface ItemFormInitialValues {
  itemName?: string;
  categoryId?: number;
  colour?: string;
  locationId?: number;
  incidentAt?: string;
  description?: string;
  privateIdentifyingDetails?: string | null;
  existingImageUrl?: string | null;
}

interface ItemFormProps {
  mode: ReportType;
  isEdit?: boolean;
  categories: CategoryDto[];
  locations: LocationDto[];
  initialValues?: ItemFormInitialValues;
  submitLabel: string;
  submitting: boolean;
  serverError?: string | null;
  fieldErrors?: Record<string, string>;
  onSubmit: (payload: ItemUpsertRequest, imageFile: File | null) => Promise<void>;
  onCancel?: () => void;
}

export function ItemForm({
  mode,
  isEdit = false,
  categories,
  locations,
  initialValues,
  submitLabel,
  submitting,
  serverError,
  fieldErrors = {},
  onSubmit,
  onCancel,
}: ItemFormProps) {
  const [itemName, setItemName] = useState(initialValues?.itemName ?? '');
  const [categoryId, setCategoryId] = useState<string>(
    initialValues?.categoryId ? String(initialValues.categoryId) : '',
  );
  const [colour, setColour] = useState(initialValues?.colour ?? '');
  const [locationId, setLocationId] = useState<string>(
    initialValues?.locationId ? String(initialValues.locationId) : '',
  );
  const [incidentAt, setIncidentAt] = useState(
    toDateTimeLocalValue(initialValues?.incidentAt),
  );
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [privateIdentifyingDetails, setPrivateIdentifyingDetails] = useState(
    initialValues?.privateIdentifyingDetails ?? '',
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setLocalErrors((prev) => ({
        ...prev,
        image: 'Please choose a JPEG, PNG, or WebP image.',
      }));
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setLocalErrors((prev) => ({
        ...prev,
        image: 'Image must be 5 MB or smaller.',
      }));
      e.target.value = '';
      return;
    }

    setLocalErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
    setImageFile(file);
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {};
    if (!itemName.trim()) {
      nextErrors.itemName = 'Item name is required.';
    } else if (itemName.trim().length > 150) {
      nextErrors.itemName = 'Item name must be 150 characters or fewer.';
    }

    if (!categoryId) {
      nextErrors.categoryId = 'Please select a category.';
    }
    if (!colour.trim()) {
      nextErrors.colour = 'Colour is required.';
    }
    if (!locationId) {
      nextErrors.locationId = 'Please select a campus location.';
    }
    if (!incidentAt) {
      nextErrors.incidentAt = 'Date and approximate time are required.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please provide a brief public description.';
    }

    setLocalErrors((prev) => ({
      ...(prev.image ? { image: prev.image } : {}),
      ...nextErrors,
    }));

    return Object.keys(nextErrors).length === 0 && !localErrors.image;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload: ItemUpsertRequest = {
      reportType: mode,
      itemName: itemName.trim(),
      categoryId: Number(categoryId),
      colour: colour.trim(),
      locationId: Number(locationId),
      incidentAt: toIsoFromLocalDateTime(incidentAt),
      description: description.trim(),
      privateIdentifyingDetails: privateIdentifyingDetails.trim() || undefined,
    };

    await onSubmit(payload, imageFile);
  }

  const combinedErrors = { ...fieldErrors, ...localErrors };
  const displayedPreview =
    previewUrl ||
    (initialValues?.existingImageUrl
      ? resolveApiUrl(initialValues.existingImageUrl)
      : null);

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
      {serverError && <AlertBanner variant="error" message={serverError} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="itemName" className="cc-label">
            Item Name <span className="text-red-600">*</span>
          </label>
          <input
            id="itemName"
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder={
              mode === 'LOST'
                ? 'e.g., Navy Blue Dell Laptop Sleeve'
                : 'e.g., Silver Hydro Flask Water Bottle'
            }
            className="cc-input"
            maxLength={150}
            required
          />
          {combinedErrors.itemName && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.itemName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="categoryId" className="cc-label">
            Category <span className="text-red-600">*</span>
          </label>
          <select
            id="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="cc-input"
            required
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {combinedErrors.categoryId && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="colour" className="cc-label">
            Primary Colour <span className="text-red-600">*</span>
          </label>
          <input
            id="colour"
            type="text"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            placeholder="e.g., Navy Blue, Matte Black, Silver"
            className="cc-input"
            maxLength={50}
            required
          />
          {combinedErrors.colour && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.colour}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="locationId" className="cc-label">
            Campus Location <span className="text-red-600">*</span>
          </label>
          <select
            id="locationId"
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="cc-input"
            required
          >
            <option value="">Select campus location</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
                {loc.buildingCode ? ` (${loc.buildingCode})` : ''}
              </option>
            ))}
          </select>
          {combinedErrors.locationId && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.locationId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="incidentAt" className="cc-label">
            {mode === 'LOST' ? 'Date & Time Lost' : 'Date & Time Found'}{' '}
            <span className="text-red-600">*</span>
          </label>
          <input
            id="incidentAt"
            type="datetime-local"
            value={incidentAt}
            onChange={(e) => setIncidentAt(e.target.value)}
            className="cc-input"
            required
          />
          {combinedErrors.incidentAt && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.incidentAt}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="cc-label">
            Public Description <span className="text-red-600">*</span>
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              mode === 'LOST'
                ? 'Describe general appearance, size, and where you last had it. Keep unique identifying marks in the private field below.'
                : 'Describe general appearance and where on campus it was found. Save unique marks/contents for the private verification field below.'
            }
            className="cc-input"
            required
          />
          {combinedErrors.description && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.description}
            </p>
          )}
        </div>

        <div className="sm:col-span-2 rounded-xl border border-campus-100 bg-campus-50/60 p-4">
          <div className="mb-1.5 flex items-center gap-2">
            <Lock className="h-4 w-4 text-campus" aria-hidden="true" />
            <label
              htmlFor="privateIdentifyingDetails"
              className="text-sm font-semibold text-navy"
            >
              Private Identifying Details (Optional)
            </label>
          </div>
          <p className="mb-2.5 text-xs text-slate-600">
            Hidden from public listings. Only you and campus administrators can
            view these details to verify genuine ownership claims (e.g., serial
            number suffix, custom sticker inside, wallpaper/engraving).
          </p>
          <textarea
            id="privateIdentifyingDetails"
            rows={3}
            value={privateIdentifyingDetails}
            onChange={(e) => setPrivateIdentifyingDetails(e.target.value)}
            placeholder="e.g., Contains a green sticky note inside pocket with initials M.K."
            className="cc-input"
          />
          {combinedErrors.privateIdentifyingDetails && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.privateIdentifyingDetails}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="itemImage" className="cc-label">
            Photo (Optional, JPEG/PNG/WebP up to 5 MB)
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <label
              htmlFor="itemImage"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ivory-300 bg-ivory-50 px-5 py-6 text-center transition-colors hover:border-campus hover:bg-campus-50/30 sm:flex-1"
            >
              <ImagePlus className="h-7 w-7 text-campus" aria-hidden="true" />
              <span className="mt-2 text-sm font-medium text-navy">
                {imageFile
                  ? imageFile.name
                  : isEdit
                    ? 'Upload a replacement photo'
                    : 'Choose an image file'}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Max 5 MB &bull; Metadata is stripped automatically on upload
              </span>
              <input
                id="itemImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {displayedPreview && (
              <div className="relative w-full overflow-hidden rounded-xl border border-ivory-300 bg-white sm:w-48">
                <img
                  src={displayedPreview}
                  alt="Selected item preview"
                  className="h-36 w-full object-cover"
                />
                {imageFile && (
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-navy/85 px-2 py-1 text-xs font-medium text-white hover:bg-navy"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
          {combinedErrors.image && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {combinedErrors.image}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-ivory-200 pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="cc-btn-secondary"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className={mode === 'FOUND' ? 'cc-btn-green' : 'cc-btn-primary'}
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
