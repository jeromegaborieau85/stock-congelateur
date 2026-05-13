import { useState, useEffect, useMemo } from 'react';
import { CheckCircle } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getFamilies } from '../services/families';
import { getFoods } from '../services/foods';
import { getStockEntries, updateStockEntry, deleteStockEntry } from '../services/stock';
import { formatQuantity, formatDate } from '../utils/stock';
import type { Family, Food, StockEntry } from '../types';

export default function SortiePage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [selectedEntryId, setSelectedEntryId] = useState('');
  const [quantity, setQuantity] = useState('');

  useEffect(() => {
    Promise.all([getFamilies(), getFoods(), getStockEntries()])
      .then(([f, fd, en]) => {
        setFamilies(f);
        setFoods(fd);
        setEntries(en.filter((e) => e.remainingQuantity > 0));
      })
      .catch(() => setError('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, []);

  const filteredFoods = useMemo(() => {
    if (!selectedFamilyId) return [];
    const foodIdsInStock = new Set(entries.map((e) => e.foodId));
    return foods.filter((f) => f.familyId === selectedFamilyId && foodIdsInStock.has(f.id));
  }, [selectedFamilyId, foods, entries]);

  const foodEntries = useMemo(() => {
    if (!selectedFoodId) return [];
    return entries
      .filter((e) => e.foodId === selectedFoodId)
      .sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime());
  }, [selectedFoodId, entries]);

  const selectedFood = foods.find((f) => f.id === selectedFoodId);
  const selectedEntry = entries.find((e) => e.id === selectedEntryId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntry || !selectedFood || !quantity) return;
    const qty = Number(quantity);
    if (qty <= 0 || qty > selectedEntry.remainingQuantity) return;
    setSaving(true);
    setError(null);
    try {
      const newQty = selectedEntry.remainingQuantity - qty;
      if (newQty === 0) {
        await deleteStockEntry(selectedEntry.id);
      } else {
        await updateStockEntry(selectedEntry.id, { remainingQuantity: newQty });
      }
      setSuccess(true);
      // Recharger les entrées
      const updated = await getStockEntries();
      setEntries(updated.filter((e) => e.remainingQuantity > 0));
      setSelectedEntryId('');
      setQuantity('');
      setTimeout(() => setSuccess(false), 2000);
    } catch {
      setError('Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLayout title="Sortie de stock"><LoadingSpinner /></PageLayout>;
  if (error && foods.length === 0) return <PageLayout title="Sortie de stock"><ErrorMessage message={error} /></PageLayout>;

  return (
    <PageLayout title="Sortie de stock">
      {success && (
        <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700 font-medium">
          <CheckCircle size={18} />
          Sortie enregistrée !
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Famille */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Famille *</label>
          <select
            value={selectedFamilyId}
            onChange={(e) => {
              setSelectedFamilyId(e.target.value);
              setSelectedFoodId('');
              setSelectedEntryId('');
            }}
            required
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sélectionner une famille…</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.icon ? `${f.icon} ` : ''}{f.name}
              </option>
            ))}
          </select>
        </div>

        {/* Aliment */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Aliment *</label>
          <select
            value={selectedFoodId}
            onChange={(e) => {
              setSelectedFoodId(e.target.value);
              setSelectedEntryId('');
            }}
            required
            disabled={!selectedFamilyId}
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <option value="">Sélectionner un aliment…</option>
            {filteredFoods.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          {selectedFamilyId && filteredFoods.length === 0 && (
            <p className="text-xs text-slate-400 mt-1">Aucun produit en stock dans cette famille</p>
          )}
        </div>

        {/* Choix du lot */}
        {foodEntries.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Lot à consommer *</label>
            <div className="space-y-2">
              {foodEntries.map((entry) => (
                <label
                  key={entry.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    selectedEntryId === entry.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="lot"
                    value={entry.id}
                    checked={selectedEntryId === entry.id}
                    onChange={() => {
                      setSelectedEntryId(entry.id);
                      setQuantity(String(entry.remainingQuantity));
                    }}
                    className="accent-blue-600"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      Ajouté le {formatDate(entry.addedAt)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatQuantity(entry.remainingQuantity, selectedFood!.unit)} restant
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Quantité à sortir */}
        {selectedEntry && selectedFood && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Quantité à sortir ({selectedFood.unit === 'g' ? 'grammes' : 'unités'}) *
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              max={selectedEntry.remainingQuantity}
              step={selectedFood.unit === 'g' ? '50' : '1'}
              required
              className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-slate-400 mt-1">
              Maximum : {formatQuantity(selectedEntry.remainingQuantity, selectedFood.unit)}
            </p>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving || !selectedEntry || !quantity}
          className="w-full py-3 bg-red-500 text-white font-semibold rounded-xl disabled:opacity-50 active:bg-red-600 transition-colors"
        >
          {saving ? 'Enregistrement…' : 'Enregistrer la sortie'}
        </button>
      </form>
    </PageLayout>
  );
}
