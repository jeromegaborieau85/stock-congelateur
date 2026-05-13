import { useState } from 'react';
import PageLayout from '../components/PageLayout';
import FamiliesManager from '../components/FamiliesManager';
import FoodsManager from '../components/FoodsManager';

type Tab = 'families' | 'foods';

export default function ParametresPage() {
  const [tab, setTab] = useState<Tab>('families');

  return (
    <PageLayout title="Paramètres">
      {/* Onglets */}
      <div className="flex bg-slate-100 p-1 rounded-xl mb-5">
        <button
          onClick={() => setTab('families')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'families'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          Familles
        </button>
        <button
          onClick={() => setTab('foods')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'foods'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          Aliments
        </button>
      </div>

      {tab === 'families' ? <FamiliesManager /> : <FoodsManager />}
    </PageLayout>
  );
}
