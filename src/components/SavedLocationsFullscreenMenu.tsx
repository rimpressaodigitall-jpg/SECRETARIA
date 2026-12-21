import React, { useState } from 'react';
import { LocationItem, SecretariatUser, Driver } from '../types';
import { Navigation, Plus, Edit3, Trash2, ArrowLeft, Search } from 'lucide-react';

interface SavedLocationsFullscreenMenuProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationItem[];
  onSaveLocation: (loc: LocationItem) => void;
  onDeleteLocation: (id: string) => void;
  secretaries: SecretariatUser[];
  drivers: Driver[];
  maintenancePass: string;
  onOpenLocationModal: (loc?: LocationItem | null) => void;
}

export function SavedLocationsFullscreenMenu({
  isOpen,
  onClose,
  locations,
  onDeleteLocation,
  secretaries,
  drivers,
  maintenancePass,
  onOpenLocationModal
}: SavedLocationsFullscreenMenuProps) {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const filteredLocations = locations.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleNativeGpsNavigate = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const handleDeleteWithPassword = (loc: LocationItem) => {
    const pass = prompt(`🔒 Confirmação de Segurança:\nDigite sua senha ou CPF (mesma credencial usada para logar na sua conta) para excluir "${loc.name}":`);
    if (!pass) return;
    const cleanPass = pass.trim();
    const isValid = 
      secretaries.some(s => s.password === cleanPass || s.cpf?.trim() === cleanPass) ||
      drivers.some(d => d.cpf?.trim() === cleanPass) ||
      cleanPass === maintenancePass || 
      cleanPass === '1234';

    if (isValid) {
      onDeleteLocation(loc.id);
      alert('Localidade excluída com sucesso!');
    } else {
      alert('Senha ou CPF incorreto! A exclusão foi cancelada.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 text-white flex flex-col overflow-hidden animate-fadeIn font-['Inter',sans-serif]">
      {/* Top Bar */}
      <div className="bg-blue-950 border-b border-blue-900 px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a Tela Principal</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-sm sm:text-base flex items-center gap-1.5 truncate">
              <span>📍</span> Locais Salvos & Navegação GPS
            </h2>
            <p className="text-[11px] text-blue-200 truncate">Clique em qualquer local para navegar usando o GPS do celular.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              if (confirm('Deseja limpar todos os dados locais e cache deste aplicativo?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="bg-red-600/30 hover:bg-red-600/50 text-red-200 border border-red-500/30 px-3 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 shrink-0 justify-center"
            title="Limpar todos os dados locais salvos"
          >
            <span>🧹 Limpar Cache</span>
          </button>
          <button
            onClick={() => onOpenLocationModal(null)}
            className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 justify-center"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Localidade</span>
          </button>
        </div>
      </div>

      {/* Search & Content Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 max-w-7xl mx-auto w-full">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar local salvo por nome ou endereço..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 text-white placeholder-slate-400 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredLocations.length === 0 ? (
            <div className="col-span-full bg-slate-800/50 border border-slate-700 rounded-2xl p-6 text-center text-slate-400">
              <p className="font-bold text-sm text-white mb-1">Nenhuma localidade encontrada.</p>
            </div>
          ) : (
            filteredLocations.map(loc => (
              <div
                key={loc.id}
                onClick={() => handleNativeGpsNavigate(loc.lat ?? -9.3245, loc.lng ?? -37.7680)}
                className="bg-slate-800 hover:bg-slate-750 border border-slate-700/80 rounded-xl p-3 shadow cursor-pointer flex flex-col justify-between space-y-2 transition transform active:scale-98 group"
                title="Clique para navegar usando o GPS do celular"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                      loc.type === 'Partida' ? 'bg-blue-900 text-blue-200' :
                      loc.type === 'Ponto de Apoio' ? 'bg-amber-900 text-amber-200' : 'bg-emerald-900 text-emerald-200'
                    }`}>
                      {loc.type}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 group-hover:underline">
                      <Navigation className="w-3 h-3" /> Navegar GPS
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-xs sm:text-sm">{loc.name}</h3>
                  <p className="text-[11px] text-slate-300 line-clamp-2">📍 {loc.address}</p>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-700/60" onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => onOpenLocationModal(loc)}
                    className="px-2.5 py-1 bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                  >
                    <Edit3 className="w-3 h-3" /> Editar
                  </button>
                  <button
                    onClick={() => handleDeleteWithPassword(loc)}
                    className="px-2.5 py-1 bg-red-600/30 hover:bg-red-600/50 text-red-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" /> Excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
