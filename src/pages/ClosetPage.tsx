import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Plus, Search, Shirt, SlidersHorizontal, ShoppingBag, X } from 'lucide-react';
import { Button, Chip, EmptyState, PageHeader, Sheet, Spinner } from '../components/ui';
import { CATEGORIES, COLORS, SEASONS, type ClosetCategory, type ClosetSeason } from '../lib/closet';
import { fa } from '../lib/format';
import type { ClosetSort } from '../services/closet.service';
import { AddItemSheet } from '../features/closet/AddItemSheet';
import { ItemCard } from '../features/closet/ItemCard';
import { useImportable, useItems } from '../features/closet/hooks';

const SORTS: { value: ClosetSort; label: string }[] = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'oldest', label: 'قدیمی‌ترین' },
  { value: 'mostWorn', label: 'بیشترین پوشیده' },
  { value: 'leastWorn', label: 'کمترین پوشیده' },
  { value: 'priceHigh', label: 'گران‌ترین' },
];

export default function ClosetPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<ClosetCategory | undefined>();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [color, setColor] = useState<string | undefined>();
  const [season, setSeason] = useState<ClosetSeason | undefined>();
  const [favorite, setFavorite] = useState(false);
  const [unworn, setUnworn] = useState(false);
  const [sort, setSort] = useState<ClosetSort>('newest');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo(
    () => ({ category, color, season, favorite: favorite || undefined, unworn: unworn || undefined, sort, search: debounced || undefined }),
    [category, color, season, favorite, unworn, sort, debounced],
  );
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useItems(query);
  const importable = useImportable();

  const items = data?.pages.flatMap((p) => p.data) ?? [];
  const total = data?.pages[0]?.meta.total ?? 0;
  const activeFilters = [color, season, favorite, unworn, sort !== 'newest'].filter(Boolean).length;

  // اسکرول بی‌نهایت
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && hasNextPage && !isFetchingNextPage && void fetchNextPage(), { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const resetFilters = () => { setColor(undefined); setSeason(undefined); setFavorite(false); setUnworn(false); setSort('newest'); };
  const hasAnyFilter = !!category || !!debounced || activeFilters > 0;

  return (
    <>
      <PageHeader
        title="کمد من"
        subtitle={isLoading ? undefined : `${fa(total)} لباس`}
        left={
          <>
            <button onClick={() => setSearchOpen((v) => !v)} className="rounded-full p-2.5 active:bg-accent-soft" aria-label="جستجو"><Search size={20} /></button>
            <button onClick={() => setFiltersOpen(true)} className="relative rounded-full p-2.5 active:bg-accent-soft" aria-label="فیلتر و مرتب‌سازی">
              <SlidersHorizontal size={20} />
              {activeFilters > 0 && <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-white">{fa(activeFilters)}</span>}
            </button>
          </>
        }
      />

      {searchOpen && (
        <div className="px-4 pt-3">
          <div className="relative">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در اسم و برند…"
              className="h-11 w-full rounded-2xl border border-line bg-surface px-4 pl-10 outline-none focus:border-accent"
            />
            {search && <button onClick={() => setSearch('')} className="absolute left-3 top-3 text-muted" aria-label="پاک کردن"><X size={18} /></button>}
          </div>
        </div>
      )}

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        <Chip active={!category} onClick={() => setCategory(undefined)}>همه</Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c.value} active={category === c.value} onClick={() => setCategory(c.value)}>{c.label}</Chip>
        ))}
      </div>

      {importable.data && importable.data.length > 0 && !hasAnyFilter && (
        <button
          onClick={() => navigate('/closet/import')}
          className="mx-4 mb-3 flex w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-accent-soft p-3.5 text-right active:opacity-80"
        >
          <ShoppingBag size={22} className="shrink-0 text-accent" />
          <span className="flex-1 text-sm leading-6">
            <b>{fa(importable.data.length)} خرید قبلیت از دیواین</b> رو با یه کلیک به کمدت اضافه کن
          </span>
        </button>
      )}

      <main className="px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="shimmer aspect-[4/5] rounded-2xl" />)}
          </div>
        ) : isError ? (
          <EmptyState icon={<Shirt />} title="کمد بارگذاری نشد" action={<Button variant="secondary" onClick={() => void refetch()}>تلاش مجدد</Button>} />
        ) : items.length === 0 ? (
          hasAnyFilter ? (
            <EmptyState icon={<Search />} title="موردی پیدا نشد" hint="فیلترها رو تغییر بده" action={<Button variant="secondary" onClick={() => { setCategory(undefined); setSearch(''); resetFilters(); }}>پاک کردن فیلترها</Button>} />
          ) : (
            <EmptyState
              icon={<Shirt size={28} />}
              title="کمدت هنوز خالیه"
              hint="اولین لباست رو اضافه کن. می‌تونی چندتا عکس رو یک‌جا انتخاب کنی."
              action={<Button onClick={() => setAddOpen(true)}><Plus size={18} /> افزودن لباس</Button>}
            />
          )
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.map((item) => <ItemCard key={item.id} item={item} onClick={() => navigate(`/closet/${item.id}`)} />)}
            </div>
            <div ref={sentinel} className="flex h-16 items-center justify-center">{isFetchingNextPage && <Spinner />}</div>
          </>
        )}
      </main>

      <button
        onClick={() => setAddOpen(true)}
        aria-label="افزودن لباس"
        className="safe-bottom fixed bottom-20 left-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-lg active:scale-95"
      >
        <Plus size={26} />
      </button>

      <AddItemSheet open={addOpen} onClose={() => setAddOpen(false)} />

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="فیلتر و مرتب‌سازی"
        footer={<div className="flex gap-3"><Button variant="ghost" onClick={resetFilters}>پاک کردن</Button><Button className="flex-1" onClick={() => setFiltersOpen(false)}>نمایش نتایج</Button></div>}
      >
        <div className="space-y-6 py-2">
          <section>
            <h3 className="mb-2 text-sm font-bold">مرتب‌سازی</h3>
            <div className="flex flex-wrap gap-2">{SORTS.map((s) => <Chip key={s.value} active={sort === s.value} onClick={() => setSort(s.value)}>{s.label}</Chip>)}</div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-bold">رنگ</h3>
            <div className="flex flex-wrap gap-3">
              {COLORS.map((c) => (
                <button key={c.value} aria-label={c.label} aria-pressed={color === c.value} onClick={() => setColor(color === c.value ? undefined : c.value)}
                  className={`h-9 w-9 rounded-full border-2 ${color === c.value ? 'scale-110 border-accent' : 'border-line'}`} style={{ background: c.hex }} />
              ))}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-sm font-bold">فصل</h3>
            <div className="flex flex-wrap gap-2">{SEASONS.map((s) => <Chip key={s.value} active={season === s.value} onClick={() => setSeason(season === s.value ? undefined : s.value)}>{s.label}</Chip>)}</div>
          </section>
          <section className="flex flex-wrap gap-2">
            <Chip active={favorite} onClick={() => setFavorite((v) => !v)}><Heart size={13} className="ml-1 inline" /> فقط موردعلاقه‌ها</Chip>
            <Chip active={unworn} onClick={() => setUnworn((v) => !v)}>هنوز نپوشیده</Chip>
          </section>
        </div>
      </Sheet>
    </>
  );
}
