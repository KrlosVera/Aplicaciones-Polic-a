/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DailyLog, ExpenseItem } from './types';
import { 
  parseNotesToLogs, 
  getSpanishDateMetadata, 
  generateId, 
  DEFAULT_RAW_NOTES 
} from './utils';
import ExpenseForm from './components/ExpenseForm';
import StatsDashboard from './components/StatsDashboard';
import ExpenseList from './components/ExpenseList';
import NotesImportExport from './components/NotesImportExport';
import MealCalendar from './components/MealCalendar';
import PrintReportModal from './components/PrintReportModal';
import { LayoutDashboard, Receipt, FileCode, CheckCircle, Flame, CalendarDays, Printer } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'contrata_comidas_logs_v1';

export default function App() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [activeTab, setActiveTab] = useState<'inicio' | 'registros' | 'respaldos'>('inicio');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Helper to get today's date formatted as YYYY-MM-DD
  const getTodayStr = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayStr());

  // Load logs on component mount
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        setLogs(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading stored logs, resetting to seed data.', e);
        loadSeedData();
      }
    } else {
      // If empty, seed with the user's example notes so they have immediate data!
      loadSeedData();
    }
  }, []);

  const loadSeedData = () => {
    const initialLogs = parseNotesToLogs(DEFAULT_RAW_NOTES);
    setLogs(initialLogs);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialLogs));
    triggerToast('Se han cargado tus datos históricos del block de notas.');
  };

  // Helper to save state and local storage
  const saveLogs = (newLogs: DailyLog[]) => {
    // Sort chronologically for local storage consistency
    const sorted = [...newLogs].sort((a, b) => a.date.localeCompare(b.date));
    setLogs(sorted);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sorted));
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Add a single meal/expense item to a specific date
  const handleAddExpense = (dateStr: string, category: string, amount: number, notes: string) => {
    const newItem: ExpenseItem = {
      id: generateId(),
      category,
      amount,
      notes
    };

    const updatedLogs = [...logs];
    const existingLogIndex = updatedLogs.findIndex(log => log.date === dateStr);

    if (existingLogIndex !== -1) {
      // Add item to existing day log
      updatedLogs[existingLogIndex].items.push(newItem);
    } else {
      // Get Spanish date parts
      const meta = getSpanishDateMetadata(dateStr);
      const newLog: DailyLog = {
        id: generateId(),
        date: dateStr,
        dayOfWeek: meta.dayOfWeek,
        dayNumber: meta.dayNumber,
        monthName: meta.monthName,
        items: [newItem]
      };
      updatedLogs.push(newLog);
    }

    saveLogs(updatedLogs);
    triggerToast(`Gasto de ${category} registrado con éxito.`);
  };

  // Delete a specific meal item
  const handleDeleteMeal = (dayId: string, itemId: string) => {
    const updatedLogs = logs.map(log => {
      if (log.id === dayId) {
        return {
          ...log,
          items: log.items.filter(item => item.id !== itemId)
        };
      }
      return log;
    }).filter(log => log.items.length > 0); // Delete days with no remaining meals

    saveLogs(updatedLogs);
    triggerToast('Gasto eliminado.');
  };

  // Delete an entire day log
  const handleDeleteDay = (dayId: string) => {
    const updatedLogs = logs.filter(log => log.id !== dayId);
    saveLogs(updatedLogs);
    triggerToast('Día completo eliminado.');
  };

  // Import from notes parsed list
  const handleImportLogs = (importedLogs: DailyLog[], overwrite: boolean) => {
    if (overwrite) {
      saveLogs(importedLogs);
      triggerToast('Se han sobrescrito todos tus datos con las notas importadas.');
    } else {
      // Merge logs
      const mergedLogs = [...logs];
      importedLogs.forEach(impLog => {
        const existingLogIndex = mergedLogs.findIndex(l => l.date === impLog.date);
        if (existingLogIndex !== -1) {
          // Merge items, avoiding duplicate items if IDs somehow clash
          mergedLogs[existingLogIndex].items = [
            ...mergedLogs[existingLogIndex].items,
            ...impLog.items
          ];
        } else {
          mergedLogs.push(impLog);
        }
      });
      saveLogs(mergedLogs);
      triggerToast('Se han combinado tus datos importados con los registros existentes.');
    }
  };

  // Clear all data
  const handleResetAllData = () => {
    if (confirm('¿Estás seguro de que deseas eliminar TODOS tus datos? Perderás todo el historial.')) {
      saveLogs([]);
      triggerToast('Todos los datos han sido borrados.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center py-0 sm:py-8 px-0 sm:px-4">
      {/* Container simulating a sleek mobile device shell on desktop viewports */}
      <div className="w-full sm:max-w-md bg-slate-50 sm:rounded-[40px] sm:shadow-2xl sm:border-[8px] sm:border-slate-800 h-screen sm:h-[840px] flex flex-col overflow-hidden relative">
        
        {/* Mobile Status Bar simulation (only on desktop wrapper for aesthetic value) */}
        <div className="hidden sm:flex bg-white px-6 py-2 justify-between items-center text-[10px] text-slate-500 font-bold border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 text-brand-600" />
            <span>Contrata Comidas App</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full text-[9px] border border-brand-100">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 block"></span>
              Local Storage Activo
            </span>
          </div>
        </div>

        {/* Application Header */}
        <header className="bg-white px-5 py-4 border-b border-slate-100 shrink-0 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="bg-brand-600 p-1.5 rounded-lg text-white shadow-xs">
                <Receipt className="w-4 h-4 stroke-[2.5]" />
              </span>
              <div>
                <h1 className="text-base font-extrabold text-slate-900 tracking-tight">Contrata Comidas</h1>
                <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase">Gestor de Gastos</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Streak Counter */}
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-full" title="Días anotados">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="text-[11px] font-extrabold text-amber-700">{logs.length} d</span>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {showToast && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 animate-bounce">
            <CheckCircle className="w-4 h-4 text-brand-500" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Scrollable Core Content Area */}
        <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 no-scrollbar">
          {activeTab === 'inicio' && (
            <div className="space-y-4">
              {/* Stats Overview */}
              <StatsDashboard logs={logs} onOpenPrint={() => setIsPrintModalOpen(true)} />
              
              {/* Calendar date selection */}
              <MealCalendar 
                logs={logs} 
                selectedDate={selectedDate} 
                onSelectDate={setSelectedDate} 
              />
              
              {/* Quick Expense Form */}
              <ExpenseForm 
                onAddExpense={handleAddExpense} 
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />
            </div>
          )}

          {activeTab === 'registros' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Detalle de Gastos</h2>
                  <span className="text-[10px] text-slate-400 font-semibold">{logs.length} días de registro</span>
                </div>
                <button
                  id="registros-export-pdf-btn"
                  type="button"
                  onClick={() => setIsPrintModalOpen(true)}
                  className="bg-brand-50 border border-brand-200 text-brand-700 font-bold px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 cursor-pointer hover:bg-brand-100 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Exportar PDF
                </button>
              </div>
              
              <ExpenseList 
                logs={logs} 
                onDeleteMeal={handleDeleteMeal} 
                onDeleteDay={handleDeleteDay} 
              />
            </div>
          )}

          {activeTab === 'respaldos' && (
            <div className="space-y-4">
              <NotesImportExport logs={logs} onImportLogs={handleImportLogs} />
              
              {/* Extra Backup Actions Card */}
              <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mantenimiento y Datos</h3>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  Tus datos se guardan en el navegador de este dispositivo celular. Si borras las cookies o datos de navegación, podrías perderlos. Usa la función de copiar para respaldar periódicamente.
                </p>
                <div className="flex gap-2">
                  <button
                    id="reset-logs-btn"
                    type="button"
                    onClick={loadSeedData}
                    className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold py-2 rounded-xl text-xs cursor-pointer text-center"
                  >
                    Restaurar Original
                  </button>
                  <button
                    id="clear-all-data-btn"
                    type="button"
                    onClick={handleResetAllData}
                    className="flex-1 bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold py-2 rounded-xl text-xs cursor-pointer text-center"
                  >
                    Borrar Todo
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Tab-bar Bottom Navigation */}
        <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-2.5 flex justify-around items-center shrink-0 z-40">
          <button
            id="tab-btn-inicio"
            type="button"
            onClick={() => setActiveTab('inicio')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
              activeTab === 'inicio' ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-1" />
            <span className="text-[9px] font-semibold leading-none">Inicio</span>
          </button>

          <button
            id="tab-btn-registros"
            type="button"
            onClick={() => setActiveTab('registros')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer relative ${
              activeTab === 'registros' ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Receipt className="w-5 h-5 mb-1" />
            <span className="text-[9px] font-semibold leading-none">Registros</span>
            {logs.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-500 text-white text-[8px] px-1 py-0.2 rounded-full font-bold">
                {logs.reduce((acc, l) => acc + l.items.length, 0)}
              </span>
            )}
          </button>

          <button
            id="tab-btn-respaldos"
            type="button"
            onClick={() => setActiveTab('respaldos')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
              activeTab === 'respaldos' ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileCode className="w-5 h-5 mb-1" />
            <span className="text-[9px] font-semibold leading-none">Respaldos</span>
          </button>
        </nav>

        {/* Print Report Modal */}
        {isPrintModalOpen && (
          <PrintReportModal logs={logs} onClose={() => setIsPrintModalOpen(false)} />
        )}

      </div>
    </div>
  );
}
