import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getFamilies } from '../services/families';
import { getFoods } from '../services/foods';
import { addStockEntry } from '../services/stock';
import type { Family, Food } from '../types';

export default function EntreePage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  useEffect(() => {
    Promise.all([getFamilies(), getFoods()])
      .then(([f, fd]) => {
        setFamilies(f);
        setFoods(fd);
      })
      .catch(() => setError('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, []);

  const filteredFoods = selectedFamilyId
    ? foods.filter((f) => f.familyId === selectedFamilyId)
    : [];

  const selectedFood = foods.find((f) => f.id === selectedFoodId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood || !quantity) return;
    setSaving(true);
    try {
      await addStockEntry({
        foodId: selectedFood.id,
        addedAt: new Date(date),
        initialQuantity: Number(quantity),
        remainingQuantity: Number(quantity),
        note: note.trim() || undefined,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        // Réinitialiser le formulaire
        setSelectedFoodId('');
        setQuantity('');
        setNote('');
        setDate(new Date().toISOString().slice(0, 10));
      }, 1500);
    } catch {
      setError('Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLayout title="Entrée de stock"><LoadingSpinner /></PageLayout>;
  if (error && foods.length === 0) return <PageLayout title="Entrée de stock"><ErrorMessage message={error} /></PageLayout>;

  return (
    <PageLayout title="Entrée de stock">
      {success && (
        <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700 font-medium">
          <CheckCircle size={18} />
          Ajout enregistré !
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Famille */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Famille *
          </label>
          <select
            value={selectedFamilyId}
            onChange={(e) => {
              setSelectedFamilyId(e.target.value);
              setSelectedFoodId('');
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
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Aliment *
          </label>
          <select
            value={selectedFoodId}
            onChange={(e) => setSelectedFoodId(e.target.value)}
            required
            disabled={!selectedFamilyId}
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <option value="">Sélectionner un aliment…</option>
            {filteredFoods.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        {/* Quantité */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Quantité {selectedFood ? `(${selectedFood.unit === 'g' ? 'grammes' : 'unités'})` : ''} *
          </label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="1"
            step={selectedFood?.unit === 'g' ? '50' : '1'}
            required
            disabled={!selectedFood}
            placeholder={selectedFood?.unit === 'g' ? 'ex : 500' : 'ex : 3'}
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Date d'ajout *
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Note (optionnel)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ex : provenance, marque…"
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving || !selectedFood || !quantity}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl disabled:opacity-50 active:bg-blue-700 transition-colors"
        >
          {saving ? 'Enregistrement…' : 'Ajouter au stock'}
        </button>
      </form>
    </PageLayout>
  );
}
