/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog } from '../types';
import { formatCurrency, MONTH_NAME_MAP } from '../utils';
import { Printer, X, Download, FileText, CheckCircle, Calendar, FileDown } from 'lucide-react';

interface PrintReportModalProps {
  logs: DailyLog[];
  onClose: () => void;
}

export default function PrintReportModal({ logs, onClose }: PrintReportModalProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  // Group logs to let user choose a month to export
  const availableMonths: Record<string, string> = {};
  logs.forEach(log => {
    const monthKey = log.date.substring(0, 7); // YYYY-MM
    const [_, monthStr] = monthKey.split('-');
    const monthIndex = (parseInt(monthStr) || 7) - 1;
    const monthName = MONTH_NAME_MAP[monthIndex] || 'Julio';
    availableMonths[monthKey] = `${monthName} ${log.date.substring(0, 4)}`;
  });

  // Filter logs for selected month
  const filteredLogs = [...logs]
    .filter(log => selectedMonth === 'all' || log.date.startsWith(selectedMonth))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Compute stats
  const totalAmount = filteredLogs.reduce((acc, log) => {
    return acc + log.items.reduce((s, i) => s + i.amount, 0);
  }, 0);

  const totalMeals = filteredLogs.reduce((acc, log) => acc + log.items.length, 0);
  const totalDays = filteredLogs.length;

  const handlePrint = () => {
    // We can trigger standard window.print()
    // We will append specialized printable styles to only print the report container!
    window.print();
  };

  return (
    <div id="print-modal-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 print:p-0 print:bg-white print:relative print:inset-auto">
      {/* Container */}
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-100 print:shadow-none print:border-none print:max-h-none print:w-full print:rounded-none">
        
        {/* Controls - Hidden during Printing */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">Exportar a PDF / Impresión</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Generar Reporte Limpio</p>
            </div>
          </div>
          <button
            id="close-print-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Bar - Hidden during Printing */}
        <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between shrink-0 print:hidden">
          <div className="w-full sm:w-auto flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Filtrar mes:</span>
            <select
              id="print-month-filter"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-700 w-full sm:w-auto cursor-pointer"
            >
              <option value="all">Todos los registros ({logs.length} días)</option>
              {Object.entries(availableMonths).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <button
            id="trigger-print-btn"
            type="button"
            onClick={handlePrint}
            className="w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all"
          >
            <Printer className="w-4 h-4" />
            Imprimir / Guardar como PDF
          </button>
        </div>

        {/* Helpful Tip Box - Hidden during Printing */}
        <div className="px-5 py-3 bg-blue-50/50 border-b border-slate-100 flex items-start gap-2.5 print:hidden">
          <CheckCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
            <strong>Consejo para Celulares:</strong> Al hacer clic en el botón superior, se abrirá la vista de impresión nativa de tu teléfono. Selecciona <strong>"Guardar como PDF"</strong> para descargarlo directo a tu celular.
          </p>
        </div>

        {/* The Printable Page - Styled both for Screen Preview and Printing */}
        <div id="printable-report-area" className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-white print:overflow-visible print:p-0 print:bg-white no-scrollbar">
          
          {/* Invoice-style Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">REPORTE DE GASTOS</h1>
              <p className="text-xs font-bold text-brand-600 tracking-wide uppercase">CONTRATA COMIDAS</p>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Generado el: {new Date().toLocaleDateString('es-ES')}</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Rango de Reporte</span>
              <span className="text-xs font-extrabold text-slate-800 block">
                {selectedMonth === 'all' ? 'Todo el Historial' : availableMonths[selectedMonth]}
              </span>
            </div>
          </div>

          {/* Key Metrics row */}
          <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-slate-50 print:border">
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Gasto Total</span>
              <span className="text-lg font-extrabold text-slate-900">{formatCurrency(totalAmount)}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Comidas</span>
              <span className="text-lg font-extrabold text-slate-900">{totalMeals} Registros</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Días Cubiertos</span>
              <span className="text-lg font-extrabold text-slate-900">{totalDays} Días</span>
            </div>
          </div>

          {/* Details Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b pb-1">Desglose Detallado</h3>
            
            {filteredLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No hay datos para el rango seleccionado.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                    <th className="py-2">Día / Fecha</th>
                    <th className="py-2">Categoría</th>
                    <th className="py-2">Nota / Detalle</th>
                    <th className="py-2 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredLogs.map(log => (
                    <React.Fragment key={log.id}>
                      {log.items.map((item, index) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          {index === 0 ? (
                            <td className="py-2 font-bold text-slate-800" rowSpan={log.items.length}>
                              {log.dayOfWeek} {log.dayNumber} {log.monthName}
                            </td>
                          ) : null}
                          <td className="py-2 text-slate-600 font-medium">{item.category}</td>
                          <td className="py-2 text-slate-500 italic font-medium">{item.notes || '-'}</td>
                          <td className="py-2 text-right font-extrabold text-slate-900">{formatCurrency(item.amount)}</td>
                        </tr>
                      ))}
                      {/* Day summary row */}
                      <tr className="bg-slate-50/30 text-[10px] font-bold text-slate-500 border-b border-slate-100">
                        <td colSpan={3} className="py-1 text-right">Total {log.dayOfWeek} {log.dayNumber}:</td>
                        <td className="py-1 text-right text-slate-800 font-extrabold">
                          {formatCurrency(log.items.reduce((s, i) => s + i.amount, 0))}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer Signature */}
          <div className="pt-8 border-t border-dashed border-slate-200 flex justify-between items-center text-[9px] text-slate-400 font-medium">
            <span>Contrata Comidas App — Tu block de notas inteligente</span>
            <span>https://ai.studio/build</span>
          </div>

        </div>
      </div>
    </div>
  );
}
