'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatStoreNameShort, sortStoresByRegion } from '@/lib/utils';
import { BarChart2, List, Filter, X } from 'lucide-react';

interface Store {
  id: string;
  name: string;
}

export type BrandFilter = 'all' | 'AMEMOBA' | 'SAKUMOBA';

interface CommonNavigationProps {
  stores: Store[];
  selectedStores: string[];
  setSelectedStores: (stores: string[]) => void;
  selectedBrand?: BrandFilter;
  setSelectedBrand?: (brand: BrandFilter) => void;
  dateRange: { start: string; end: string };
  setDateRange: (range: { start: string; end: string }) => void;
  loading?: boolean;
  onRefresh?: () => void;
  onFetchFromGoogle?: () => void | Promise<void>;
  fetchFromGoogleLoading?: boolean;
  fetchFromGoogleMessage?: string | null;
  granularity?: 'DAY' | 'WEEK' | 'MONTH';
  setGranularity?: (granularity: 'DAY' | 'WEEK' | 'MONTH') => void;
  sortBy?: 'newest' | 'oldest' | 'rating-high' | 'rating-low';
  setSortBy?: (sortBy: 'newest' | 'oldest' | 'rating-high' | 'rating-low') => void;
  singleSelection?: boolean;
  activeTab?: 'dashboard' | 'reviews';
  setActiveTab?: (tab: 'dashboard' | 'reviews') => void;
}

function storeButtonLabel(name: string): string {
  return formatStoreNameShort(name);
}

function storeBorderClass(name: string): string {
  if (name.startsWith('アメモバ')) return 'border border-green-500';
  if (name.startsWith('サクモバ')) return 'border border-orange-500';
  return 'border border-gray-300';
}

function storeActiveBgClass(name: string): string {
  if (name.startsWith('アメモバ')) return 'bg-green-500 text-white';
  if (name.startsWith('サクモバ')) return 'bg-orange-500 text-white';
  return 'bg-blue-500 text-white';
}

export default function CommonNavigation({
  stores,
  selectedStores,
  setSelectedStores,
  selectedBrand = 'all',
  setSelectedBrand,
  dateRange,
  setDateRange,
  loading = false,
  onRefresh,
  onFetchFromGoogle,
  fetchFromGoogleLoading = false,
  fetchFromGoogleMessage,
  granularity,
  setGranularity,
  sortBy,
  setSortBy,
  singleSelection = false,
  activeTab = 'dashboard',
  setActiveTab
}: CommonNavigationProps) {
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  return (
    <>
      {/* Compact full-width header: brand, stores, and page actions share one row on wider screens. */}
      <div id="navigation-controls" className="fixed top-0 left-0 right-0 w-full bg-white border-b border-gray-200 shadow-sm z-50">
        <div className="w-full px-3 sm:px-5 lg:px-6">
          <div className="flex w-full flex-wrap items-center gap-2 py-2 min-h-[3.5rem]">
            <Link href="/" className="order-1 inline-flex shrink-0 items-center hover:opacity-80 transition-opacity group" aria-label="アメレモン トップへ">
              <h1 className="inline-flex items-center gap-1.5 text-base sm:text-lg font-bold text-gray-900 leading-tight">
                <img
                  src="/icon.png"
                  alt=""
                  aria-hidden="true"
                  className="h-[1em] w-[1em] shrink-0"
                />
                <span>アメレモン</span>
              </h1>
            </Link>
            {setSelectedBrand && (
              <div className="order-2 inline-flex shrink-0 items-center gap-0.5 rounded-full bg-gray-100 p-0.5" role="group" aria-label="ブランドを選択">
                {(['all', 'AMEMOBA', 'SAKUMOBA'] as const).map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => {
                      setSelectedBrand(brand);
                      setSelectedStores(['all']);
                    }}
                    aria-pressed={selectedBrand === brand}
                    className={`rounded-full px-2.5 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors touch-manipulation ${
                      selectedBrand === brand
                        ? brand === 'all'
                          ? 'bg-gray-600 text-white shadow-sm'
                          : brand === 'AMEMOBA'
                            ? 'bg-green-500 text-white shadow-sm'
                            : 'bg-orange-500 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {brand === 'all'
                      ? <><span className="sm:hidden">全て</span><span className="hidden sm:inline">すべて</span></>
                      : brand === 'AMEMOBA'
                        ? <><span className="sm:hidden">アメ</span><span className="hidden sm:inline">アメモバ</span></>
                        : <><span className="sm:hidden">サク</span><span className="hidden sm:inline">サクモバ</span></>}
                  </button>
                ))}
              </div>
            )}
            {setActiveTab && (
              <div className="order-3 ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1 lg:order-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  aria-label="集計"
                  className={`p-1 sm:p-2 rounded-full transition-colors touch-manipulation ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <BarChart2 className="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  aria-label="口コミ一覧"
                  className={`p-1 sm:p-2 rounded-full transition-colors touch-manipulation ${
                    activeTab === 'reviews'
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <List className="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterModalOpen((v) => !v)}
                    aria-label="日付・フィルター"
                    aria-expanded={filterModalOpen}
                    aria-haspopup="true"
                    className="p-1 sm:p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors touch-manipulation"
                  >
                    <Filter className="w-4 h-4 sm:w-6 sm:h-6" />
                  </button>
                  {filterModalOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setFilterModalOpen(false)}
                        aria-hidden
                      />
                      <div
                        className="absolute right-0 top-full mt-1 z-50 w-[min(320px,calc(100vw-24px))] max-h-[min(85vh,480px)] overflow-hidden flex flex-col rounded-lg border border-gray-200 bg-white shadow-xl"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="filter-modal-title"
                      >
                        <div className="p-3 border-b border-gray-100 flex justify-between items-center shrink-0">
                          <h2 id="filter-modal-title" className="text-sm font-semibold text-gray-900">
                            日付・フィルター
                          </h2>
                          <button
                            type="button"
                            onClick={() => setFilterModalOpen(false)}
                            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 shrink-0"
                            aria-label="閉じる"
                          >
                            <X className="w-4 h-4" strokeWidth={2.5} />
                          </button>
                        </div>
                        <div className="p-3 space-y-4 overflow-y-auto flex-1">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">期間</label>
                            <div className="flex items-center gap-2 flex-wrap">
                              <input
                                type="date"
                                className="flex-1 min-w-[120px] p-2 border border-gray-300 rounded-md text-sm"
                                value={dateRange.start}
                                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                              />
                              <span className="text-gray-500">〜</span>
                              <input
                                type="date"
                                className="flex-1 min-w-[120px] p-2 border border-gray-300 rounded-md text-sm"
                                value={dateRange.end}
                                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                              />
                            </div>
                          </div>

                          {activeTab === 'dashboard' && granularity && setGranularity && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">集計粒度</label>
                              <div className="flex flex-wrap gap-2">
                                {(['DAY', 'WEEK', 'MONTH'] as const).map((g) => (
                                  <button
                                    key={g}
                                    type="button"
                                    onClick={() => setGranularity(g)}
                                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors touch-manipulation ${
                                      granularity === g
                                        ? 'bg-blue-500 text-white border-blue-500'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                                  >
                                    {g === 'DAY' ? '日別' : g === 'WEEK' ? '週別' : '月別'}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {activeTab === 'reviews' && sortBy && setSortBy && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">並び順</label>
                              <div className="flex flex-wrap gap-2">
                                {([
                                  { value: 'newest' as const, label: '新しい順' },
                                  { value: 'oldest' as const, label: '古い順' },
                                  { value: 'rating-high' as const, label: '評価高い順' },
                                  { value: 'rating-low' as const, label: '評価低い順' }
                                ]).map(({ value, label }) => (
                                  <button
                                    key={value}
                                    type="button"
                                    onClick={() => setSortBy(value)}
                                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors touch-manipulation ${
                                      sortBy === value
                                        ? 'bg-blue-500 text-white border-blue-500'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col gap-2 pt-2">
                            {onRefresh && (
                              <Button onClick={() => { onRefresh(); setFilterModalOpen(false); }} disabled={loading} className="w-full">
                                {loading ? '更新中...' : '更新'}
                              </Button>
                            )}
                            {onFetchFromGoogle && (
                              <Button
                                onClick={async () => { await onFetchFromGoogle(); setFilterModalOpen(false); }}
                                disabled={fetchFromGoogleLoading}
                                variant="outline"
                                className="w-full border-green-600 text-green-700 hover:bg-green-50"
                              >
                                {fetchFromGoogleLoading ? '取得中...' : '口コミ再取得'}
                              </Button>
                            )}
                            {fetchFromGoogleMessage && (
                              <p className="text-xs text-gray-600 font-annotation">{fetchFromGoogleMessage}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
            {setSelectedBrand && (
              <div className="order-4 flex min-w-0 basis-full items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-3 lg:basis-auto lg:flex-1" role="group" aria-label="店舗を選択">
                {sortStoresByRegion(stores).map((store) => (
                  <button
                    key={store.id}
                    onClick={() => {
                      if (singleSelection) {
                        if (selectedStores.includes(store.id)) {
                          setSelectedStores(['all']);
                        } else {
                          setSelectedStores([store.id]);
                        }
                      } else {
                        if (selectedStores.includes('all')) {
                          setSelectedStores([store.id]);
                        } else if (selectedStores.includes(store.id)) {
                          if (selectedStores.length === 1) {
                            setSelectedStores(['all']);
                          } else {
                            setSelectedStores(selectedStores.filter(id => id !== store.id));
                          }
                        } else {
                          setSelectedStores([...selectedStores, store.id]);
                        }
                      }
                    }}
                    aria-label={store.name}
                    title={store.name}
                    aria-pressed={selectedStores.includes(store.id) && !selectedStores.includes('all')}
                    className={`shrink-0 px-2 py-1 text-[10px] sm:text-[11px] leading-tight rounded-full transition-colors touch-manipulation ${storeBorderClass(store.name)} ${
                      selectedStores.includes(store.id) && !selectedStores.includes('all')
                        ? storeActiveBgClass(store.name)
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {storeButtonLabel(store.name)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </>
  );
}
