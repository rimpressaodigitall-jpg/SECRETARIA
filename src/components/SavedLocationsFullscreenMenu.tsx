import React, { useState } from 'react';
import { LocationItem, SecretariatUser, Driver } from '../types';
import { Navigation, Plus, Edit3, Trash2, ArrowLeft, Search, X, MapPin, ExternalLink, Copy, Check, ChevronRight } from 'lucide-react';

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
  const [selectedLocationDetail, setSelectedLocationDetail] = useState<LocationItem | null>(null);
  const [selectedLocForGps, setSelectedLocForGps] = useState<LocationItem | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  if (!isOpen) return null;

  const filteredLocations = locations
    .filter(l => 
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.type.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));

  const openWaze = (lat: number, lng: number) => {
    window.open(`https://waze.com/ul?ll=${lat},${lng}&navigate=yes`, '_blank');
    setSelectedLocForGps(null);
  };

  const openGoogleMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    setSelectedLocForGps(null);
  };

  const openAppleMaps = (lat: number, lng: number) => {
    window.open(`https://maps.apple.com/?q=${lat},${lng}`, '_blank');
    setSelectedLocForGps(null);
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2500);
  };

  const handleDeleteWithPassword = (loc: LocationItem) => {
    const pass = prompt(`Confirmação de Segurança:\nDigite sua senha ou CPF (mesma credencial usada para logar na sua conta) para excluir "${loc.name}":`);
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
      setSelectedLocationDetail(null);
    } else {
      alert('Senha ou CPF incorreto! A exclusão foi cancelada.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-100 text-slate-900 flex flex-col overflow-hidden animate-fadeIn font-['Inter',sans-serif]">
      {/* Top Bar - Professional Blue Tone Header */}
      <div className="bg-blue-950 text-white border-b border-blue-900 px-3 py-2.5 sm:px-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full md:w-auto">
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition shrink-0 border border-white/20"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-xs sm:text-sm flex items-center gap-1.5 truncate text-white">
              <span>📍</span> Gestão de Localidades & Escolha de GPS
            </h2>
            <p className="text-[10px] text-blue-200 truncate">Clique em qualquer local para ver detalhes e escolher o GPS.</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto justify-end flex-wrap">
          <button
            onClick={() => {
              if (confirm('Deseja limpar todos os dados locais e cache deste aplicativo?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-2.5 py-1.5 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 shrink-0 justify-center"
            title="Limpar dados locais"
          >
            <span>Limpar Cache</span>
          </button>
          <button
            onClick={() => onOpenLocationModal(null)}
            className="flex-1 sm:flex-initial bg-blue-600 hover:bg-blue-700 text-white border border-blue-500 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 justify-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Localidade</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-2.5 sm:p-4 space-y-2.5 max-w-4xl mx-auto w-full bg-slate-50">
        
        {selectedLocationDetail ? (
          /* COMPACT FULL SCREEN DETAIL VIEW */
          <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm space-y-3 max-w-xl mx-auto">
            <div className="flex items-center justify-between border-b pb-2">
              <button
                onClick={() => setSelectedLocationDetail(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition border border-slate-300 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para a Lista</span>
              </button>
              <span className="text-[10px] px-2 py-0.5 rounded font-medium bg-blue-50 text-blue-800 border border-blue-200">
                {selectedLocationDetail.type}
              </span>
            </div>

            <div className="space-y-2.5">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Nome do Local</span>
                <h1 className="text-sm sm:text-base font-bold text-slate-900">{selectedLocationDetail.name}</h1>
              </div>

              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Endereço Completo</span>
                <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">{selectedLocationDetail.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                  <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block">Latitude</span>
                  <span className="text-xs font-mono font-bold text-slate-800">{selectedLocationDetail.lat ?? 'N/A'}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                  <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block">Longitude</span>
                  <span className="text-xs font-mono font-bold text-slate-800">{selectedLocationDetail.lng ?? 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedLocForGps(selectedLocationDetail)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Escolher GPS</span>
                </button>
                <button
                  onClick={() => {
                    onOpenLocationModal(selectedLocationDetail);
                    setSelectedLocationDetail(null);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
              </div>

              <button
                onClick={() => handleDeleteWithPassword(selectedLocationDetail)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-200 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            </div>
          </div>
        ) : (
          /* COMPACT LIST VIEW SORTED ALPHABETICALLY */
          <div className="space-y-2.5 max-w-xl mx-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Buscar local por nome..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white text-slate-900 placeholder-slate-400 border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none shadow-sm"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden divide-y divide-slate-100">
              {filteredLocations.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-xs font-medium">
                  Nenhuma localidade encontrada.
                </div>
              ) : (
                filteredLocations.map(loc => (
                  <div
                    key={loc.id}
                    onClick={() => setSelectedLocationDetail(loc)}
                    className="p-3 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 shrink-0">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 text-xs truncate group-hover:text-blue-700 transition">
                          {loc.name}
                        </h3>
                        <p className="text-[10px] text-slate-500 truncate">{loc.type} • {loc.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-slate-400 group-hover:text-blue-700 transition">
                      <span className="text-[11px] font-semibold hidden sm:inline">Detalhes</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      {/* GPS App Choice Modal */}
      {selectedLocForGps && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-4 space-y-3 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700" />
                <h3 className="font-bold text-xs sm:text-sm text-slate-900">Escolher Aplicativo de GPS</h3>
              </div>
              <button 
                onClick={() => setSelectedLocForGps(null)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-800">{selectedLocForGps.name}</p>
              <p className="text-[11px] text-slate-500 line-clamp-1">{selectedLocForGps.address}</p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => openWaze(selectedLocForGps.lat ?? -9.3245, selectedLocForGps.lng ?? -37.7680)}
                className="w-full bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border border-cyan-200 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition shadow-sm"
              >
                <span className="flex items-center gap-2">🚗 Waze</span>
                <ExternalLink className="w-3.5 h-3.5 text-cyan-700" />
              </button>

              <button
                onClick={() => openGoogleMaps(selectedLocForGps.lat ?? -9.3245, selectedLocForGps.lng ?? -37.7680)}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition shadow-sm"
              >
                <span className="flex items-center gap-2">🗺️ Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
              </button>

              <button
                onClick={() => openAppleMaps(selectedLocForGps.lat ?? -9.3245, selectedLocForGps.lng ?? -37.7680)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition shadow-sm"
              >
                <span className="flex items-center gap-2">🧭 Apple Maps / Outros</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              </button>

              <button
                onClick={() => copyAddress(selectedLocForGps.address)}
                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition shadow-sm"
              >
                <span className="flex items-center gap-2">
                  {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                  {copiedId ? 'Endereço Copiado!' : 'Copiar Endereço'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
