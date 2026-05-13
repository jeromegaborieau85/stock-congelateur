import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { getFamilies } from '../services/families';
import { getFoods, addFood, updateFood, deleteFood } from '../services/foods';
import type { Family, Food, FoodUnit } from '../types';

export default function FoodsManager() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Food>>({});
  const [adding, setAdding] = useState(false);
  const [newData, setNewData] = useState<Partial<Food>>({
    unit: 'g',
    alertMonths: 6,
    lowQuantityThreshold: 200,
  });
  const [selectedFamily, setSelectedFamily] = useState('all');

  const load = async () => {
    const [f, fd] = await Promise.all([getFamilies(), getFoods()]);
    setFamilies(f);
    setFoods(fd);
  };

  useEffect(() => { load(); }, []);

  const filteredFoods = selectedFamily === 'all'
    ? foods
    : foods.filter((f) => f.familyId === selectedFamily);

  const startEdit = (food: Food) => {
    setEditingId(food.id);
    setEditData({ ...food });
  };

  const saveEdit = async (id: string) => {
    await updateFood(id, editData);
    setEditingId(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet aliment ?')) return;
    await deleteFood(id);
    load();
  };

  const handleAdd = async () => {
    if (!newData.name?.trim() || !newData.familyId) return;
    await addFood({
      name: newData.name.trim(),
      familyId: newData.familyId,
      unit: newData.unit as FoodUnit ?? 'g',
      alertMonths: Number(newData.alertMonths) || 6,
      lowQuantityThreshold: Number(newData.lowQuantityThreshold) || 200,
    });
    setNewData({ unit: 'g', alertMonths: 6, lowQuantityThreshold: 200 });
    setAdding(false);
    load();
  };

  const familyName = (id: string) => families.find((f) => f.id === id)?.name ?? '';

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold text-slate-800">Aliments</h2>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 text-sm text-blue-600 font-medium"
        >
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Filtre famille */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
        <button
          onClick={() => setSelectedFamily('all')}
          className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedFamily === 'all' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
        >
          Toutes
        </button>
        {families.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFamily(f.id)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedFamily === f.id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
          >
            {f.icon} {f.name}
          </button>
        ))}
      </div>

      {/* Formulaire d'ajout */}
      {adding && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-3 space-y-2">
          <select
            value={newData.familyId ?? ''}
            onChange={(e) => setNewData((d) => ({ ...d, familyId: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-sm"
          >
            <option value="">Famille…</option>
            {families.map((f) => <option key={f.id} value={f.id}>{f.icon} {f.name}</option>)}
          </select>
          <input
            placeholder="Nom de l'aliment"
            value={newData.name ?? ''}
            onChange={(e) => setNewData((d) => ({ ...d, name: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-sm"
            autoFocus
          />
          <div className="flex gap-2">
            <select
              value={newData.unit ?? 'g'}
              onChange={(e) => setNewData((d) => ({ ...d, unit: e.target.value as FoodUnit }))}
              className="flex-1 px-2 py-2 border border-slate-200 rounded-lg bg-white text-sm"
            >
              <option value="g">Grammes</option>
              <option value="unit">Unités</option>
            </select>
            <div className="flex-1 relative">
              <input
                type="number"
                placeholder="Seuil alerte (mois)"
                value={newData.alertMonths ?? 6}
                onChange={(e) => setNewData((d) => ({ ...d, alertMonths: Number(e.target.value) }))}
                className="w-full px-2 py-2 border border-slate-200 rounded-lg bg-white text-sm"
                min="1"
              />
            </div>
          </div>
          <input
            type="number"
            placeholder={`Seuil quantité faible (${newData.unit === 'g' ? 'g' : 'unités'})`}
            value={newData.lowQuantityThreshold ?? ''}
            onChange={(e) => setNewData((d) => ({ ...d, lowQuantityThreshold: Number(e.target.value) }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-sm"
            min="0"
          />
          <div className="flex gap-2">
            <button onClick={() => setAdding(false)} className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm">Annuler</button>
            <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">Ajouter</button>
          </div>
        </div>
      )}

      {/* Liste */}
      <div className="space-y-2">
        {filteredFoods.map((food) => (
          <div key={food.id} className="bg-white border border-slate-200 rounded-xl p-3">
            {editingId === food.id ? (
              <div className="space-y-2">
                <input
                  value={editData.name ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, name: e.target.value }))}
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm"
                  autoFocus
                />
                <select
                  value={editData.familyId ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, familyId: e.target.value }))}
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm"
                >
                  {families.map((f) => <option key={f.id} value={f.id}>{f.icon} {f.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <select
                    value={editData.unit ?? 'g'}
                    onChange={(e) => setEditData((d) => ({ ...d, unit: e.target.value as FoodUnit }))}
                    className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="g">Grammes</option>
                    <option value="unit">Unités</option>
                  </select>
                  <input
                    type="number"
                    value={editData.alertMonths ?? 6}
                    onChange={(e) => setEditData((d) => ({ ...d, alertMonths: Number(e.target.value) }))}
                    className="flex-1 px-2 py-1.5 border border-slate-200 rounded-lg text-sm"
                    min="1"
                    placeholder="Mois alerte"
                  />
                </div>
                <input
                  type="number"
                  value={editData.lowQuantityThreshold ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, lowQuantityThreshold: Number(e.target.value) }))}
                  className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm"
                  placeholder={`Seuil faible (${editData.unit ?? 'g'})`}
                  min="0"
                />
                <div className="flex gap-2 pt-1">
                  <button onClick={() => setEditingId(null)} className="flex-1 py-1.5 border border-slate-200 rounded-lg text-slate-600 text-sm flex justify-center"><X size={16} /></button>
                  <button onClick={() => saveEdit(food.id)} className="flex-1 py-1.5 bg-green-500 text-white rounded-lg text-sm flex justify-center"><Check size={16} /></button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{food.name}</p>
                  <p className="text-xs text-slate-400">
                    {familyName(food.familyId)} · {food.unit === 'g' ? 'Grammes' : 'Unités'} · Alerte {food.alertMonths} mois · Faible &lt; {food.lowQuantityThreshold}{food.unit === 'g' ? 'g' : ' u.'}
                  </p>
                </div>
                <button onClick={() => startEdit(food)} className="text-slate-400 hover:text-blue-500 mt-0.5"><Pencil size={15} /></button>
                <button onClick={() => handleDelete(food.id)} className="text-slate-400 hover:text-red-500 mt-0.5"><Trash2 size={15} /></button>
              </div>
            )}
          </div>
        ))}
        {filteredFoods.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">Aucun aliment</p>
        )}
      </div>
    </div>
  );
}
