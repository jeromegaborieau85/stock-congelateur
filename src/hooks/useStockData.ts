import { useEffect, useState } from 'react';
import { getFamilies } from '../services/families';
import { getFoods } from '../services/foods';
import { getStockEntries } from '../services/stock';
import type { Family, Food, StockEntry } from '../types';

export function useStockData() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = async () => {
    setLoading(true);
    setError(null);
    try {
      const [f, fd, en] = await Promise.all([getFamilies(), getFoods(), getStockEntries()]);
      setFamilies(f);
      setFoods(fd);
      setEntries(en);
    } catch (e) {
      setError('Erreur de chargement des données');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  return { families, foods, entries, loading, error, reload };
}
