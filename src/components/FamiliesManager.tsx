import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { getFamilies, addFamily, updateFamily, deleteFamily } from '../services/families';
import type { Family } from '../types';

export default function FamiliesManager() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('');
  const [adding, setAdding] = useState(false);

  const load = async () => {
    const f = await getFamilies();
    setFamilies(f);
  };

  useEffect(() => { load(); }, []);

  const startEdit = (f: Family) => {
    setEditingId(f.id);
    setEditName(f.name);
    setEditIcon(f.icon ?? '');
  };

  const saveEdit = async (id: string) => {
    await updateFamily(id, { name: editName.trim(), icon: editIcon.trim() || undefined });
    setEditingId(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette famille ?')) return;
    await deleteFamily(id);
    load();
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addFamily({ name: newName.trim(), icon: newIcon.trim() || undefined, order: families.length });
    setNewName('');
    setNewIcon('');
    setAdding(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-bold text-slate-800">Familles</h2>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 text-sm text-blue-600 font-medium"
        >
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Formulaire d'ajout */}
      {adding && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-3 space-y-2">
          <div className="flex gap-2">
            <input
              placeholder="Emoji (ex: 🥩)"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              className="w-16 px-2 py-2 border border-slate-200 rounded-lg text-center text-lg bg-white"
              maxLength={2}
            />
            <input
              placeholder="Nom de la famille"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-lg bg-white text-sm"
              autoFocus
            />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setAdding(false)} className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm">
              Annuler
            </button>
            <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
              Ajouter
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {families.map((f) => (
          <div key={f.id} className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 flex items-center gap-2">
            {editingId === f.id ? (
              <>
                <input
                  value={editIcon}
                  onChange={(e) => setEditIcon(e.target.value)}
                  className="w-12 border border-slate-200 rounded-lg text-center text-lg px-1 py-1"
                  maxLength={2}
                />
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 border border-slate-200 rounded-lg px-2 py-1 text-sm"
                  autoFocus
                />
                <button onClick={() => saveEdit(f.id)} className="text-green-600"><Check size={16} /></button>
                <button onClick={() => setEditingId(null)} className="text-slate-400"><X size={16} /></button>
              </>
            ) : (
              <>
                <span className="text-xl">{f.icon}</span>
                <span className="flex-1 text-sm font-medium text-slate-800">{f.name}</span>
                <button onClick={() => startEdit(f)} className="text-slate-400 hover:text-blue-500"><Pencil size={15} /></button>
                <button onClick={() => handleDelete(f.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15} /></button>
              </>
            )}
          </div>
        ))}
        {families.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">Aucune famille</p>
        )}
      </div>
    </div>
  );
}
