import { Patient, Driver, Trip, TripPatientStatus, ReturnAlert, SecretariatUser, LocationItem } from './types';

export const INITIAL_SECRETARIES: SecretariatUser[] = [
  { 
    id: 'sec-1', 
    name: 'Maria Francisca da Silva', 
    cpf: '111.111.111-11',
    email: 'francisca.saude@inhapi.al.gov.br', 
    password: '1234', 
    mustChangePassword: true, 
    roleTitle: 'Secretária Executiva de Saúde (Perfil 1)' 
  },
  { 
    id: 'sec-2', 
    name: 'José Carlos de Oliveira', 
    cpf: '222.222.222-22',
    email: 'carlos.tfd@inhapi.al.gov.br', 
    password: '1234', 
    mustChangePassword: true, 
    roleTitle: 'Coordenador de TFD e Viagens (Perfil 2)' 
  },
  { 
    id: 'sec-3', 
    name: 'Ana Paula Medeiros', 
    cpf: '333.333.333-33',
    email: 'anapaula.reg@inhapi.al.gov.br', 
    password: '1234', 
    mustChangePassword: true, 
    roleTitle: 'Regulação e Marcação (Perfil 3)' 
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'drv-test',
    name: 'Motorista de Teste (Inhapi)',
    cpf: '12345678900',
    phone: '(82) 99999-9999',
    vehicle: 'Van Mercedes Sprinter',
    licensePlate: 'ABC-1234',
    active: true
  }
];
export const INITIAL_PATIENTS: Patient[] = [];
export const INITIAL_TRIPS: Trip[] = [];
export const INITIAL_TRIP_PATIENT_STATUS: TripPatientStatus[] = [];
export const INITIAL_RETURN_ALERTS: ReturnAlert[] = [];
export const INITIAL_LOCATIONS: LocationItem[] = [
  {
    id: 'loc-inhapi',
    name: 'Prefeitura / Sede - Inhapi',
    type: 'Partida',
    address: 'Centro, Inhapi - AL',
    lat: -9.3245,
    lng: -37.8123
  },
  {
    id: 'loc-apoio',
    name: 'Casa de Apoio TFD',
    type: 'Ponto de Apoio',
    address: 'Maceió - AL',
    lat: -9.6658,
    lng: -35.7353
  },
  {
    id: 'loc-maceio',
    name: 'Hospital Universitário (HU) - Maceió',
    type: 'Destino',
    address: 'Tabuleiro do Martins, Maceió - AL',
    lat: -9.5583,
    lng: -35.7761
  },
  {
    id: 'loc-arapiraca',
    name: 'Hospital Regional de Arapiraca',
    type: 'Destino',
    address: 'Arapiraca - AL',
    lat: -9.7519,
    lng: -36.6578
  }
];
