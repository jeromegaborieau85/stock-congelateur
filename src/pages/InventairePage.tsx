import { useState, useEffect } from 'react';
import { CheckCircle, Trash2, Plus } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { getFamilies } from '../services/families';
import { getFoods } from '../services/foods';
import { replaceAllStock } from '../services/stock';
import { formatQuantity } from '../utils/stock';
import type { Family, Food } from '../types';

interface InventoryLine {
  foodId: string;
  quantity: string;
}

export default function InventairePage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<InventoryLine[]>([{ foodId: '', quantity: '' }]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    Promise.all([getFamilies(), getFoods()])
      .then(([f, fd]) => {
        setFamilies(f);
        setFoods(fd);
      })
      .catch(() => setError('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, []);

  const addLine = () => setLines((l) => [...l, { foodId: '', quantity: '' }]);

  const removeLine = (idx: number) =>
    setLines((l) => l.filter((_, i) => i !== idx));

  const updateLine = (idx: number, field: keyof InventoryLine, value: string) =>
    setLines((l) => l.map((line, i) => (i === idx ? { ...line, [field]: value } : line)));

  const handleSave = async () => {
    setConfirmOpen(false);
    setSaving(true);
    setError(null);
    try {
      const validLines = lines.filter((l) => l.foodId && Number(l.quantity) > 0);
      const inventoryDate = new Date(date);
      const entries = validLines.map((l) => ({
        foodId: l.foodId,
        addedAt: inventoryDate,
        initialQuantity: Number(l.quantity),
        remainingQuantity: Number(l.quantity),
      }));
      await replaceAllStock(entries);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const validLineCount = lines.filter((l) => l.foodId && Number(l.quantity) > 0).length;

  if (loading) return <PageLayout title="Inventaire"><LoadingSpinner /></PageLayout>;

  return (
    <PageLayout title="Inventaire">
      {success && (
        <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700 font-medium">
          <CheckCircle size={18} />
          Inventaire sauvegardé — le stock a été remplacé.
        </div>
      )}

      <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
        ⚠️ L'inventaire <strong>remplace intégralement</strong> le stock actuel.
      </div>

      {/* Date */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Date de l'inventaire</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Lignes d'inventaire */}
      <div className="space-y-3 mb-4">
        {lines.map((line, idx) => {
          const food = foods.find((f) => f.id === line.foodId);
          return (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase">Ligne {idx + 1}</span>
                {lines.length > 1 && (
                  <button
                    onClick={() => removeLine(idx)}
                    className="ml-auto text-red-400 hover:text-red-600"
                    type="button"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Sélection groupée par famille */}
              <select
                value={line.foodId}
                onChange={(e) => updateLine(idx, 'foodId', e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
              >
                <option value="">Sélectionner un aliment…</option>
                {families.map((fam) => {
                  const famFoods = foods.filter((f) => f.familyId === fam.id);
                  if (famFoods.length === 0) return null;
                  return (
                    <optgroup key={fam.id} label={`${fam.icon ?? ''} ${fam.name}`}>
                      {famFoods.map((f) => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={line.quantity}
                  onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                  min="0"
                  step={food?.unit === 'g' ? '50' : '1'}
                  placeholder={food ? `Quantité en ${food.unit === 'g' ? 'g' : 'unités'}` : 'Quantité'}
                  className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {food && line.quantity && (
                  <span className="text-sm text-slate-400 shrink-0">
                    {formatQuantity(Number(line.quantity), food.unit)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ajouter une ligne */}
      <button
        type="button"
        onClick={addLine}
        className="w-full py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 text-sm font-medium flex items-center justify-center gap-2 hover:border-blue-400 hover:text-blue-500 transition-colors mb-6"
      >
        <Plus size={16} />
        Ajouter un aliment
      </button>

      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={saving || validLineCount === 0}
        className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl disabled:opacity-50 active:bg-blue-700 transition-colors"
      >
        {saving ? 'Sauvegarde…' : `Valider l'inventaire (${validLineCount} produit${validLineCount > 1 ? 's' : ''})`}
      </button>

      {/* Modal de confirmation */}
      {confirmOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Confirmer l'inventaire</h3>
            <p className="text-slate-600 text-sm">
              Cette action va <strong>supprimer tout le stock actuel</strong> et le remplacer par les {validLineCount} ligne{validLineCount > 1 ? 's' : ''} saisies.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-slate-700 font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
