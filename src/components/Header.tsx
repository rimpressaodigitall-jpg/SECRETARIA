import { Users, Truck, Wrench, Volume2, VolumeX, Shield, Navigation } from 'lucide-react';
import { UserRole, SecretariatUser, Driver, Patient } from '../types';
import { APP_VERSION_INFO } from '../version';

interface HeaderProps {
  currentRole: UserRole;
  isAuthenticated: boolean;
  secretaries: SecretariatUser[];
  activeSecretaryId: string;
  drivers: Driver[];
  patients: Patient[];
  authenticatedEntityId?: string;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  pendingAlertsCount: number;
  appUpdateLabel?: string;
}

export function Header({
  currentRole,
  isAuthenticated,
  secretaries,
  activeSecretaryId,
  drivers,
  patients,
  authenticatedEntityId,
  soundEnabled,
  setSoundEnabled,
  appUpdateLabel
}: HeaderProps) {
  const currentSec = secretaries.find(s => s.id === activeSecretaryId) || secretaries[0];
  const currentDriver = drivers.find(d => d.id === authenticatedEntityId);
  const currentPatient = patients.find(p => p.id === authenticatedEntityId);

  const getAssignedFunctionDisplay = () => {
    if (!isAuthenticated) {
      return { name: 'Acesso Restrito • Identificação Única por CPF', icon: <Shield className="w-4 h-4 text-blue-300" /> };
    }
    switch (currentRole) {
      case 'secretary': 
        return { name: `Secretaria: ${currentSec?.name || 'Gestão'} (${currentSec?.roleTitle || 'Secretário(a)'})`, icon: <Shield className="w-4 h-4 text-blue-300" /> };
      case 'driver': 
        return { name: `Motorista: ${currentDriver?.name || 'Escala Ativa'} (${currentDriver?.vehicle || 'Veículo'})`, icon: <Truck className="w-4 h-4 text-sky-300" /> };
      case 'patient': 
        return { name: `Paciente: ${currentPatient?.fullName || 'Portal do Paciente'}`, icon: <Users className="w-4 h-4 text-sky-300" /> };
      case 'maintenance': 
        return { name: 'Manutenção & Suporte Master (Acesso Total)', icon: <Wrench className="w-4 h-4 text-blue-300" /> };
    }
  };

  const roleInfo = getAssignedFunctionDisplay();

  return (
    <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 py-2 sm:px-4 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-1.5 sm:gap-4">
        
        {/* Institutional Branding */}
        <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-800/40 p-2 sm:p-2.5 rounded-xl border border-blue-700/50 flex items-center justify-center">
              <Navigation className="w-5 h-5 sm:w-6 sm:h-6 text-sky-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="bg-blue-700 text-blue-100 text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                  Inhapi - AL
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[9px] px-2 py-0.5 rounded-full font-mono border border-emerald-500/30">
                  🔄 {appUpdateLabel || APP_VERSION_INFO.updateLabel}
                </span>
              </div>
              <h1 className="text-sm sm:text-lg font-bold tracking-tight leading-tight">Transporte Saúde</h1>
              <p className="text-[10px] sm:text-xs text-blue-200 hidden sm:block">Secretaria Municipal de Saúde • Inhapi - AL</p>
            </div>
          </div>

          {/* Mobile Audio toggle button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Som de alertas ativado' : 'Som de alertas silenciado'}
              className={`p-1.5 rounded-lg border transition-all ${
                soundEnabled
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Assigned Function Name Badge (Desktop) */}
        <div className="hidden md:flex items-center gap-2 text-xs font-bold text-white bg-blue-900/50 px-3 py-1.5 rounded-xl border border-blue-800/50">
          {roleInfo.icon}
          <span className="truncate max-w-[320px]">{roleInfo.name}</span>
        </div>

        {/* Mobile assigned badge row */}
        <div className="flex md:hidden w-full items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-900/50 rounded-xl border border-blue-800/50">
          <div className="flex items-center gap-1.5 truncate">
            {roleInfo.icon}
            <span className="truncate">{roleInfo.name}</span>
          </div>
        </div>

      </div>
    </header>
  );
}
