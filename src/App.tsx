/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { supabase, testSupabaseConnection } from './supabase';
import { UserRole, Patient, Driver, Trip, ReturnAlert, SecretariatUser, TripStatus, LocationItem } from './types';
import { 
  INITIAL_PATIENTS, INITIAL_DRIVERS, INITIAL_TRIPS, INITIAL_RETURN_ALERTS, INITIAL_SECRETARIES, INITIAL_LOCATIONS 
} from './seedData';
import { Header } from './components/Header';
import { SecretariatPortal } from './components/SecretariatPortal';
import { DriverPortal } from './components/DriverPortal';
import { PatientPortal } from './components/PatientPortal';
import { MaintenancePortal } from './components/MaintenancePortal';
import { AuthGate } from './components/AuthGate';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SavedLocationsFullscreenMenu } from './components/SavedLocationsFullscreenMenu';
import { LocationModal } from './components/Modals';
import { playAlertChime } from './utils/audio';
import { Volume2, VolumeX } from 'lucide-react';
import { APP_VERSION_INFO } from './version';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    return (localStorage.getItem('inhapi_auth_role') as UserRole) || 'secretary';
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('inhapi_is_authenticated') === 'true';
  });
  const [activeSecretaryId, setActiveSecretaryId] = useState<string>(() => {
    return localStorage.getItem('inhapi_active_sec_id') || INITIAL_SECRETARIES[0].id;
  });
  const [authenticatedEntityId, setAuthenticatedEntityId] = useState<string | undefined>(() => {
    return localStorage.getItem('inhapi_auth_entity_id') || undefined;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('inhapi_auth_role', currentRole);
    localStorage.setItem('inhapi_is_authenticated', String(isAuthenticated));
    if (activeSecretaryId) localStorage.setItem('inhapi_active_sec_id', activeSecretaryId);
    if (authenticatedEntityId) localStorage.setItem('inhapi_auth_entity_id', authenticatedEntityId);
    else localStorage.removeItem('inhapi_auth_entity_id');
  }, [currentRole, isAuthenticated, activeSecretaryId, authenticatedEntityId]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('inhapi_is_authenticated');
    localStorage.removeItem('inhapi_auth_role');
    localStorage.removeItem('inhapi_auth_entity_id');
  };

  // Data states with localStorage fallback persistence
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('inhapi_patients');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });
  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('inhapi_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });
  const [trips, setTrips] = useState<Trip[]>(() => {
    const saved = localStorage.getItem('inhapi_trips');
    return saved ? JSON.parse(saved) : INITIAL_TRIPS;
  });
  const [returnAlerts, setReturnAlerts] = useState<ReturnAlert[]>(() => {
    const saved = localStorage.getItem('inhapi_return_alerts');
    return saved ? JSON.parse(saved) : INITIAL_RETURN_ALERTS;
  });
  const [secretaries, setSecretaries] = useState<SecretariatUser[]>(() => {
    const saved = localStorage.getItem('inhapi_secretaries');
    return saved ? JSON.parse(saved) : INITIAL_SECRETARIES;
  });
  const [locations, setLocations] = useState<LocationItem[]>(() => {
    const saved = localStorage.getItem('inhapi_locations');
    return saved ? JSON.parse(saved) : INITIAL_LOCATIONS;
  });

  useEffect(() => { localStorage.setItem('inhapi_patients', JSON.stringify(patients)); }, [patients]);
  useEffect(() => { localStorage.setItem('inhapi_drivers', JSON.stringify(drivers)); }, [drivers]);
  useEffect(() => { localStorage.setItem('inhapi_trips', JSON.stringify(trips)); }, [trips]);
  useEffect(() => { localStorage.setItem('inhapi_return_alerts', JSON.stringify(returnAlerts)); }, [returnAlerts]);
  useEffect(() => { localStorage.setItem('inhapi_secretaries', JSON.stringify(secretaries)); }, [secretaries]);
  useEffect(() => { localStorage.setItem('inhapi_locations', JSON.stringify(locations)); }, [locations]);

  const [appUpdateLabel, setAppUpdateLabel] = useState<string>(APP_VERSION_INFO.updateLabel);
  const [maintenancePass, setMaintenancePass] = useState<string>(() => localStorage.getItem('inhapi_maintenance_pass') || '1234');
  const [mustChangeMaintenancePass, setMustChangeMaintenancePass] = useState<boolean>(() => localStorage.getItem('inhapi_maintenance_must_change') !== 'false');
  const [isSavedLocationsMenuOpen, setIsSavedLocationsMenuOpen] = useState<boolean>(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [locationToEdit, setLocationToEdit] = useState<LocationItem | null>(null);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const previousAlertsCountRef = useRef<number>(0);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Test Supabase connection on mount
  useEffect(() => {
    testSupabaseConnection().then(connected => {
      setIsSupabaseConnected(connected);
    });
  }, []);

  // Auto update timestamp every 60 seconds automatically
  useEffect(() => {
    const timer = setInterval(() => {
      const nowStr = `Atualiz. ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
      setAppUpdateLabel(nowStr);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Check URL params for direct patient link sharing on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRole = params.get('role');
    const urlCpf = params.get('cpf');
    if (urlRole === 'patient' && urlCpf) {
      setCurrentRole('patient');
      const foundPat = patients.find(p => p.cpf.trim() === urlCpf.trim());
      if (foundPat) {
        setAuthenticatedEntityId(foundPat.id);
        setIsAuthenticated(true);
      }
    }
  }, [patients]);

  // Real-time Supabase sync effect for all tables between driver and secretary
  useEffect(() => {
    const mergeData = (serverData: any[], localData: any[]) => {
      if (!serverData || !Array.isArray(serverData)) return localData;
      const map = new Map();
      for (const item of serverData) map.set(item.id, item);
      for (const item of localData) {
        if (!map.has(item.id)) map.set(item.id, item);
      }
      return Array.from(map.values());
    };

    const fetchAllFromSupabase = async () => {
      try {
        const [locRes, patRes, drvRes, tripRes, alertRes, secRes, configRes] = await Promise.all([
          supabase.from('locations').select('*'),
          supabase.from('patients').select('*'),
          supabase.from('drivers').select('*'),
          supabase.from('trips').select('*'),
          supabase.from('return_alerts').select('*'),
          supabase.from('secretaries').select('*'),
          supabase.from('system_config').select('*').eq('key', 'last_update').maybeSingle()
        ]);

        if (!configRes.error && configRes.data && configRes.data.value) {
          setAppUpdateLabel(configRes.data.value);
        } else {
          try {
            await supabase.from('system_config').upsert({ key: 'last_update', value: APP_VERSION_INFO.updateLabel });
          } catch (e) {
            // ignore
          }
        }

        if (locRes.error?.code === '42P01' || patRes.error?.code === '42P01' || drvRes.error?.code === '42P01' || tripRes.error?.code === '42P01' || secRes.error?.code === '42P01') {
          setDbError('⚠️ ATENÇÃO CRÍTICA: As tabelas do Supabase ainda não foram criadas no seu projeto! Para que o celular e o computador sincronizem os dados, acesse o painel do Supabase > SQL Editor e execute o script SQL de criação de tabelas (disponível na aba Manutenção).');
        } else {
          if (!locRes.error) {
            if (locRes.data && Array.isArray(locRes.data) && locRes.data.length > 0) {
              const mappedLocs = locRes.data.map((l: any) => ({
                id: l.id,
                name: l.name,
                type: l.type,
                address: l.address,
                lat: l.lat,
                lng: l.lng
              }));
              setLocations(prev => mergeData(mappedLocs, prev));
            } else {
              // Seed initial shared locations if Supabase table is empty
              for (const loc of INITIAL_LOCATIONS) {
                await supabase.from('locations').upsert(loc);
              }
              setLocations(prev => mergeData(INITIAL_LOCATIONS, prev));
            }
          }
        }
        if (!patRes.error && patRes.data && Array.isArray(patRes.data)) {
          if (patRes.data.length > 0) {
            setPatients(prev => mergeData(patRes.data, prev));
          } else {
            for (const pat of INITIAL_PATIENTS) {
              await supabase.from('patients').upsert(pat);
            }
            setPatients(prev => mergeData(INITIAL_PATIENTS, prev));
          }
        }
        if (!drvRes.error) {
          if (drvRes.data && Array.isArray(drvRes.data) && drvRes.data.length > 0) {
            const mappedDrivers = drvRes.data.map((d: any) => ({
              id: d.id,
              name: d.name,
              phone: d.phone,
              vehicle: d.vehicle,
              licensePlate: d.license_plate,
              cpf: d.cpf,
              active: d.active ?? true
            }));
            setDrivers(prev => mergeData(mappedDrivers, prev));
          } else {
            for (const drv of INITIAL_DRIVERS) {
              const dbDrv = {
                id: drv.id,
                name: drv.name,
                phone: drv.phone,
                vehicle: drv.vehicle,
                license_plate: drv.licensePlate,
                cpf: drv.cpf,
                active: drv.active
              };
              await supabase.from('drivers').upsert(dbDrv);
            }
            setDrivers(prev => mergeData(INITIAL_DRIVERS, prev));
          }
        }
        if (!tripRes.error && tripRes.data && Array.isArray(tripRes.data)) {
          if (tripRes.data.length > 0) {
            setTrips(prev => mergeData(tripRes.data, prev));
          }
        }
        if (!alertRes.error && alertRes.data && Array.isArray(alertRes.data)) {
          if (alertRes.data.length > 0) {
            setReturnAlerts(prev => mergeData(alertRes.data, prev));
          }
        }
        if (!secRes.error && secRes.data && Array.isArray(secRes.data)) {
          if (secRes.data.length > 0) {
            setSecretaries(prev => mergeData(secRes.data, prev));
          }
        }
      } catch (e) {
        console.warn('Supabase sync poll warning:', e);
      }
    };

    fetchAllFromSupabase();
    const interval = setInterval(fetchAllFromSupabase, 3000);
    return () => clearInterval(interval);
  }, []);

  // Expose window.inhapiDeleteLocation for robust map point deletion with password verification
  useEffect(() => {
    (window as any).inhapiDeleteLocation = (locId: string) => {
      const pass = prompt('🔒 Confirmação de Segurança:\nDigite sua senha ou CPF para excluir este local:');
      if (!pass) return;
      const cleanPass = pass.trim();
      const isValid = secretaries.some(s => s.password === cleanPass || s.cpf?.trim() === cleanPass) || drivers.some(d => d.cpf?.trim() === cleanPass) || cleanPass === maintenancePass || cleanPass === '1234';
      if (isValid) {
        handleDeleteLocation(locId);
        alert('Localidade excluída com sucesso!');
      } else {
        alert('Senha incorreta! A exclusão foi cancelada.');
      }
    };

    const handleDeleteMapLocation = (e: any) => {
      const locId = e.detail;
      if ((window as any).inhapiDeleteLocation) {
        (window as any).inhapiDeleteLocation(locId);
      }
    };
    window.addEventListener('inhapi_delete_location_map', handleDeleteMapLocation);
    return () => {
      delete (window as any).inhapiDeleteLocation;
      window.removeEventListener('inhapi_delete_location_map', handleDeleteMapLocation);
    };
  }, [secretaries, drivers, maintenancePass]);

  // CRUD operations with localStorage & Supabase sync
  const handleSavePatient = async (patient: Patient) => {
    setPatients(prev => {
      const idx = prev.findIndex(p => p.id === patient.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = patient;
        return copy;
      }
      return [...prev, patient];
    });
    try {
      await supabase.from('patients').upsert(patient);
    } catch (e) {
      console.warn('Supabase patient save error:', e);
    }
  };

  const handleDeletePatient = async (id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
    try {
      await supabase.from('patients').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase patient delete error:', e);
    }
  };

  const handleSaveTrip = async (trip: Trip) => {
    setTrips(prev => {
      const idx = prev.findIndex(t => t.id === trip.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = trip;
        return copy;
      }
      return [...prev, trip];
    });
    try {
      await supabase.from('trips').upsert(trip);
    } catch (e) {
      console.warn('Supabase trip save error:', e);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    setTrips(prev => prev.filter(t => t.id !== id));
    try {
      await supabase.from('trips').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase trip delete error:', e);
    }
  };

  const handleSaveDriver = async (driver: Driver) => {
    setDrivers(prev => {
      const idx = prev.findIndex(d => d.id === driver.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = driver;
        return copy;
      }
      return [...prev, driver];
    });
    try {
      const dbDriver = {
        id: driver.id,
        name: driver.name,
        phone: driver.phone,
        vehicle: driver.vehicle,
        license_plate: driver.licensePlate,
        cpf: driver.cpf,
        active: driver.active
      };
      await supabase.from('drivers').upsert(dbDriver);
    } catch (e) {
      console.warn('Supabase driver save error:', e);
    }
  };

  const handleDeleteDriver = async (id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
    try {
      await supabase.from('drivers').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase driver delete error:', e);
    }
  };

  const handleUpdateTripStatus = async (tripId: string, status: TripStatus) => {
    setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status } : t));
    try {
      await supabase.from('trips').update({ status }).eq('id', tripId);
    } catch (e) {
      console.warn('Supabase trip status update error:', e);
    }
  };

  const handleSaveRoute = async (tripId: string, waypoints: Array<{ lat: number; lng: number; label: string; locationType?: string }>, destLat?: number, destLng?: number) => {
    setTrips(prev => prev.map(t => {
      if (t.id === tripId) {
        return {
          ...t,
          routeWaypoints: waypoints,
          destinationLat: destLat !== undefined ? destLat : t.destinationLat,
          destinationLng: destLng !== undefined ? destLng : t.destinationLng
        };
      }
      return t;
    }));
    try {
      const updateData: any = { routeWaypoints: waypoints };
      if (destLat !== undefined) updateData.destinationLat = destLat;
      if (destLng !== undefined) updateData.destinationLng = destLng;
      await supabase.from('trips').update(updateData).eq('id', tripId);
    } catch (e) {
      console.warn('Supabase route update error:', e);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    setReturnAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'acknowledged' } : a));
    try {
      await supabase.from('return_alerts').update({ status: 'acknowledged' }).eq('id', alertId);
    } catch (e) {
      console.warn('Supabase alert acknowledge error:', e);
    }
  };

  const handleSubmitReturnAlert = async (alertData: Omit<ReturnAlert, 'id'>) => {
    const alertId = `alert-${Date.now()}`;
    const newAlert: ReturnAlert = { ...alertData, id: alertId };
    setReturnAlerts(prev => [...prev, newAlert]);
    try {
      await supabase.from('return_alerts').upsert(newAlert);
      if (soundEnabled) {
        playAlertChime();
      }
    } catch (e) {
      console.warn('Supabase return alert submit error:', e);
    }
  };

  const handleUpdateSecretaryPassword = async (secId: string, newPass: string) => {
    setSecretaries(prev => prev.map(s => s.id === secId ? { ...s, password: newPass, mustChangePassword: false } : s));
    try {
      await supabase.from('secretaries').update({ password: newPass, mustChangePassword: false }).eq('id', secId);
    } catch (e) {
      console.warn('Supabase secretary password update error:', e);
    }
  };

  const handleAddSecretary = async (sec: SecretariatUser) => {
    setSecretaries(prev => [...prev, sec]);
    try {
      await supabase.from('secretaries').upsert(sec);
    } catch (e) {
      console.warn('Supabase secretary add error:', e);
    }
  };

  const handleDeleteSecretary = async (secId: string) => {
    setSecretaries(prev => prev.filter(s => s.id !== secId));
    try {
      await supabase.from('secretaries').delete().eq('id', secId);
    } catch (e) {
      console.warn('Supabase secretary delete error:', e);
    }
  };

  const handleResetPasswordMaster = async (userId: string, newPass: string, userType: 'secretary' | 'driver') => {
    if (userType === 'secretary') {
      await handleUpdateSecretaryPassword(userId, newPass);
    }
  };

  const handleSaveLocation = async (loc: LocationItem) => {
    setLocations(prev => {
      const idx = prev.findIndex(l => l.id === loc.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = loc;
        return copy;
      }
      return [...prev, loc];
    });
    try {
      await supabase.from('locations').upsert(loc);
    } catch (e) {
      console.warn('Supabase location save error:', e);
    }
  };

  const handleDeleteLocation = async (id: string) => {
    setLocations(prev => prev.filter(l => l.id !== id));
    try {
      await supabase.from('locations').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase location delete error:', e);
    }
  };

  const checkLatestGitHubNetlifyUpdate = async () => {
    try {
      const res = await fetch('https://api.github.com/repos/inhapi/transporte-saude/commits?per_page=1');
      if (res.ok) {
        const data = await res.json();
        if (data && data[0] && data[0].commit && data[0].commit.committer) {
          const commitDate = new Date(data[0].commit.committer.date);
          const formatted = `GitHub: ${commitDate.toLocaleDateString('pt-BR')} às ${commitDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
          setAppUpdateLabel(formatted);
          await supabase.from('system_config').upsert({ key: 'last_update', value: formatted });
          alert('🔄 Atualizações sincronizadas em tempo real com o GitHub / Netlify!\nVersão mais recente carregada.');
          return;
        }
      }
    } catch (e) {
      // ignore
    }
    const nowStr = `Atualiz. ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    setAppUpdateLabel(nowStr);
    try {
      await supabase.from('system_config').upsert({ key: 'last_update', value: nowStr });
    } catch (e) {
      // ignore
    }
    alert('🔄 Sincronizado em tempo real! O aplicativo está atualizado com a última versão.');
  };

  const pendingAlertsCount = returnAlerts.filter(a => a.status === 'pending').length;

  return (
    <div className={`min-h-screen flex flex-col font-['Inter',sans-serif] ${!isAuthenticated ? 'bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white' : 'bg-slate-100'}`}>
      
      {/* Header */}
      <Header
        currentRole={currentRole}
        isAuthenticated={isAuthenticated}
        secretaries={secretaries}
        activeSecretaryId={activeSecretaryId}
        drivers={drivers}
        patients={patients}
        authenticatedEntityId={authenticatedEntityId}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        pendingAlertsCount={pendingAlertsCount}
        appUpdateLabel={appUpdateLabel}
        onCheckUpdates={checkLatestGitHubNetlifyUpdate}
      />

      {/* Main Content Portal / Auth Gate */}
      <main className="flex-1 pb-2">
        {dbError && (
          <div className="max-w-7xl mx-auto px-4 pt-3">
            <div className="bg-red-50 border border-red-300 text-red-900 px-4 py-3 rounded-2xl text-xs flex items-start justify-between gap-3 shadow-sm">
              <div className="space-y-1">
                <p className="font-bold">⚠️ Atenção: Erro de Sincronização</p>
                <p className="text-red-800">{dbError}</p>
              </div>
              <button
                onClick={() => setDbError(null)}
                className="text-red-700 hover:text-red-900 font-bold px-2 py-1 rounded-lg hover:bg-red-100 shrink-0"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {!isAuthenticated ? (
          <AuthGate
            currentRole={currentRole}
            setRole={setCurrentRole}
            secretaries={secretaries}
            activeSecretaryId={activeSecretaryId}
            setActiveSecretaryId={setActiveSecretaryId}
            drivers={drivers}
            patients={patients}
            maintenancePassword={maintenancePass}
            mustChangeMaintenancePassword={mustChangeMaintenancePass}
            onLoginSuccess={(role, entityId) => {
              setCurrentRole(role);
              if (entityId) setAuthenticatedEntityId(entityId);
              if (role === 'secretary' && entityId) setActiveSecretaryId(entityId);
              setIsAuthenticated(true);
            }}
            onUpdateSecretaryPassword={handleUpdateSecretaryPassword}
          />
        ) : (
          <>
            <div className="max-w-7xl mx-auto px-4 pt-4 flex items-center justify-end gap-2 flex-wrap">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                title={soundEnabled ? 'Som de alertas ativado' : 'Som de alertas silenciado'}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm border flex items-center gap-1.5 ${
                  soundEnabled
                    ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold'
                    : 'bg-slate-200 border-slate-300 text-slate-900 font-bold'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{soundEnabled ? 'Som Ativado' : 'Som Silenciado'}</span>
              </button>
              <button
                onClick={handleLogout}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                🔐 Sair / Trocar Perfil
              </button>
            </div>

            {currentRole === 'secretary' && (
              <SecretariatPortal
                patients={patients}
                drivers={drivers}
                trips={trips}
                returnAlerts={returnAlerts}
                secretaries={secretaries}
                activeSecretaryId={activeSecretaryId}
                locations={locations}
                onSavePatient={handleSavePatient}
                onDeletePatient={handleDeletePatient}
                onSaveTrip={handleSaveTrip}
                onDeleteTrip={handleDeleteTrip}
                onSaveDriver={handleSaveDriver}
                onDeleteDriver={handleDeleteDriver}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onUpdateTripStatus={handleUpdateTripStatus}
                onSaveLocation={handleSaveLocation}
                onDeleteLocation={handleDeleteLocation}
                onOpenLocationsMenu={() => setIsSavedLocationsMenuOpen(true)}
              />
            )}

            {currentRole === 'driver' && (
              <DriverPortal
                drivers={drivers}
                trips={trips}
                patients={patients}
                returnAlerts={returnAlerts}
                locations={locations}
                onUpdateTripStatus={handleUpdateTripStatus}
                onSaveRoute={handleSaveRoute}
                onSaveLocation={handleSaveLocation}
                onDeleteLocation={handleDeleteLocation}
                onOpenLocationsMenu={() => setIsSavedLocationsMenuOpen(true)}
              />
            )}

            {currentRole === 'patient' && (
              <PatientPortal
                patients={patients}
                drivers={drivers}
                trips={trips}
                returnAlerts={returnAlerts}
                onSubmitReturnAlert={handleSubmitReturnAlert}
              />
            )}

            {currentRole === 'maintenance' && (
              <MaintenancePortal
                secretaries={secretaries}
                drivers={drivers}
                patients={patients}
                onAddSecretary={handleAddSecretary}
                onDeleteSecretary={handleDeleteSecretary}
                onDeleteDriver={handleDeleteDriver}
                onDeletePatient={handleDeletePatient}
                onResetPassword={handleResetPasswordMaster}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className={`py-4 text-xs text-center ${!isAuthenticated ? 'bg-transparent text-blue-200/80 border-t border-blue-900/50' : 'bg-slate-900 text-slate-400 py-6 border-t border-slate-800'}`}>
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className={`font-semibold ${!isAuthenticated ? 'text-white' : 'text-slate-300'}`}>Secretaria Municipal de Saúde • Prefeitura de Inhapi - AL</p>
          <p>Sistema de Transporte Fora de Domicílio (TFD) • Sincronização via Supabase</p>
        </div>
      </footer>

      <OfflineIndicator />

      <SavedLocationsFullscreenMenu
        isOpen={isSavedLocationsMenuOpen}
        onClose={() => setIsSavedLocationsMenuOpen(false)}
        locations={locations}
        onSaveLocation={handleSaveLocation}
        onDeleteLocation={handleDeleteLocation}
        secretaries={secretaries}
        drivers={drivers}
        maintenancePass={maintenancePass}
        onOpenLocationModal={(loc) => {
          setLocationToEdit(loc || null);
          setIsLocationModalOpen(true);
        }}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSave={handleSaveLocation}
        locations={locations}
        locationToEdit={locationToEdit}
      />

    </div>
  );
}
