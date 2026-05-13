import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, AlertTriangle, PackageOpen } from 'lucide-react';
import type { StockSummaryItem } from '../types';
import Badge from './Badge';
import { formatQuantity, formatDate, monthsDiff } from '../utils/stock';

interface Props {
  item: StockSummaryItem;
}

export default function StockCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { food, totalQuantity, entries, hasAncientyAlert, hasLowQuantityAlert, isEmpty } = item;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* En-tête */}
      <button
        className="w-full text-left px-4 py-3 flex items-center gap-3"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-900 text-base">{food.name}</span>
            {isEmpty && (
              <Badge variant="danger">
                <PackageOpen size={12} /> Épuisé
              </Badge>
            )}
            {!isEmpty && hasLowQuantityAlert && (
              <Badge variant="warning">
                <AlertTriangle size={12} /> Faible
              </Badge>
            )}
            {!isEmpty && hasAncientyAlert && (
              <Badge variant="danger">
                <Clock size={12} /> Ancien
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            {formatQuantity(totalQuantity, food.unit)} au total · {entries.length} lot{entries.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="text-slate-400 shrink-0">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {/* Détail des lots */}
      {expanded && (
        <div className="border-t border-slate-100 divide-y divide-slate-100">
          {entries.map((entry) => {
            const months = monthsDiff(entry.addedAt);
            const isOld = months >= food.alertMonths;
            return (
              <div key={entry.id} className="px-4 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-slate-700">
                    Ajouté le <span className="font-medium">{formatDate(entry.addedAt)}</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    Restant : {formatQuantity(entry.remainingQuantity, food.unit)}
                    {entry.initialQuantity !== entry.remainingQuantity && (
                      <span className="ml-1 text-slate-300">
                        / {formatQuantity(entry.initialQuantity, food.unit)}
                      </span>
                    )}
                  </p>
                </div>
                {isOld && (
                  <span className="text-xs text-amber-600 font-medium shrink-0">
                    {months} mois
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
