import { NavLink } from 'react-router-dom';
import { LayoutGrid, PlusCircle, MinusCircle, ClipboardList, Settings } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutGrid, label: 'Stock' },
  { to: '/entree', icon: PlusCircle, label: 'Entrée' },
  { to: '/sortie', icon: MinusCircle, label: 'Sortie' },
  { to: '/inventaire', icon: ClipboardList, label: 'Inventaire' },
  { to: '/parametres', icon: Settings, label: 'Paramètres' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-xs font-medium transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`
            }
          >
            <Icon size={22} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
