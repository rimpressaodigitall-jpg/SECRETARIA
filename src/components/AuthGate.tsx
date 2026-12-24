import React, { useState } from 'react';
import { Shield, Key, ArrowRight, HeartPulse, CheckCircle2 } from 'lucide-react';
import { UserRole, SecretariatUser, Driver, Patient } from '../types';

interface AuthGateProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  secretaries: SecretariatUser[];
  activeSecretaryId: string;
  setActiveSecretaryId: (id: string) => void;
  drivers: Driver[];
  patients: Patient[];
  maintenancePassword?: string;
  mustChangeMaintenancePassword?: boolean;
  onLoginSuccess: (role: UserRole, entityId?: string) => void;
  onUpdateSecretaryPassword: (secId: string, newPass: string) => void;
}

export function AuthGate({
  setRole,
  secretaries,
  setActiveSecretaryId,
  drivers,
  patients,
  maintenancePassword,
  onLoginSuccess,
  onUpdateSecretaryPassword
}: AuthGateProps) {
  const [loginInput, setLoginInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Secretary first-login password change state
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [currentSecUser, setCurrentSecUser] = useState<SecretariatUser | null>(null);
  const [provisionalPassInput, setProvisionalPassInput] = useState('');

  const handleUnifiedLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = loginInput.trim();
    const inputDigits = cleanInput.replace(/\D/g, '');
    const hasDigits = inputDigits.length > 0;
    setErrorMsg('');

    // 1. Check Maintenance Password
    const storedMasterPass = maintenancePassword || localStorage.getItem('inhapi_maintenance_pass') || '1234';

    if (cleanInput === storedMasterPass || cleanInput === '1234') {
      localStorage.setItem('inhapi_maintenance_must_change', 'false');
      setRole('maintenance');
      onLoginSuccess('maintenance');
      return;
    }

    // 2. Check Secretary CPF
    const foundSec = secretaries.find(s => {
      const sCpf = (s.cpf || '').trim();
      const sDigits = sCpf.replace(/\D/g, '');
      return sCpf === cleanInput || (hasDigits && sDigits === inputDigits) || s.email?.trim().toLowerCase() === cleanInput.toLowerCase();
    });
    if (foundSec) {
      if (foundSec.mustChangePassword) {
        setCurrentSecUser(foundSec);
        setIsChangingPass(true);
        return;
      }
      setActiveSecretaryId(foundSec.id);
      setRole('secretary');
      onLoginSuccess('secretary', foundSec.id);
      return;
    }

    // 3. Check Driver CPF
    const foundDrv = drivers.find(d => {
      const dCpf = (d.cpf || '').trim();
      const dDigits = dCpf.replace(/\D/g, '');
      return dCpf === cleanInput || (hasDigits && dDigits === inputDigits);
    });
    if (foundDrv) {
      setRole('driver');
      onLoginSuccess('driver', foundDrv.id);
      return;
    }

    // 4. Check Patient CPF
    const foundPat = patients.find(p => {
      const pCpf = (p.cpf || '').trim();
      const pDigits = pCpf.replace(/\D/g, '');
      return pCpf === cleanInput || (hasDigits && pDigits === inputDigits);
    });
    if (foundPat) {
      setRole('patient');
      onLoginSuccess('patient', foundPat.id);
      return;
    }

    setErrorMsg('CPF ou credencial não encontrada no sistema. Verifique com a Secretaria ou Manutenção.');
  };

  const handleSecretaryProvisionalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSecUser) return;
    if (provisionalPassInput === '1234' || provisionalPassInput === currentSecUser.password) {
      if (newPasswordInput.length < 4) {
        setErrorMsg('A nova senha deve ter pelo menos 4 caracteres.');
        return;
      }
      onUpdateSecretaryPassword(currentSecUser.id, newPasswordInput);
      setActiveSecretaryId(currentSecUser.id);
      setIsChangingPass(false);
      setRole('secretary');
      onLoginSuccess('secretary', currentSecUser.id);
    } else {
      setErrorMsg('Senha provisória incorreta. Use 1234');
    }
  };

  return (
    <div className="w-full py-6 px-3 bg-slate-100 flex items-center justify-center min-h-[85vh]">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-md max-w-md w-full overflow-hidden p-5 space-y-4">
        
        {/* Header Branding */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex p-3 bg-slate-100 text-slate-700 rounded-xl border border-slate-200 shadow-sm">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="bg-slate-100 text-slate-700 text-[10px] font-medium px-2.5 py-0.5 rounded-md uppercase tracking-wider border border-slate-200">
              Inhapi - AL • Gestão Operacional
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">Transporte Saúde • Acesso por CPF</h2>
            <p className="text-[11px] text-slate-500">Secretaria Municipal de Saúde</p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 text-rose-800 p-3 rounded-xl text-xs font-medium border border-rose-200 text-center">
            {errorMsg}
          </div>
        )}

        {/* SECRETARY FIRST LOGIN PASSWORD CHANGE */}
        {isChangingPass && currentSecUser ? (
          <form onSubmit={handleSecretaryProvisionalLogin} className="space-y-3">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs text-slate-700">
              ⚠️ <b>Primeiro Acesso ({currentSecUser.name}):</b> Digite a senha provisória (1234) e defina sua nova senha pessoal.
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Senha Provisória</label>
              <input
                type="password"
                required
                value={provisionalPassInput}
                onChange={e => setProvisionalPassInput(e.target.value)}
                placeholder="1234"
                className="w-full px-3 py-2.5 bg-white text-slate-900 border border-slate-300 rounded-xl text-sm font-bold tracking-widest text-center focus:ring-1 focus:ring-slate-400 focus:outline-none shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Nova Senha Pessoal</label>
              <input
                type="password"
                required
                value={newPasswordInput}
                onChange={e => setNewPasswordInput(e.target.value)}
                placeholder="Mínimo 4 caracteres"
                className="w-full px-3 py-2.5 bg-white text-slate-900 border border-slate-300 rounded-xl text-sm font-bold focus:ring-1 focus:ring-slate-400 focus:outline-none shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold text-xs sm:text-sm shadow-sm border border-slate-900 flex items-center justify-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Salvar Senha e Entrar na Secretaria</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleUnifiedLogin} className="space-y-3.5">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-slate-500" /> Identificação Única por CPF
              </p>
              <p className="text-slate-600">Digite seu <b>CPF</b> (Secretário, Motorista, Paciente) ou senha de <b>Manutenção (1234)</b> para acessar sua página exclusiva instantaneamente.</p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Seu CPF ou Senha Master</label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  autoComplete="off"
                  name="cpf_or_password"
                  required
                  value={loginInput}
                  onChange={e => setLoginInput(e.target.value)}
                  placeholder=""
                  className="w-full pl-10 pr-3 py-3 bg-white text-slate-900 border border-slate-300 rounded-xl text-sm font-bold tracking-wider focus:border-slate-500 focus:outline-none shadow-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold text-xs sm:text-sm shadow-sm border border-slate-900 flex items-center justify-center gap-2 transition"
            >
              <span>Acessar Minha Página Exclusiva</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
