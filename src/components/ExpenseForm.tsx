/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Sun, UtensilsCrossed, Moon, HelpCircle, Sparkles } from 'lucide-react';
import { formatCurrency } from '../utils';

interface ExpenseFormProps {
  onAddExpense: (date: string, category: string, amount: number, notes: string) => void;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export default function ExpenseForm({ onAddExpense, selectedDate, onSelectDate }: ExpenseFormProps) {
  const [category, setCategory] = useState('Almuerzo');
  const [customCategory, setCustomCategory] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [notes, setNotes] = useState('');

  const activeCategory = category === 'Otro' ? customCategory : category;

  // Preset values for quick tapping!
  const amountPresets = [9000, 12000, 15000, 20000];
  const categoryPresets = [
    { name: 'Almuerzo', icon: UtensilsCrossed, color: 'text-amber-600 bg-amber-50 border-amber-200' },
    { name: 'Cena', icon: Moon, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
    { name: 'Desayuno', icon: Sun, color: 'text-orange-600 bg-orange-50 border-orange-200' },
    { name: 'Mecato', icon: Sparkles, color: 'text-rose-600 bg-rose-50 border-rose-200' },
    { name: 'Otro', icon: HelpCircle, color: 'text-slate-600 bg-slate-50 border-slate-200' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount <= 0) {
      alert('Por favor ingresa un valor válido.');
      return;
    }
    
    const finalCategory = category === 'Otro' ? (customCategory.trim() || 'Otro') : category;
    onAddExpense(selectedDate, finalCategory, Number(amount), notes.trim());
    
    // Reset state for next entry
    setAmount('');
    setNotes('');
    setCustomCategory('');
  };

  return (
    <form id="expense-form" onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-100">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
          Anotar Gasto
        </h3>
        <input
          id="expense-date"
          type="date"
          value={selectedDate}
          onChange={(e) => onSelectDate(e.target.value)}
          className="text-xs font-semibold text-brand-700 bg-brand-50 px-3 py-1.5 rounded-full border border-brand-100 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
        />
      </div>

      {/* Category Select */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Categoría</label>
        <div className="grid grid-cols-5 gap-2">
          {categoryPresets.map((preset) => {
            const Icon = preset.icon;
            const isSelected = category === preset.name;
            return (
              <button
                id={`cat-preset-${preset.name.toLowerCase()}`}
                key={preset.name}
                type="button"
                onClick={() => setCategory(preset.name)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                  isSelected
                    ? 'bg-brand-600 border-brand-600 text-white shadow-sm ring-2 ring-brand-100'
                    : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                <span className="text-[10px] font-medium leading-none truncate w-full">{preset.name}</span>
              </button>
            );
          })}
        </div>

        {category === 'Otro' && (
          <div className="mt-2">
            <input
              id="expense-custom-category"
              type="text"
              placeholder="¿Qué tipo de comida? (Ej: Merienda, Helado)"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-slate-50"
              required
            />
          </div>
        )}
      </div>

      {/* Cost Amount Input */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Valor / Costo</label>
          <span className="text-xs font-bold text-brand-600">
            {amount ? formatCurrency(amount) : '$ 0'}
          </span>
        </div>
        
        {/* Presets */}
        <div className="grid grid-cols-4 gap-2">
          {amountPresets.map((val) => (
            <button
              id={`amount-preset-${val}`}
              key={val}
              type="button"
              onClick={() => setAmount(val)}
              className={`py-1.5 px-1 rounded-lg text-xs font-semibold border text-center transition-all ${
                amount === val
                  ? 'bg-brand-100 border-brand-300 text-brand-700 font-bold'
                  : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {formatCurrency(val)}
            </button>
          ))}
        </div>

        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">$</span>
          <input
            id="expense-amount"
            type="number"
            inputMode="numeric"
            placeholder="Ingresa el valor (Ej: 12000)"
            value={amount}
            onChange={(e) => {
              const val = e.target.value;
              setAmount(val === '' ? '' : Number(val));
            }}
            className="w-full pl-7 pr-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-slate-50 text-sm font-medium"
            required
          />
        </div>
      </div>

      {/* Notes / Restaurant */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Nota / Detalle (Opcional)</label>
        <input
          id="expense-notes"
          type="text"
          placeholder="Ej: Valoyes, Central, Casero..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-slate-50"
        />
      </div>

      {/* Submit Button */}
      <button
        id="submit-expense-btn"
        type="submit"
        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm active:scale-95 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        Agregar Gasto
      </button>
    </form>
  );
}
