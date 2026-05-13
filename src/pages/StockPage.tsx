import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import StockCard from '../components/StockCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useStockData } from '../hooks/useStockData';
import { buildStockSummary } from '../utils/stock';

export default function StockPage() {
  const { families, foods, entries, loading, error, reload } = useStockData();
  const [search, setSearch] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [collapsedFamilies, setCollapsedFamilies] = useState<Set<string>>(new Set());

  const summary = useMemo(
    () => buildStockSummary(entries, foods, families),
    [entries, foods, families]
  );

  const filtered = useMemo(() => {
    return summary.filter((item) => {
      const matchFamily = selectedFamily === 'all' || item.family.id === selectedFamily;
      const matchSearch =
        search.trim() === '' ||
        item.food.name.toLowerCase().includes(search.toLowerCase());
      return matchFamily && matchSearch;
    });
  }, [summary, selectedFamily, search]);

  // Grouper par famille
  const byFamily = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const list = map.get(item.family.id) ?? [];
      list.push(item);
      map.set(item.family.id, list);
    }
    return map;
  }, [filtered]);

  const toggleFamily = (familyId: string) => {
    setCollapsedFamilies((prev) => {
      const next = new Set(prev);
      if (next.has(familyId)) next.delete(familyId);
      else next.add(familyId);
      return next;
    });
  };

  const alertCount = summary.filter((i) => i.hasAncientyAlert || i.hasLowQuantityAlert).length;

  if (loading) return (
    <PageLayout title="❄️ Mon Congélateur">
      <LoadingSpinner />
    </PageLayout>
  );
  if (error) return (
    <PageLayout title="❄️ Mon Congélateur">
      <ErrorMessage message={error} onRetry={reload} />
    </PageLayout>
  );

  return (
    <PageLayout title="❄️ Mon Congélateur">
      {/* Résumé alertes */}
      {alertCount > 0 && (
        <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 font-medium">
          ⚠️ {alertCount} produit{alertCount > 1 ? 's' : ''} nécessite{alertCount === 1 ? '' : 'nt'} votre attention
        </div>
      )}

      {/* Barre de recherche */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher un aliment…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filtre familles */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        <button
          onClick={() => setSelectedFamily('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selectedFamily === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          Tout
        </button>
        {families.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFamily(f.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedFamily === f.id
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {f.icon ? `${f.icon} ` : ''}{f.name}
          </button>
        ))}
      </div>

      {/* Contenu */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <p className="text-4xl mb-3">📦</p>
          <p>Aucun produit en stock</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Array.from(byFamily.entries()).map(([familyId, items]) => {
            const family = families.find((f) => f.id === familyId);
            const isCollapsed = collapsedFamilies.has(familyId);
            return (
              <section key={familyId}>
                <button
                  className="w-full flex items-center justify-between mb-2 py-1"
                  onClick={() => toggleFamily(familyId)}
                >
                  <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                    {family?.icon ? `${family.icon} ` : ''}{family?.name}
                    <span className="ml-2 text-slate-400 font-normal normal-case tracking-normal">
                      ({items.length})
                    </span>
                  </h2>
                  {isCollapsed ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronUp size={16} className="text-slate-400" />}
                </button>
                {!isCollapsed && (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <StockCard key={item.food.id} item={item} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </PageLayout>
  );
}
