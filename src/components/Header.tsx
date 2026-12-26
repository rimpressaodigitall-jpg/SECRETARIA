import { Users, Truck, Wrench, Volume2, VolumeX, Shield, Navigation } from 'lucide-react';
import { UserRole, SecretariatUser, Driver, Patient } from '../types';
import { APP_VERSION_INFO } from '../version';
import { PWAInstallButton } from './PWAInstallButton';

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
  onCheckUpdates?: () => void;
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
  appUpdateLabel,
  onCheckUpdates
}: HeaderProps) {
  const currentSec = secretaries.find(s => s.id === activeSecretaryId) || secretaries[0];
  const currentDriver = drivers.find(d => d.id === authenticatedEntityId);
  const currentPatient = patients.find(p => p.id === authenticatedEntityId);

  const getAssignedFunctionDisplay = () => {
    if (!isAuthenticated) {
      return { name: 'Acesso Restrito • Identificação Única por CPF', icon: <Shield className="w-4 h-4 text-blue-200" /> };
    }
    switch (currentRole) {
      case 'secretary': 
        return { name: `Secretaria: ${currentSec?.name || 'Gestão'} (${currentSec?.roleTitle || 'Secretário(a)'})`, icon: <Shield className="w-4 h-4 text-blue-200" /> };
      case 'driver': 
        return { name: `Motorista: ${currentDriver?.name || 'Escala Ativa'} (${currentDriver?.vehicle || 'Veículo'})`, icon: <Truck className="w-4 h-4 text-blue-200" /> };
      case 'patient': 
        return { name: `Paciente: ${currentPatient?.fullName || 'Portal do Paciente'}`, icon: <Users className="w-4 h-4 text-blue-200" /> };
      case 'maintenance': 
        return { name: 'Manutenção & Suporte Master (Acesso Total)', icon: <Wrench className="w-4 h-4 text-amber-300" /> };
    }
  };

  const roleInfo = getAssignedFunctionDisplay();

  return (
    <header className="bg-blue-950 text-white border-b border-blue-900 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-1.5 sm:gap-4">
        
        {/* Institutional Branding */}
        <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-900 p-2 sm:p-2.5 rounded-xl border border-blue-800 flex items-center justify-center">
              <Navigation className="w-5 h-5 sm:w-6 sm:h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="bg-blue-900 text-blue-200 text-[10px] sm:text-xs px-2.5 py-0.5 rounded-md font-semibold uppercase tracking-wider border border-blue-800">
                  Inhapi - AL
                </span>
                <button
                  type="button"
                  onClick={onCheckUpdates}
                  title="Sincronizado automaticamente a cada minuto em tempo real"
                  className="bg-emerald-950/90 hover:bg-emerald-900 text-emerald-200 text-[10px] sm:text-xs px-3 py-1 rounded-lg font-mono border border-emerald-500/60 flex items-center gap-2 transition shadow-sm cursor-pointer font-bold"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
                  <span>🟢 {appUpdateLabel || APP_VERSION_INFO.updateLabel}</span>
                </button>
              </div>
              <h1 className="text-sm sm:text-lg font-bold tracking-tight leading-tight text-white mt-0.5">Transporte Saúde</h1>
              <p className="text-[10px] sm:text-xs text-blue-200 hidden sm:block">Secretaria Municipal de Saúde • Inhapi - AL</p>
            </div>
          </div>

          {/* Mobile Audio toggle & PWA Install */}
          <div className="flex md:hidden items-center gap-1.5">
            <PWAInstallButton />
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Som de alertas ativado' : 'Som de alertas silenciado'}
              className={`p-1.5 rounded-lg border transition-all ${
                soundEnabled
                  ? 'bg-blue-900 border-blue-800 text-blue-200'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Assigned Function Name Badge & PWA Install (Desktop) */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-100 bg-blue-900 px-3.5 py-1.5 rounded-xl border border-blue-800">
            {roleInfo.icon}
            <span className="truncate max-w-[280px]">{roleInfo.name}</span>
          </div>
          <PWAInstallButton />
        </div>

        {/* Mobile assigned badge row */}
        <div className="flex md:hidden w-full items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-blue-100 bg-blue-900 rounded-xl border border-blue-800">
          <div className="flex items-center gap-1.5 truncate">
            {roleInfo.icon}
            <span className="truncate">{roleInfo.name}</span>
          </div>
        </div>

      </div>
    </header>
  );
}
