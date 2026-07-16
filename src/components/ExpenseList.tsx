/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog, ExpenseItem } from '../types';
import { formatCurrency } from '../utils';
import { 
  UtensilsCrossed, Moon, Sun, Sparkles, HelpCircle, 
  Search, Trash2, Calendar, ShoppingBag, X, MessageSquare, ChevronDown, ChevronUp 
} from 'lucide-react';

interface ExpenseListProps {
  logs: DailyLog[];
  onDeleteMeal: (dayId: string, itemId: string) => void;
  onDeleteDay: (dayId: string) => void;
}

export default function ExpenseList({ logs, onDeleteMeal, onDeleteDay }: ExpenseListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});

  // Toggle expansion state of a specific day
  const toggleDay = (dayId: string) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayId]: !prev[dayId]
    }));
  };

  // Map categories to beautiful icons and styles
  const getCategoryMeta = (category: string) => {
    const clean = category.toLowerCase().trim();
    if (clean.includes('almuerzo')) {
      return {
        icon: UtensilsCrossed,
        bgClass: 'bg-amber-50 text-amber-700 border-amber-100',
        iconColor: 'text-amber-500'
      };
    } else if (clean.includes('cena')) {
      return {
        icon: Moon,
        bgClass: 'bg-indigo-50 text-indigo-700 border-indigo-100',
        iconColor: 'text-indigo-500'
      };
    } else if (clean.includes('desayuno')) {
      return {
        icon: Sun,
        bgClass: 'bg-orange-50 text-orange-700 border-orange-100',
        iconColor: 'text-orange-500'
      };
    } else if (clean.includes('mecato') || clean.includes('dulce') || clean.includes('helado') || clean.includes('merienda')) {
      return {
        icon: Sparkles,
        bgClass: 'bg-rose-50 text-rose-700 border-rose-100',
        iconColor: 'text-rose-500'
      };
    } else {
      return {
        icon: ShoppingBag,
        bgClass: 'bg-slate-50 text-slate-700 border-slate-100',
        iconColor: 'text-slate-500'
      };
    }
  };

  // Filter logs based on search query (matches category, notes, day name or month)
  const filteredLogs = logs.map(log => {
    // Filter items inside the log
    const matchingItems = log.items.filter(item => {
      const matchCategory = item.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchNotes = item.notes.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCategory || matchNotes;
    });

    const matchesDate = 
      log.dayOfWeek.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.monthName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(log.dayNumber).includes(searchTerm);

    // If date matches, return all items. Otherwise, return only matching items.
    return {
      ...log,
      items: matchesDate ? log.items : matchingItems
    };
  }).filter(log => log.items.length > 0); // Keep only logs that have matching items

  // Sort logs: newest date first for daily logging lists
  const sortedLogs = [...filteredLogs].sort((a, b) => b.date.localeCompare(a.date));

  // Group logs by Month (e.g. "Julio 2026")
  const logsByMonth: Record<string, DailyLog[]> = {};
  sortedLogs.forEach(log => {
    const key = `${log.monthName} ${log.date.substring(0, 4)}`; // e.g. "Julio 2026"
    if (!logsByMonth[key]) {
      logsByMonth[key] = [];
    }
    logsByMonth[key].push(log);
  });

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <input
          id="search-expenses"
          type="text"
          placeholder="Buscar restaurante, comida o nota (Ej: Valoyes)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm shadow-2xs"
        />
        {searchTerm && (
          <button
            id="clear-search-btn"
            type="button"
            onClick={() => setSearchTerm('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Grouped Logs List */}
      <div id="logs-container" className="space-y-6">
        {Object.keys(logsByMonth).length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-[1.5]" />
            <h4 className="text-sm font-semibold text-slate-700">Sin Registros</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-[240px] mx-auto">
              {searchTerm 
                ? 'No se encontraron gastos que coincidan con la búsqueda.' 
                : 'Añade tu primer gasto de comida arriba o pega tus notas existentes para empezar.'
              }
            </p>
          </div>
        ) : (
          Object.keys(logsByMonth).map(monthTitle => {
            const monthLogs = logsByMonth[monthTitle];
            // Calculate total spent in this month for display in the header
            const monthSum = monthLogs.reduce((sum, log) => {
              return sum + log.items.reduce((s, i) => s + i.amount, 0);
            }, 0);

            return (
              <div id={`month-group-${monthTitle.replace(/\s+/g, '-').toLowerCase()}`} key={monthTitle} className="space-y-3">
                {/* Month Group Header */}
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-3.5 bg-brand-500 rounded-full block" />
                    {monthTitle}
                  </h3>
                  <span className="text-xs font-extrabold text-brand-700 bg-brand-50 border border-brand-100 px-2.5 py-0.5 rounded-full">
                    {formatCurrency(monthSum)}
                  </span>
                </div>

                {/* Day Logs in Month */}
                <div className="space-y-3">
                  {monthLogs.map(log => {
                    const daySum = log.items.reduce((sum, item) => sum + item.amount, 0);
                    const isCollapsed = expandedDays[log.id] === false; // Expanded by default

                    return (
                      <div 
                        id={`day-card-${log.id}`}
                        key={log.id} 
                        className="bg-white rounded-2xl border border-slate-100 shadow-3xs overflow-hidden transition-all duration-200"
                      >
                        {/* Day Header */}
                        <div 
                          onClick={() => toggleDay(log.id)}
                          className="flex items-center justify-between p-3.5 bg-slate-50/50 hover:bg-slate-50 cursor-pointer select-none border-b border-slate-50"
                        >
                          <div className="flex items-center gap-2.5">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <div>
                              <span className="text-sm font-bold text-slate-800">
                                {log.dayOfWeek} {log.dayNumber} {log.monthName}
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold block">
                                {log.items.length} {log.items.length === 1 ? 'gasto' : 'gastos'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span id={`day-sum-${log.id}`} className="text-sm font-extrabold text-slate-800">
                              {formatCurrency(daySum)}
                            </span>
                            <button
                              id={`delete-day-btn-${log.id}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`¿Eliminar todo el día ${log.dayOfWeek} ${log.dayNumber}?`)) {
                                  onDeleteDay(log.id);
                                }
                              }}
                              className="text-slate-300 hover:text-rose-500 p-1 rounded-md transition-colors cursor-pointer"
                              title="Eliminar día completo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {isCollapsed ? (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronUp className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                        </div>

                        {/* Day Items */}
                        {!isCollapsed && (
                          <div className="divide-y divide-slate-100">
                            {log.items.map(item => {
                              const meta = getCategoryMeta(item.category);
                              const Icon = meta.icon;

                              return (
                                <div 
                                  id={`item-row-${item.id}`}
                                  key={item.id} 
                                  className="flex items-center justify-between p-3.5 bg-white hover:bg-slate-50/30 transition-colors"
                                >
                                  <div className="flex items-center gap-3 min-w-0 flex-1">
                                    {/* Icon Badge */}
                                    <div className={`p-2 rounded-xl border ${meta.bgClass} flex items-center justify-center shrink-0`}>
                                      <Icon className="w-4 h-4" />
                                    </div>
                                    
                                    {/* Description */}
                                    <div className="min-w-0 flex-1">
                                      <span className="text-xs font-bold text-slate-700 block">
                                        {item.category}
                                      </span>
                                      {item.notes ? (
                                        <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100 w-fit truncate">
                                          <MessageSquare className="w-3 h-3 text-slate-400" />
                                          <span className="truncate">{item.notes}</span>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>

                                  {/* Value and Deletion */}
                                  <div className="flex items-center gap-3 pl-2">
                                    <span id={`item-amount-${item.id}`} className="text-xs font-extrabold text-slate-800">
                                      {formatCurrency(item.amount)}
                                    </span>
                                    <button
                                      id={`delete-item-btn-${item.id}`}
                                      type="button"
                                      onClick={() => onDeleteMeal(log.id, item.id)}
                                      className="text-slate-300 hover:text-rose-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                                      title="Eliminar gasto"
                                    >
                                      <X className="w-3.5 h-3.5 stroke-[2.5]" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
