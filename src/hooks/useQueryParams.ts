import { useSearchParams } from 'react-router-dom';
import type { FilterState } from '../types/order';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  status: 'ALL',
  service: 'ALL',
  paymentStatus: 'ALL',
  sortBy: 'newest',
  viewMode: 'table'
};

export function useQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const getFilters = (): FilterState => {
    return {
      search: searchParams.get('search') || DEFAULT_FILTERS.search,
      status: (searchParams.get('status') as any) || DEFAULT_FILTERS.status,
      service: (searchParams.get('service') as any) || DEFAULT_FILTERS.service,
      paymentStatus: (searchParams.get('paymentStatus') as any) || DEFAULT_FILTERS.paymentStatus,
      sortBy: (searchParams.get('sortBy') as any) || DEFAULT_FILTERS.sortBy,
      viewMode: (searchParams.get('viewMode') as any) || DEFAULT_FILTERS.viewMode
    };
  };

  const setFilters = (newFilters: Partial<FilterState>) => {
    const current = getFilters();
    const updated = { ...current, ...newFilters };
    const params: Record<string, string> = {};

    if (updated.search) params.search = updated.search;
    if (updated.status !== 'ALL') params.status = updated.status;
    if (updated.service !== 'ALL') params.service = updated.service;
    if (updated.paymentStatus !== 'ALL') params.paymentStatus = updated.paymentStatus;
    if (updated.sortBy !== 'newest') params.sortBy = updated.sortBy;
    if (updated.viewMode !== 'table') params.viewMode = updated.viewMode;

    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return {
    filters: getFilters(),
    setFilters,
    resetFilters
  };
}
