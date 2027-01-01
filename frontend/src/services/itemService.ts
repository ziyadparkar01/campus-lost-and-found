import type {
  CategoryDto,
  ItemDetailDto,
  ItemFilterParams,
  ItemSummaryDto,
  ItemUpsertRequest,
  LocationDto,
  PagedResponse,
} from '../types/api';
import { apiRequest } from './apiClient';

function buildItemFormData(data: ItemUpsertRequest, image?: File | null): FormData {
  const formData = new FormData();
  formData.append(
    'data',
    new Blob([JSON.stringify(data)], { type: 'application/json' }),
  );
  if (image) {
    formData.append('image', image);
  }
  return formData;
}

export const itemService = {
  getCategories(): Promise<CategoryDto[]> {
    return apiRequest<CategoryDto[]>('/api/categories');
  },

  getLocations(): Promise<LocationDto[]> {
    return apiRequest<LocationDto[]>('/api/locations');
  },

  listItems(params: ItemFilterParams = {}): Promise<PagedResponse<ItemSummaryDto>> {
    const search = new URLSearchParams();
    if (params.q && params.q.trim()) search.set('q', params.q.trim());
    if (params.type) search.set('type', params.type);
    if (params.categoryId !== undefined && params.categoryId !== '') {
      search.set('categoryId', String(params.categoryId));
    }
    if (params.locationId !== undefined && params.locationId !== '') {
      search.set('locationId', String(params.locationId));
    }
    if (params.status) search.set('status', params.status);
    if (params.fromDate) search.set('fromDate', params.fromDate);
    if (params.toDate) search.set('toDate', params.toDate);
    if (params.page !== undefined) search.set('page', String(params.page));
    if (params.size !== undefined) search.set('size', String(params.size));
    if (params.sort) search.set('sort', params.sort);

    const qs = search.toString();
    return apiRequest<PagedResponse<ItemSummaryDto>>(
      `/api/items${qs ? `?${qs}` : ''}`,
    );
  },

  getMyItems(page = 0, size = 20): Promise<PagedResponse<ItemSummaryDto>> {
    return apiRequest<PagedResponse<ItemSummaryDto>>(
      `/api/items/my?page=${page}&size=${size}`,
    );
  },

  getItemById(id: number | string): Promise<ItemDetailDto> {
    return apiRequest<ItemDetailDto>(`/api/items/${id}`);
  },

  createItem(
    data: ItemUpsertRequest,
    image?: File | null,
  ): Promise<ItemDetailDto> {
    return apiRequest<ItemDetailDto>('/api/items', {
      method: 'POST',
      body: buildItemFormData(data, image),
    });
  },

  updateItem(
    id: number | string,
    data: ItemUpsertRequest,
    image?: File | null,
  ): Promise<ItemDetailDto> {
    return apiRequest<ItemDetailDto>(`/api/items/${id}`, {
      method: 'PUT',
      body: buildItemFormData(data, image),
    });
  },

  withdrawItem(id: number | string): Promise<ItemDetailDto> {
    return apiRequest<ItemDetailDto>(`/api/items/${id}/withdraw`, {
      method: 'POST',
    });
  },
};
