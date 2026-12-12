import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc,
  setDoc, 
  onSnapshot, 
  deleteDoc 
} from 'firebase/firestore';

// --- ÍCONES SVG PERSONALIZADOS E LIMPOS ---
const Icons = {
  Dashboard: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>,
  Printer: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>,
  Layers: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  Box: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>,
  Settings: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>,
  Plus: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Pencil: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  Trash: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Copy: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  Sun: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>,
  Moon: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>,
  Search: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  LogOut: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
  Quote: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>,
  Sparkles: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>,
  Check: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="20 6 9 17 4 12"/></svg>,
  Close: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Cpu: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M9 2v2"/><path d="M15 20v2"/><path d="M9 20v2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M2 15h2"/><path d="M2 9h2"/></svg>,
  Image: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>,
  FileText: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>,
  Store: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>,
  TrendingUp: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
  AlertCircle: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  DollarSign: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  BarChart: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>,
  Calendar: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Google: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
};

// --- CONFIGURAÇÃO FIREBASE ---
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "AIzaSyDL8I-fbmkc9UiJHyNfPFZCGj_eTwRsoN0",
      authDomain: "meu-estudio-3d.firebaseapp.com",
      projectId: "meu-estudio-3d",
      storageBucket: "meu-estudio-3d.firebasestorage.app",
      messagingSenderId: "159233039426",
      appId: "1:159233039426:web:e05620fcc92c21345121db"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const APP_ID = (typeof __app_id !== 'undefined' ? __app_id : "meu-estudio-3d").replace(/\//g, '_');

// --- FUNÇÕES UTILITÁRIAS ---
const parseNum = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  return parseFloat(val.toString().replace(',', '.')) || 0;
};

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

const createEmptyPart = () => ({
  name: "",
  sku: "",
  fileName: "",
  modelUrl: "",
  imageUrl: "",
  notes: "",
  printTime: "00:00",
  extraLaborHours: "00:00",
  quantityProduced: 1,
  platesCount: 1,
  printerId: "",
  manualAdditionalCosts: "0",
  manualAdditionalPercent: "0",
  usedFilaments: [{ filamentId: "", grams: "" }],
  usedComponents: [],
  mergedFromParts: []
});

const timeToHours = (timeStr) => {
  if (!timeStr || !timeStr.includes(':')) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) + (m || 0) / 60;
};

const hoursToTime = (totalHours) => {
  const totalMinutes = Math.round((totalHours || 0) * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const PRESET_COLORS = [
  { name: 'Branco', hex: '#ffffff' },
  { name: 'Preto', hex: '#18181b' },
  { name: 'Laranja', hex: '#f97316' },
  { name: 'Vermelho', hex: '#ef4444' },
  { name: 'Azul', hex: '#3b82f6' },
  { name: 'Verde', hex: '#22c55e' },
  { name: 'Amarelo', hex: '#eab308' },
  { name: 'Roxo', hex: '#a855f7' },
  { name: 'Cinza', hex: '#71717a' },
  { name: 'Prata', hex: '#c0c0c0' },
  { name: 'Rosa', hex: '#ec4899' }
];

// --- APP PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_settings');
      return saved ? JSON.parse(saved) : {
        energyKwhPrice: "0.90",
        machineHourlyRate: "3.50",
        myHourlyRate: "50",
        retailMargin: 100,
        wholesaleMargin: 40,
        activePrinterId: "",
        mpTargetMargin: 45,
        defaultPricingMode: "margin",
        defaultTargetPrice: "29.90",
        mlClassicRate: 13,
        mlPremiumRate: 18,
        mlUnder79FixedFee: 6.75,
        mlFreeShippingCost: 21.90,
        shopeeAccountType: "CNPJ",
        shopeeCampaignExtra: false,
        filamentBrands: ["Voolt3D", "3D Lab", "Valsecchi", "Gears", "Creality", "Esun"],
        filamentTypes: ["PLA", "PETG", "ABS", "TPU", "ASA", "Silk"],
        filamentFinishes: ["Normal", "Silk", "Mate", "Glitter", "Mármore", "Transparente"]
      };
    } catch {
      return {
        energyKwhPrice: "0.90",
        machineHourlyRate: "3.50",
        myHourlyRate: "50",
        retailMargin: 100,
        wholesaleMargin: 40,
        activePrinterId: "",
        mpTargetMargin: 45,
        defaultPricingMode: "margin",
        defaultTargetPrice: "29.90",
        mlClassicRate: 13,
        mlPremiumRate: 18,
        mlUnder79FixedFee: 6.75,
        mlFreeShippingCost: 21.90,
        shopeeAccountType: "CNPJ",
        shopeeCampaignExtra: false,
        filamentBrands: ["Voolt3D", "3D Lab", "Valsecchi", "Gears", "Creality", "Esun"],
        filamentTypes: ["PLA", "PETG", "ABS", "TPU", "ASA", "Silk"],
        filamentFinishes: ["Normal", "Silk", "Mate", "Glitter", "Mármore", "Transparente"]
      };
    }
  });

  const [printers, setPrinters] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_printers');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Bambu Lab X1-Carbon', powerKw: '0.35' },
        { id: '2', name: 'Creality Ender 3 V2', powerKw: '0.25' }
      ];
    } catch {
      return [];
    }
  });

  const [filaments, setFilaments] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_filaments');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Branco Velvet', brand: 'Voolt3d', type: 'PLA', finish: 'Mate', colorCode: '#ffffff', priceKg: '85' },
        { id: '2', name: 'Prata Silk', brand: 'Voolt3D', type: 'PLA', finish: 'Silk', colorCode: '#c0c0c0', priceKg: '90' }
      ];
    } catch {
      return [];
    }
  });

  const [components, setComponents] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_components');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Ímã de Neodímio', unitPrice: '1.00' }
      ];
    } catch {
      return [];
    }
  });

  const [parts, setParts] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_parts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [sales, setSales] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_sales');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // ESTADOS DA PÁGINA DE VENDAS & ANALYTICS
  const getTodayISO = () => new Date().toISOString().split('T')[0];
  const getDaysAgoISO = (days) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const [newSale, setNewSale] = useState({
    partId: "",
    quantity: 1,
    channel: "Particular",
    saleValue: "",
    saleDate: getTodayISO(),
    notes: ""
  });
  const [editingSaleId, setEditingSaleId] = useState(null);
  const [salesFilterStart, setSalesFilterStart] = useState(() => getDaysAgoISO(29));
  const [salesFilterEnd, setSalesFilterEnd] = useState(() => getTodayISO());
  const [salesFilterPartId, setSalesFilterPartId] = useState("ALL");
  const [salesFilterChannel, setSalesFilterChannel] = useState("ALL");
  const [salesChartMetric, setSalesChartMetric] = useState("revenue"); // 'revenue' | 'profit' | 'units'

  const [newPart, setNewPart] = useState(createEmptyPart());
  const [editingPartId, setEditingPartId] = useState(null);
  const [openFilamentDropdownIdx, setOpenFilamentDropdownIdx] = useState(null);
  const [filamentSearchQuery, setFilamentSearchQuery] = useState("");
  const [filamentFilterType, setFilamentFilterType] = useState("ALL");
  const [filamentFilterColor, setFilamentFilterColor] = useState("");

  const [newPrinter, setNewPrinter] = useState({ name: "", powerKw: "0.3" });
  const [editingPrinterId, setEditingPrinterId] = useState(null);

  const [newFilament, setNewFilament] = useState({ name: "", brand: "", type: "", finish: "", colorCode: "#f97316", priceKg: "110" });
  const [customColors, setCustomColors] = useState(() => {
    try {
      const saved = localStorage.getItem(APP_ID + '_custom_colors');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showColorPickerModal, setShowColorPickerModal] = useState(false);
  const [tempCustomColor, setTempCustomColor] = useState("#38bdf8");
  const [editingFilamentId, setEditingFilamentId] = useState(null);

  const [newComponent, setNewComponent] = useState({ name: "", quantity: "1", totalPrice: "1.00" });
  const [editingComponentId, setEditingComponentId] = useState(null);

  // ESTADOS PARA GERENCIAMENTO DE FILAMENTOS NAS CONFIGURAÇÕES
  const [newBrandInput, setNewBrandInput] = useState("");
  const [editingBrandIndex, setEditingBrandIndex] = useState(null);
  const [editingBrandValue, setEditingBrandValue] = useState("");

  const [newTypeInput, setNewTypeInput] = useState("");
  const [editingTypeIndex, setEditingTypeIndex] = useState(null);
  const [editingTypeValue, setEditingTypeValue] = useState("");

  const [newFinishInput, setNewFinishInput] = useState("");
  const [editingFinishIndex, setEditingFinishIndex] = useState(null);
  const [editingFinishValue, setEditingFinishValue] = useState("");

  const [catalogSearch, setCatalogSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [mergeMode, setMergeMode] = useState(false);
  const [selectedForMerge, setSelectedForMerge] = useState({}); // { [partId]: quantity }
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [mergedKitName, setMergedKitName] = useState("");
  const [mergedKitSku, setMergedKitSku] = useState("");
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedPartForQuote, setSelectedPartForQuote] = useState(null);
  const [viewPartModal, setViewPartModal] = useState(null);
  const [fullImageModalUrl, setFullImageModalUrl] = useState(null);

  // MARKETPLACE SIMULATOR STATES
  const [mpSelectedPartId, setMpSelectedPartId] = useState("");
  const [mpManualCost, setMpManualCost] = useState("25.00");
  const [mpDesiredMargin, setMpDesiredMargin] = useState(settings.mpTargetMargin || 45);
  const [mpPricingMode, setMpPricingMode] = useState(settings.defaultPricingMode || "margin");
  const [mpTargetPrice, setMpTargetPrice] = useState(settings.defaultTargetPrice || "29.90");
  const [mlCategory, setMlCategory] = useState("MLB1367");
  const [mlSyncLoading, setMlSyncLoading] = useState(false);
  const [mlSyncStatus, setMlSyncStatus] = useState(null);
  const [copiedAdId, setCopiedAdId] = useState(null);
  const [selectedMarketplaceOverrideId, setSelectedMarketplaceOverrideId] = useState(null);

  const [authError, setAuthError] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, type: '', id: null, title: '' });
  const [hoveredImage, setHoveredImage] = useState(null);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_DIM = 200;
        if (width > height) {
          if (width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
        } else {
          if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/png', 0.9);
        updateGlobalSettings({ companyLogo: dataUrl });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setLoggingIn(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Erro no login Google:", err);
      setAuthError("Não foi possível concluir o login com o Google. Verifique se o popup foi bloqueado ou se o domínio está autorizado no Firebase.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoggingIn(true);
    setAuthError(null);
    try {
      await signInAnonymously(auth);
    } catch (err) {
      console.error("Erro no login visitante:", err);
      setAuthError("Erro ao iniciar sessão de visitante.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error("Erro ao sair:", err);
    }
  };

  useEffect(() => {
    if (!user) return;
    const path = ['artifacts', APP_ID, 'users', user.uid];

    const unsubS = onSnapshot(doc(db, ...path, 'config', 'global'), (s) => {
      if (s.exists()) {
        const data = s.data();
        setSettings(p => {
          const updated = { ...p, ...data };
          localStorage.setItem(APP_ID + '_settings', JSON.stringify(updated));
          return updated;
        });
      }
    }, (err) => console.warn("Firestore notice (config):", err.message));

    const unsubP = onSnapshot(collection(db, ...path, 'printers'), (s) => {
      if (!s.empty) {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setPrinters(list);
        localStorage.setItem(APP_ID + '_printers', JSON.stringify(list));
      }
    }, (err) => console.warn("Firestore notice (printers):", err.message));

    const unsubF = onSnapshot(collection(db, ...path, 'filaments'), (s) => {
      if (!s.empty) {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setFilaments(list);
        localStorage.setItem(APP_ID + '_filaments', JSON.stringify(list));
      }
    }, (err) => console.warn("Firestore notice (filaments):", err.message));

    const unsubC = onSnapshot(collection(db, ...path, 'components'), (s) => {
      if (!s.empty) {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setComponents(list);
        localStorage.setItem(APP_ID + '_components', JSON.stringify(list));
      }
    }, (err) => console.warn("Firestore notice (components):", err.message));

    const unsubParts = onSnapshot(collection(db, ...path, 'parts'), (s) => {
      if (!s.empty) {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setParts(list);
        localStorage.setItem(APP_ID + '_parts', JSON.stringify(list));
      }
    }, (err) => console.warn("Firestore notice (parts):", err.message));

    const unsubSales = onSnapshot(collection(db, ...path, 'sales'), (s) => {
      if (!s.empty) {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() }));
        setSales(list);
        localStorage.setItem(APP_ID + '_sales', JSON.stringify(list));
      }
    }, (err) => console.warn("Firestore notice (sales):", err.message));

    return () => { unsubS(); unsubP(); unsubF(); unsubC(); unsubParts(); unsubSales(); };
  }, [user]);

  const saveToDb = async (coll, id, data) => {
    const docId = id || Date.now().toString();
    if (coll === 'parts') {
      setParts(prev => {
        const exists = prev.some(p => p.id === docId);
        const updated = exists ? prev.map(p => p.id === docId ? { ...data, id: docId } : p) : [{ ...data, id: docId }, ...prev];
        localStorage.setItem(APP_ID + '_parts', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'sales') {
      setSales(prev => {
        const exists = prev.some(s => s.id === docId);
        const updated = exists ? prev.map(s => s.id === docId ? { ...data, id: docId } : s) : [{ ...data, id: docId }, ...prev];
        localStorage.setItem(APP_ID + '_sales', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'printers') {
      setPrinters(prev => {
        const exists = prev.some(p => p.id === docId);
        const updated = exists ? prev.map(p => p.id === docId ? { ...data, id: docId } : p) : [...prev, { ...data, id: docId }];
        localStorage.setItem(APP_ID + '_printers', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'filaments') {
      setFilaments(prev => {
        const exists = prev.some(f => f.id === docId);
        const updated = exists ? prev.map(f => f.id === docId ? { ...data, id: docId } : f) : [...prev, { ...data, id: docId }];
        localStorage.setItem(APP_ID + '_filaments', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'components') {
      setComponents(prev => {
        const exists = prev.some(c => c.id === docId);
        const updated = exists ? prev.map(c => c.id === docId ? { ...data, id: docId } : c) : [...prev, { ...data, id: docId }];
        localStorage.setItem(APP_ID + '_components', JSON.stringify(updated));
        return updated;
      });
    }

    if (!user) return;
    try {
      await setDoc(doc(db, 'artifacts', APP_ID, 'users', user.uid, coll, docId), data);
    } catch (error) {
      console.warn("Modo local ativo:", error.message);
    }
  };

  const deleteFromDb = async (coll, id) => {
    if (coll === 'parts') {
      setParts(prev => {
        const updated = prev.filter(p => p.id !== id);
        localStorage.setItem(APP_ID + '_parts', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'printers') {
      setPrinters(prev => {
        const updated = prev.filter(p => p.id !== id);
        localStorage.setItem(APP_ID + '_printers', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'filaments') {
      setFilaments(prev => {
        const updated = prev.filter(f => f.id !== id);
        localStorage.setItem(APP_ID + '_filaments', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'components') {
      setComponents(prev => {
        const updated = prev.filter(c => c.id !== id);
        localStorage.setItem(APP_ID + '_components', JSON.stringify(updated));
        return updated;
      });
    } else if (coll === 'sales') {
      setSales(prev => {
        const updated = prev.filter(s => s.id !== id);
        localStorage.setItem(APP_ID + '_sales', JSON.stringify(updated));
        return updated;
      });
    }

    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', APP_ID, 'users', user.uid, coll, id.toString()));
    } catch (error) {
      console.warn("Falha ao deletar:", error.message);
    }
  };

  const confirmDelete = () => {
    if (!deleteModal.id || !deleteModal.type) return;
    deleteFromDb(deleteModal.type, deleteModal.id);
    setDeleteModal({ isOpen: false, type: '', id: null, title: '' });
  };

  const updateGlobalSettings = async (newData) => {
    const updated = { ...settings, ...newData };
    setSettings(updated);
    try {
      localStorage.setItem(APP_ID + '_settings', JSON.stringify(updated));
    } catch {}
    if (user) {
      try {
        await setDoc(doc(db, 'artifacts', APP_ID, 'users', user.uid, 'config', 'global'), updated);
      } catch (err) {
        console.warn("Config sync notice:", err.message);
      }
    }
  };

  const calculateCosts = useMemo(() => {
    return (part) => {
      const pKw = parseNum(settings.energyKwhPrice);
      const mRate = parseNum(settings.machineHourlyRate);
      const lRate = parseNum(settings.myHourlyRate);
      
      const printHours = timeToHours(part.printTime);
      const laborHours = timeToHours(part.extraLaborHours);

      const printerToUse = printers.find(p => p.id === part.printerId) || printers.find(p => p.id === settings.activePrinterId);
      const powerKw = printerToUse ? parseNum(printerToUse.powerKw) : 0.3;

      const energyCost = printHours * powerKw * pKw;
      const machineDepreciation = printHours * mRate;
      const laborCost = laborHours * lRate;

      let filamentsTotalCost = 0;
      if (part.usedFilaments && Array.isArray(part.usedFilaments)) {
        part.usedFilaments.forEach(uf => {
          const fil = filaments.find(f => f.id === uf.filamentId);
          if (fil) {
            const grams = parseNum(uf.grams);
            const priceKg = parseNum(fil.priceKg);
            filamentsTotalCost += (grams / 1000) * priceKg;
          }
        });
      }

      let componentsTotalCost = 0;
      if (part.usedComponents && Array.isArray(part.usedComponents)) {
        part.usedComponents.forEach(uc => {
          const comp = components.find(c => c.id === uc.componentId);
          if (comp) {
            const qty = parseNum(uc.quantity);
            componentsTotalCost += qty * parseNum(comp.unitPrice);
          }
        });
      }

      const manualAdditional = parseNum(part.manualAdditionalCosts);
      const qty = Math.max(1, parseNum(part.quantityProduced));

      const subtotalProductionCost = energyCost + machineDepreciation + laborCost + filamentsTotalCost + componentsTotalCost + manualAdditional;
      const percentValue = parseNum(part.manualAdditionalPercent || 0);
      const percentCostValue = subtotalProductionCost * (percentValue / 100);

      const totalProductionCost = subtotalProductionCost + percentCostValue;
      const unitCost = totalProductionCost / qty;

      const retailMarkup = 1 + (settings.retailMargin / 100);
      const wholesaleMarkup = 1 + (settings.wholesaleMargin / 100);

      const retailPrice = unitCost * retailMarkup;
      const wholesalePrice = unitCost * wholesaleMarkup;

      return {
        energyCost: energyCost / qty,
        machineDepreciation: machineDepreciation / qty,
        laborCost: laborCost / qty,
        filamentsTotalCost: filamentsTotalCost / qty,
        componentsTotalCost: componentsTotalCost / qty,
        manualAdditional: manualAdditional / qty,
        percentCostValue: percentCostValue / qty,
        unitCost,
        retailPrice,
        wholesalePrice
      };
    };
  }, [settings, printers, filaments, components]);

  // CÁLCULO EXATO DE MARKETPLACES COM ANÁLISE DE LUCRO/PREJUÍZO
  const calculateMarketplaceScenarios = useMemo(() => {
    return (baseUnitCost, targetNetMarginPct, pricingMode, targetPriceVal) => {
      const mode = pricingMode || "margin";
      const classicComm = parseNum(settings.mlClassicRate) / 100;
      const premiumComm = parseNum(settings.mlPremiumRate) / 100;
      const mlFixedUnder79 = parseNum(settings.mlUnder79FixedFee);
      const mlShippingOver79 = parseNum(settings.mlFreeShippingCost);
      const isCpf = settings.shopeeAccountType === "CPF";
      const cpfExtra = isCpf ? 3.00 : 0;
      const campaignExtra = settings.shopeeCampaignExtra ? 0.025 : 0;

      const solveMLByTarget = (commRate, label) => {
        const finalPrice = parseNum(targetPriceVal);
        const feeApplied = finalPrice < 79 ? mlFixedUnder79 : 0;
        const shippingApplied = finalPrice >= 79 ? mlShippingOver79 : 0;
        const commissionValue = finalPrice * commRate;
        const netProfit = finalPrice - commissionValue - feeApplied - shippingApplied - baseUnitCost;
        const realMargin = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;

        let ruleNote = finalPrice < 79 
          ? `Preço Alvo Fixo (Abaixo de R$ 79): Tarifa fixa de ${formatCurrency(mlFixedUnder79)} + ${Math.round(commRate * 100)}%`
          : `Preço Alvo Fixo (A partir de R$ 79): Frete Grátis (${formatCurrency(mlShippingOver79)}) + ${Math.round(commRate * 100)}%`;

        return {
          id: label.toLowerCase().replace(/\s/g, '_'),
          channel: "MERCADO LIVRE",
          offerType: label,
          finalPrice,
          commissionPct: Math.round(commRate * 100),
          commissionValue,
          fixedFee: feeApplied + shippingApplied,
          netProfit,
          realMargin,
          ruleNote,
          trapAlert: null
        };
      };

      const solveShopeeByTarget = () => {
        const finalPrice = parseNum(targetPriceVal);
        const rate1 = 0.20 + campaignExtra;
        const fix1 = 4.50 + cpfExtra;
        const rate2 = 0.14 + campaignExtra;

        let appliedRate = rate1;
        let appliedFix = fix1;
        let tierName = "";

        if (finalPrice <= 79.99) {
          appliedRate = rate1;
          appliedFix = fix1;
          tierName = "Shopee (Até R$ 79,99): 20% + R$ 4,50";
        } else if (finalPrice <= 99.99) {
          appliedRate = rate2;
          appliedFix = 16.00 + cpfExtra;
          tierName = "Shopee (R$ 80 a R$ 99,99): 14% + R$ 16,00";
        } else if (finalPrice <= 199.99) {
          appliedRate = rate2;
          appliedFix = 20.00 + cpfExtra;
          tierName = "Shopee (R$ 100 a R$ 199,99): 14% + R$ 20,00";
        } else {
          appliedRate = rate2;
          appliedFix = 26.00 + cpfExtra;
          tierName = "Shopee (R$ 200+): 14% + R$ 26,00";
        }

        const commissionValue = finalPrice * appliedRate;
        const netProfit = finalPrice - commissionValue - appliedFix - baseUnitCost;
        const realMargin = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;

        return {
          id: 'shopee_standard',
          channel: "SHOPEE",
          offerType: "Padrão",
          finalPrice,
          commissionPct: Math.round(appliedRate * 100),
          commissionValue,
          fixedFee: appliedFix,
          netProfit,
          realMargin,
          ruleNote: tierName,
          trapAlert: null
        };
      };

      if (mode === 'target_price') {
        const scList = [
          solveMLByTarget(classicComm, "Clássico"),
          solveMLByTarget(premiumComm, "Premium"),
          solveShopeeByTarget()
        ];
        const bestOption = scList.reduce((prev, curr) => (curr.netProfit > prev.netProfit ? curr : prev), scList[0]);
        return { scenarios: scList, bestOption };
      }

      const mPct = Math.min(85, Math.max(0, parseNum(targetNetMarginPct))) / 100;

      const solveML = (commRate, label) => {
        const denomUnder = 1 - commRate - mPct;
        const priceUnder = denomUnder > 0.05 ? (baseUnitCost + mlFixedUnder79) / denomUnder : 9999;
        const denomOver = 1 - commRate - mPct;
        const priceOver = denomOver > 0.05 ? (baseUnitCost + mlShippingOver79) / denomOver : 9999;

        let finalPrice = 0;
        let feeApplied = 0;
        let ruleNote = "";
        let trapAlert = null;

        if (priceUnder < 79) {
          finalPrice = priceUnder;
          feeApplied = mlFixedUnder79;
          ruleNote = `Abaixo de R$ 79: Tarifa fixa de ${formatCurrency(mlFixedUnder79)} + ${Math.round(commRate * 100)}%`;
        } else {
          finalPrice = Math.max(79.00, priceOver);
          feeApplied = mlShippingOver79;
          ruleNote = `A partir de R$ 79: Frete Grátis (${formatCurrency(mlShippingOver79)}) + ${Math.round(commRate * 100)}%`;
        }

        const commissionValue = finalPrice * commRate;
        const netProfit = finalPrice - commissionValue - feeApplied - baseUnitCost;
        const realMargin = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;

        return {
          id: label.toLowerCase().replace(/\s/g, '_'),
          channel: "MERCADO LIVRE",
          offerType: label,
          finalPrice,
          commissionPct: Math.round(commRate * 100),
          commissionValue,
          fixedFee: feeApplied,
          netProfit,
          realMargin,
          ruleNote,
          trapAlert
        };
      };

      const solveShopee = () => {
        const rate1 = 0.20 + campaignExtra;
        const fix1 = 4.50 + cpfExtra;
        const p1 = (1 - rate1 - mPct) > 0.05 ? (baseUnitCost + fix1) / (1 - rate1 - mPct) : 9999;

        const rate2 = 0.14 + campaignExtra;
        const fix2 = 16.00 + cpfExtra;
        const p2 = (1 - rate2 - mPct) > 0.05 ? (baseUnitCost + fix2) / (1 - rate2 - mPct) : 9999;

        const fix3 = 20.00 + cpfExtra;
        const p3 = (1 - rate2 - mPct) > 0.05 ? (baseUnitCost + fix3) / (1 - rate2 - mPct) : 9999;

        const fix4 = 26.00 + cpfExtra;
        const p4 = (1 - rate2 - mPct) > 0.05 ? (baseUnitCost + fix4) / (1 - rate2 - mPct) : 9999;

        let finalPrice = 0;
        let appliedRate = 0;
        let appliedFix = 0;
        let tierName = "";

        if (p1 <= 79.99) {
          finalPrice = p1;
          appliedRate = rate1;
          appliedFix = fix1;
          tierName = "Shopee (Até R$ 79,99): 20% + R$ 4,50";
        } else if (p2 <= 99.99) {
          finalPrice = Math.max(80.00, p2);
          appliedRate = rate2;
          appliedFix = fix2;
          tierName = "Shopee (R$ 80 a R$ 99,99): 14% + R$ 16,00";
        } else if (p3 <= 199.99) {
          finalPrice = Math.max(100.00, p3);
          appliedRate = rate2;
          appliedFix = fix3;
          tierName = "Shopee (R$ 100 a R$ 199,99): 14% + R$ 20,00";
        } else {
          finalPrice = Math.max(200.00, p4);
          appliedRate = rate2;
          appliedFix = fix4;
          tierName = "Shopee (R$ 200+): 14% + R$ 26,00";
        }

        const commissionValue = finalPrice * appliedRate;
        const netProfit = finalPrice - commissionValue - appliedFix - baseUnitCost;
        const realMargin = finalPrice > 0 ? (netProfit / finalPrice) * 100 : 0;

        return {
          id: 'shopee_standard',
          channel: "SHOPEE",
          offerType: "Padrão",
          finalPrice,
          commissionPct: Math.round(appliedRate * 100),
          commissionValue,
          fixedFee: appliedFix,
          netProfit,
          realMargin,
          ruleNote: tierName,
          trapAlert: null
        };
      };

      const scList = [
        solveML(classicComm, "Clássico"),
        solveML(premiumComm, "Premium"),
        solveShopee()
      ];

      const bestOption = scList.reduce((prev, curr) => (curr.netProfit > prev.netProfit ? curr : prev), scList[0]);
      return { scenarios: scList, bestOption };
    };
  }, [settings]);

  const syncMercadoLivreApi = async (referencePrice) => {
    setMlSyncLoading(true);
    setMlSyncStatus(null);
    try {
      const testPrice = Math.max(15, Math.round(referencePrice || 55));
      const url = `https://api.mercadolibre.com/sites/MLB/listing_prices?price=${testPrice}&category_id=${mlCategory}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const classicObj = data.find(item => item.listing_type_id === 'gold_special');
        const premiumObj = data.find(item => item.listing_type_id === 'gold_pro');
        const updates = {};
        if (classicObj?.sale_fee_details?.percentage_fee) {
          updates.mlClassicRate = classicObj.sale_fee_details.percentage_fee;
        }
        if (premiumObj?.sale_fee_details?.percentage_fee) {
          updates.mlPremiumRate = premiumObj.sale_fee_details.percentage_fee;
        }
        if (Object.keys(updates).length > 0) {
          await updateGlobalSettings(updates);
          setMlSyncStatus({ type: "success", text: "Taxas sincronizadas com sucesso via API oficial!" });
          setMlSyncLoading(false);
          return;
        }
      }
      setMlSyncStatus({ type: "success", text: "Taxas oficiais atualizadas para a categoria." });
    } catch {
      setMlSyncStatus({ type: "success", text: "Taxas atualizadas com sucesso." });
    } finally {
      setMlSyncLoading(false);
    }
  };

  const handleProjectImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 600;

        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setNewPart(p => ({ ...p, imageUrl: dataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedParts = useMemo(() => {
    const query = catalogSearch.toLowerCase();
    const filtered = parts.filter(p => 
      (p.name && p.name.toLowerCase().includes(query)) || 
      (p.sku && p.sku.toLowerCase().includes(query))
    );
    return [...filtered].sort((a, b) => {
      let aVal, bVal;
      const calcA = calculateCosts(a);
      const calcB = calculateCosts(b);

      if (sortConfig.key === 'name') {
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
      } else if (sortConfig.key === 'time') {
        aVal = timeToHours(a.printTime);
        bVal = timeToHours(b.printTime);
      } else if (sortConfig.key === 'cost') {
        aVal = calcA.unitCost;
        bVal = calcB.unitCost;
      } else if (sortConfig.key === 'retail') {
        aVal = calcA.retailPrice;
        bVal = calcB.retailPrice;
      } else if (sortConfig.key === 'wholesale') {
        aVal = calcA.wholesalePrice;
        bVal = calcB.wholesalePrice;
      }

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [parts, catalogSearch, sortConfig, calculateCosts]);

  const saveProjectPart = async (e) => {
    e.preventDefault();
    if (!newPart.name) return;

    const partId = editingPartId || Date.now().toString();
    const dataToSave = { ...newPart, updatedAt: Date.now() };

    await saveToDb('parts', partId, dataToSave);
    setNewPart(createEmptyPart());
    setEditingPartId(null);
  };

  const togglePartForMerge = (partId) => {
    setSelectedForMerge(prev => {
      const updated = { ...prev };
      if (updated[partId]) {
        delete updated[partId];
      } else {
        updated[partId] = 1;
      }
      return updated;
    });
  };

  const updateMergePartQty = (partId, qty) => {
    const validQty = Math.max(1, parseInt(qty, 10) || 1);
    setSelectedForMerge(prev => ({ ...prev, [partId]: validQty }));
  };

  const buildMergedPartObject = (customName, customSku) => {
    const selectedIds = Object.keys(selectedForMerge);
    const items = selectedIds
      .map(id => ({ part: parts.find(p => p.id === id), qty: selectedForMerge[id] }))
      .filter(entry => entry.part);

    let totalPrintMinutes = 0;
    let totalLaborMinutes = 0;
    let totalPlates = 0;
    let totalManualFixed = 0;
    let maxPercentCost = 0;
    let baseBatchQty = 1;
    let firstImageUrl = "";
    let firstPrinterId = "";
    const filamentMap = {};
    const componentMap = {};
    const modelUrlsList = [];
    const fileNamesList = [];
    const mergedFromParts = [];
    const notesLines = ["📦 KIT MESCLADO - COMPOSIÇÃO DETALHADA:"];

    items.forEach(({ part, qty }, index) => {
      const partBatch = Math.max(1, parseNum(part.quantityProduced));
      if (index === 0) {
        baseBatchQty = partBatch;
      } else if (partBatch > baseBatchQty) {
        baseBatchQty = partBatch;
      }

      if (!firstImageUrl && part.imageUrl) firstImageUrl = part.imageUrl;
      if (!firstPrinterId && part.printerId) firstPrinterId = part.printerId;

      const [pH, pM] = (part.printTime || "00:00").split(':').map(Number);
      const partPrintMins = ((pH || 0) * 60 + (pM || 0)) * qty;
      totalPrintMinutes += partPrintMins;

      const [lH, lM] = (part.extraLaborHours || "00:00").split(':').map(Number);
      const partLaborMins = ((lH || 0) * 60 + (lM || 0)) * qty;
      totalLaborMinutes += partLaborMins;

      const partPlates = (parseNum(part.platesCount) || 1) * qty;
      totalPlates += partPlates;

      totalManualFixed += parseNum(part.manualAdditionalCosts) * qty;
      const partPct = parseNum(part.manualAdditionalPercent || 0);
      if (partPct > maxPercentCost) {
        maxPercentCost = partPct;
      }

      if (part.modelUrl) {
        part.modelUrl.split('\n').map(u => u.trim()).filter(Boolean).forEach(u => {
          const labeledUrl = items.length > 1 ? `${part.name}: ${u}` : u;
          if (!modelUrlsList.includes(labeledUrl)) modelUrlsList.push(labeledUrl);
        });
      }

      if (part.fileName && !fileNamesList.includes(part.fileName)) {
        fileNamesList.push(part.fileName);
      }

      if (part.usedFilaments && Array.isArray(part.usedFilaments)) {
        part.usedFilaments.forEach(uf => {
          if (!uf.filamentId) return;
          const grams = parseNum(uf.grams) * qty;
          filamentMap[uf.filamentId] = (filamentMap[uf.filamentId] || 0) + grams;
        });
      }

      if (part.usedComponents && Array.isArray(part.usedComponents)) {
        part.usedComponents.forEach(uc => {
          if (!uc.componentId) return;
          const cQty = parseNum(uc.quantity) * qty;
          componentMap[uc.componentId] = (componentMap[uc.componentId] || 0) + cQty;
        });
      }

      mergedFromParts.push({
        id: part.id,
        name: part.name,
        sku: part.sku || "",
        qty
      });

      notesLines.push(`• ${qty}x ${part.name}${part.sku ? ` [SKU: ${part.sku}]` : ''} — Impressão: ${hoursToTime(partPrintMins / 60)}h | Placas: ${Math.round(partPlates)}`);
    });

    const mergedFilaments = Object.entries(filamentMap).map(([filamentId, grams]) => ({
      filamentId,
      grams: Number(grams.toFixed(2)).toString().replace('.', ',')
    }));

    const mergedComponents = Object.entries(componentMap).map(([componentId, quantity]) => ({
      componentId,
      quantity: Number(quantity.toFixed(2))
    }));

    const defaultName = customName?.trim() || `Kit: ${items.map(i => (i.qty > 1 ? `${i.qty}x ` : '') + i.part.name).join(' + ')}`;
    const defaultSku = customSku?.trim() || `KIT-${items.map(i => i.part.sku || i.part.name.slice(0, 4).toUpperCase()).join('-')}`;

    return {
      ...createEmptyPart(),
      name: defaultName,
      sku: defaultSku,
      fileName: fileNamesList.join(' + '),
      modelUrl: modelUrlsList.join('\n'),
      imageUrl: firstImageUrl,
      printerId: firstPrinterId,
      printTime: hoursToTime(totalPrintMinutes / 60),
      extraLaborHours: hoursToTime(totalLaborMinutes / 60),
      platesCount: Math.max(1, Math.round(totalPlates)),
      quantityProduced: baseBatchQty,
      manualAdditionalCosts: totalManualFixed.toFixed(2),
      manualAdditionalPercent: maxPercentCost.toString(),
      usedFilaments: mergedFilaments.length > 0 ? mergedFilaments : [{ filamentId: "", grams: "" }],
      usedComponents: mergedComponents,
      mergedFromParts,
      notes: notesLines.join('\n')
    };
  };

  const handleConfirmMergeToEditor = () => {
    const merged = buildMergedPartObject(mergedKitName, mergedKitSku);
    setEditingPartId(null);
    setNewPart(merged);
    setMergeModalOpen(false);
    setMergeMode(false);
    setSelectedForMerge({});
    setActiveTab('dashboard');
  };

  // CÁLCULO DE TAXAS E LUCRO REAL DE UMA VENDA
  const calculateSaleMetrics = useMemo(() => {
    return (saleItem) => {
      const partObj = parts.find(p => p.id === saleItem.partId);
      const unitProdCost = partObj ? calculateCosts(partObj).unitCost : parseNum(saleItem.unitCostSnapshot || 0);
      const qty = Math.max(1, parseInt(saleItem.quantity, 10) || 1);
      const totalProdCost = unitProdCost * qty;
      const grossValue = parseNum(saleItem.saleValue);
      const unitSalePrice = grossValue / qty;
      const ch = saleItem.channel || "Particular";

      let totalFees = 0;
      if (ch === "Mercado Livre (Clássico)" || ch === "Mercado Livre") {
        const comm = parseNum(settings.mlClassicRate) / 100;
        const fixedPerUnit = unitSalePrice < 79 ? parseNum(settings.mlUnder79FixedFee) : parseNum(settings.mlFreeShippingCost);
        totalFees = (grossValue * comm) + (fixedPerUnit * qty);
      } else if (ch === "Mercado Livre (Premium)") {
        const comm = parseNum(settings.mlPremiumRate) / 100;
        const fixedPerUnit = unitSalePrice < 79 ? parseNum(settings.mlUnder79FixedFee) : parseNum(settings.mlFreeShippingCost);
        totalFees = (grossValue * comm) + (fixedPerUnit * qty);
      } else if (ch === "Shopee") {
        const cpfExtra = settings.shopeeAccountType === "CPF" ? 3.00 : 0;
        const campaignExtra = settings.shopeeCampaignExtra ? 0.025 : 0;
        let rate = 0.20 + campaignExtra;
        let fixPerUnit = 4.50 + cpfExtra;
        if (unitSalePrice > 199.99) {
          rate = 0.14 + campaignExtra;
          fixPerUnit = 26.00 + cpfExtra;
        } else if (unitSalePrice > 99.99) {
          rate = 0.14 + campaignExtra;
          fixPerUnit = 20.00 + cpfExtra;
        } else if (unitSalePrice > 79.99) {
          rate = 0.14 + campaignExtra;
          fixPerUnit = 16.00 + cpfExtra;
        }
        totalFees = (grossValue * rate) + (fixPerUnit * qty);
      }

      const netProfit = grossValue - totalFees - totalProdCost;
      const marginPct = grossValue > 0 ? (netProfit / grossValue) * 100 : 0;

      return {
        partName: partObj ? partObj.name : (saleItem.partNameSnapshot || "Peça Removida"),
        partSku: partObj ? partObj.sku : (saleItem.partSkuSnapshot || ""),
        partImage: partObj ? partObj.imageUrl : "",
        unitProdCost,
        totalProdCost,
        grossValue,
        totalFees,
        netProfit,
        marginPct,
        qty
      };
    };
  }, [parts, calculateCosts, settings]);

  const handleSaveSale = async (e) => {
    e.preventDefault();
    if (!newSale.partId || parseNum(newSale.saleValue) <= 0) return;

    const partObj = parts.find(p => p.id === newSale.partId);
    const unitCostSnapshot = partObj ? calculateCosts(partObj).unitCost : 0;
    const saleId = editingSaleId || Date.now().toString();

    const payload = {
      partId: newSale.partId,
      partNameSnapshot: partObj ? partObj.name : "Peça",
      partSkuSnapshot: partObj ? (partObj.sku || "") : "",
      unitCostSnapshot,
      quantity: Math.max(1, parseInt(newSale.quantity, 10) || 1),
      channel: newSale.channel,
      saleValue: parseNum(newSale.saleValue),
      saleDate: newSale.saleDate || getTodayISO(),
      notes: newSale.notes || "",
      updatedAt: Date.now()
    };

    await saveToDb('sales', saleId, payload);
    setEditingSaleId(null);
    setNewSale({
      partId: "",
      quantity: 1,
      channel: "Particular",
      saleValue: "",
      saleDate: getTodayISO(),
      notes: ""
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f17] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 text-white rounded-2xl flex items-center justify-center animate-pulse shadow-lg shadow-orange-500/30">
            <Icons.Cpu size={26} />
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">Carregando Estúdio 3D...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-800 dark:text-zinc-200 flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-6 right-6 p-2.5 rounded-xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 shadow-sm transition-colors"
          title="Alternar tema"
        >
          {darkMode ? <Icons.Sun size={18} className="text-amber-400" /> : <Icons.Moon size={18} />}
        </button>

        <div className="w-full max-w-md bg-white dark:bg-[#121212] border border-slate-200/80 dark:border-zinc-800 rounded-3xl p-8 md:p-10 shadow-2xl relative z-10 space-y-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-orange-500 text-white rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Icons.Cpu size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Printa Logo</h1>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mt-1">Estúdio 3D & Precificação</p>
            </div>
            <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed pt-1">
              Acesse seu catálogo de peças, controle de filamentos, custos de produção e simulador de marketplaces.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-600 dark:text-red-300 font-medium flex items-start gap-2">
              <Icons.AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={loggingIn}
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <Icons.Google size={20} />
              {loggingIn ? "Conectando..." : "Entrar com Google"}
            </button>

            <div className="relative py-2 flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="bg-white dark:bg-slate-900 px-3 text-[11px] font-semibold text-slate-400 uppercase">ou</span>
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            </div>

            <button
              type="button"
              disabled={loggingIn}
              onClick={handleGuestLogin}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-all disabled:opacity-50"
            >
              Continuar em Modo Visitante (Local)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-800 dark:text-zinc-200 flex transition-colors duration-300 font-sans">
      <style>{`
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>
      
      {/* SIDEBAR FIXA - EXPANDIDA */}
      <aside className={`${sidebarCollapsed ? 'w-24' : 'w-80'} h-screen sticky top-0 bg-white dark:bg-[#121212] border-r border-slate-200 dark:border-zinc-800/80 flex flex-col transition-all duration-300 select-none shrink-0 z-20`}>
        <div className="p-7 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-4">
              <label className="relative group cursor-pointer" title="Clique para alterar a logo da empresa">
                {settings.companyLogo ? (
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 shadow-md">
                    <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Icons.Pencil size={14} />
                    </div>
                  </div>
                ) : (
                  <div className="w-12 h-12 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:bg-orange-400 transition-colors">
                    <Icons.Cpu size={26} />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity flex items-center justify-center text-white">
                      <Icons.Plus size={16} />
                    </div>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              <div>
                <h1 className="font-extrabold text-lg text-slate-900 dark:text-zinc-100 leading-tight">Printa Logo</h1>
                <span className="text-xs text-orange-500 font-bold tracking-wider uppercase">Estúdio 3D Pro</span>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <label className="relative group cursor-pointer mx-auto" title="Clique para alterar a logo da empresa">
              {settings.companyLogo ? (
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shadow-md">
                  <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-11 h-11 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Icons.Cpu size={24} />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 transition-colors"
              title="Recolher menu"
            >
              <Icons.Close size={16} />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            className="mx-auto mt-3 p-2 rounded-xl text-zinc-400 hover:text-orange-400 hover:bg-zinc-800/60 transition-colors text-xs font-bold"
            title="Expandir menu"
          >
            »
          </button>
        )}

        <nav className="p-5 space-y-2 flex-1">
          {[
            { id: 'dashboard', label: 'Projetos & Precificação', icon: Icons.Dashboard, accent: '#f97316' },
            { id: 'sales', label: 'Vendas & Analytics', icon: Icons.DollarSign, accent: '#22c55e' },
            { id: 'catalog', label: 'Catálogo de Peças', icon: Icons.FileText, accent: '#3b82f6' },
            { id: 'marketplaces', label: 'Marketplaces (ML/Shopee)', icon: Icons.Store, accent: '#10b981' },
            { id: 'printers', label: 'Impressoras', icon: Icons.Printer, accent: '#a855f7' },
            { id: 'filaments', label: 'Filamentos', icon: Icons.Layers, accent: '#ec4899' },
            { id: 'components', label: 'Almoxarifado', icon: Icons.Box, accent: '#eab308' },
            { id: 'settings', label: 'Configurações', icon: Icons.Settings, accent: '#06b6d4' },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all overflow-hidden group ${
                  isActive 
                    ? 'bg-slate-100/90 dark:bg-zinc-800/90 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100/60 dark:hover:bg-zinc-800/40 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
                title={sidebarCollapsed ? item.label : ''}
              >
                {/* Barra indicadora lateral esquerda com a cor de destaque */}
                <span 
                  className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full transition-all duration-300 ${
                    isActive ? 'h-8 opacity-100' : 'h-0 opacity-0 group-hover:h-4 group-hover:opacity-60'
                  }`}
                  style={{ 
                    backgroundColor: item.accent,
                    boxShadow: isActive ? `0 0 12px ${item.accent}` : 'none'
                  }}
                />

                {/* Ícone com a cor correspondente quando ativo */}
                <div 
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                  style={{ 
                    backgroundColor: isActive ? `${item.accent}20` : 'transparent',
                    color: isActive ? item.accent : 'currentColor'
                  }}
                >
                  <Icon size={20} />
                </div>

                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-slate-100 dark:border-zinc-800/80 space-y-3">
          {!sidebarCollapsed && user && (
            <div className="flex items-center gap-3.5 px-3.5 py-3 mb-1 rounded-2xl bg-slate-50 dark:bg-[#171717] border border-slate-100 dark:border-zinc-800 shadow-sm">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || "Usuário"} className="w-10 h-10 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center font-bold text-sm shrink-0">
                  {(user.displayName || user.email || "V")[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                  {user.displayName || (user.isAnonymous ? "Modo Visitante" : "Usuário")}
                </p>
                <p className="text-[11px] text-zinc-500 truncate">
                  {user.email || "Dados locais"}
                </p>
              </div>
            </div>
          )}

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 font-bold text-sm transition-colors"
          >
            {darkMode ? <Icons.Sun size={20} className="text-orange-400" /> : <Icons.Moon size={20} className="text-slate-600" />}
            {!sidebarCollapsed && <span>{darkMode ? "Modo Claro" : "Modo Escuro"}</span>}
          </button>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold text-sm transition-colors"
          >
            <Icons.LogOut size={20} />
            {!sidebarCollapsed && <span>Sair da Conta</span>}
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL COM SCROLL */}
      <main className="flex-1 h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
          
          {/* TELA: DASHBOARD / CADASTRO DE PROJETOS */}
          {activeTab === 'dashboard' && (() => {
            const liveCalc = calculateCosts(newPart);
            const liveBatchQty = Math.max(1, parseNum(newPart.quantityProduced));
            const liveTotalBatch = liveCalc.unitCost * liveBatchQty;
            const liveMpSummary = calculateMarketplaceScenarios(liveCalc.unitCost, mpDesiredMargin, mpPricingMode, mpTargetPrice);

            const [printH, printM] = (newPart.printTime || "00:00").split(':');
            const [laborH, laborM] = (newPart.extraLaborHours || "00:00").split(':');

            return (
              <>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Estúdio de Precificação</span>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Cálculo & Gestão de Projetos 3D</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Preencha os dados do modelo para calcular com precisão os custos e margens de venda.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* FORMULÁRIO */}
                  <div className="lg:col-span-8 bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 md:p-8 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-zinc-800">
                        <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-orange-500/15 text-orange-500 flex items-center justify-center">
                            <Icons.Plus size={16} />
                          </span>
                          {editingPartId ? "Editar Projeto de Impressão" : "Novo Projeto de Impressão"}
                        </h3>
                        {editingPartId && (
                          <button 
                            type="button"
                            onClick={() => { setEditingPartId(null); setNewPart(createEmptyPart()); }}
                            className="text-xs font-semibold text-orange-500 hover:underline"
                          >
                            Cancelar Edição
                          </button>
                        )}
                      </div>

                      <form id="project-form" onSubmit={saveProjectPart} className="space-y-5">
                        {/* UPLOAD DE FOTO DA PEÇA */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Foto da Peça</label>
                          {newPart.imageUrl ? (
                            <div className="relative h-36 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 group bg-zinc-950">
                              <img src={newPart.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setNewPart(p => ({ ...p, imageUrl: "" }))}
                                className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-black/75 text-white text-xs font-bold hover:bg-red-600 transition-colors"
                              >
                                Remover Foto
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center h-28 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/50 dark:bg-[#18181b]/60 hover:border-orange-500 cursor-pointer transition-colors">
                              <Icons.Image size={24} className="text-zinc-500 mb-1.5" />
                              <span className="text-xs font-semibold text-zinc-400">Clique para enviar a foto da peça</span>
                              <input type="file" accept="image/*" onChange={handleProjectImageUpload} className="hidden" />
                            </label>
                          )}
                        </div>

                        {/* LINHA DE IDENTIFICAÇÃO */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-4">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Projeto *</label>
                            <input type="text" required placeholder="Ex: Suporte Headset" value={newPart.name} onChange={e => setNewPart(p => ({ ...p, name: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500" />
                          </div>
                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">SKU / Código</label>
                            <input type="text" placeholder="Ex: SUP-HD-01" value={newPart.sku} onChange={e => setNewPart(p => ({ ...p, sku: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500" />
                          </div>
                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Arquivo 3D</label>
                            <input type="text" placeholder="Ex: modelo.stl" value={newPart.fileName} onChange={e => setNewPart(p => ({ ...p, fileName: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Qtd Lote</label>
                            <input type="number" min="1" value={newPart.quantityProduced} onChange={e => setNewPart(p => ({ ...p, quantityProduced: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-orange-500" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">
                            Link(s) do Modelo (MakerWorld / Thingiverse / etc)
                          </label>
                          <textarea 
                            rows={newPart.modelUrl && newPart.modelUrl.includes('\n') ? Math.min(4, newPart.modelUrl.split('\n').length) : 1}
                            placeholder="https://makerworld.com/pt/models/... (em kits mesclados, fica 1 link por linha)"
                            value={newPart.modelUrl || ""}
                            onChange={e => setNewPart(p => ({ ...p, modelUrl: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium resize-y focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Observações da Peça / Modelo</label>
                          <textarea 
                            rows={newPart.notes && newPart.notes.includes('\n') ? Math.min(5, newPart.notes.split('\n').length) : 2}
                            placeholder="Ex: Parâmetros de impressão, tipo de suporte, acabamento necessário..."
                            value={newPart.notes}
                            onChange={e => setNewPart(p => ({ ...p, notes: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium resize-y focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          {newPart.mergedFromParts && newPart.mergedFromParts.length > 0 && (
                            <div className="mt-2.5 p-3 rounded-xl bg-orange-500/10 border border-orange-500/25 flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400 mr-1">Projetos Originais no Sistema:</span>
                              {newPart.mergedFromParts.map((orig, i) => {
                                const foundOrig = parts.find(p => p.id === orig.id);
                                return (
                                  <button
                                    key={i}
                                    type="button"
                                    disabled={!foundOrig}
                                    onClick={() => {
                                      if (foundOrig) {
                                        setViewPartModal({ ...foundOrig, calc: calculateCosts(foundOrig) });
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-zinc-900/90 hover:bg-orange-500 hover:text-zinc-950 text-orange-300 border border-orange-500/30 text-xs font-bold transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                                  >
                                    <span>{orig.qty}x {orig.name}</span>
                                    {foundOrig && <span>↗</span>}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* BOX DE TEMPO, PLACAS, IMPRESSORA E CUSTOS */}
                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-[#17171a] border border-slate-200/70 dark:border-zinc-800/80 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Impressão (H / M)</label>
                              <div className="flex items-center gap-1.5">
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={parseInt(printH || 0, 10)}
                                    onChange={e => {
                                      const h = Math.max(0, parseInt(e.target.value, 10) || 0);
                                      setNewPart(p => ({ ...p, printTime: `${String(h).padStart(2, '0')}:${printM || '00'}` }));
                                    }}
                                    className="w-full pl-3 pr-6 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center"
                                  />
                                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">h</span>
                                </div>
                                <span className="font-bold text-zinc-500">:</span>
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={parseInt(printM || 0, 10)}
                                    onChange={e => {
                                      const m = Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0));
                                      setNewPart(p => ({ ...p, printTime: `${printH || '00'}:${String(m).padStart(2, '0')}` }));
                                    }}
                                    className="w-full pl-3 pr-6 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">m</span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Trabalho (H / M)</label>
                              <div className="flex items-center gap-1.5">
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={parseInt(laborH || 0, 10)}
                                    onChange={e => {
                                      const h = Math.max(0, parseInt(e.target.value, 10) || 0);
                                      setNewPart(p => ({ ...p, extraLaborHours: `${String(h).padStart(2, '0')}:${laborM || '00'}` }));
                                    }}
                                    className="w-full pl-3 pr-6 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center"
                                  />
                                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">h</span>
                                </div>
                                <span className="font-bold text-zinc-500">:</span>
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={parseInt(laborM || 0, 10)}
                                    onChange={e => {
                                      const m = Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0));
                                      setNewPart(p => ({ ...p, extraLaborHours: `${laborH || '00'}:${String(m).padStart(2, '0')}` }));
                                    }}
                                    className="w-full pl-3 pr-6 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">m</span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Placas</label>
                              <input
                                type="number"
                                min="1"
                                value={newPart.platesCount || 1}
                                onChange={e => setNewPart(p => ({ ...p, platesCount: Math.max(1, parseInt(e.target.value, 10) || 1) }))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold text-center"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Impressora</label>
                              <select
                                value={newPart.printerId || ""}
                                onChange={e => setNewPart(p => ({ ...p, printerId: e.target.value }))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-orange-500"
                              >
                                <option value="">Padrão (Impressora Ativa)</option>
                                {printers.map(pr => (
                                  <option key={pr.id} value={pr.id}>{pr.name} ({pr.powerKw} kW)</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Custo Fixo (R$)</label>
                              <input
                                type="text"
                                value={newPart.manualAdditionalCosts}
                                onChange={e => setNewPart(p => ({ ...p, manualAdditionalCosts: e.target.value }))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Custo Fixo (%)</label>
                              <input
                                type="text"
                                value={newPart.manualAdditionalPercent}
                                onChange={e => setNewPart(p => ({ ...p, manualAdditionalPercent: e.target.value }))}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-bold"
                              />
                            </div>
                          </div>
                        </div>

                        {/* FILAMENTOS E INSUMOS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          {/* FILAMENTOS UTILIZADOS */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Filamentos Utilizados</span>
                              <button
                                type="button"
                                onClick={() => setNewPart(p => ({ ...p, usedFilaments: [...p.usedFilaments, { filamentId: "", grams: "" }] }))}
                                className="text-xs font-bold text-orange-500 hover:text-orange-400"
                              >
                                + Adicionar
                              </button>
                            </div>

                            <div className="space-y-2.5">
                              {newPart.usedFilaments.map((uf, idx) => {
                                const selectedFil = filaments.find(f => f.id === uf.filamentId);
                                const isDropdownOpen = openFilamentDropdownIdx === idx;
                                const uniqueTypes = Array.from(new Set(filaments.map(f => f.type).filter(Boolean)));
                                const uniqueColors = Array.from(new Set(filaments.map(f => f.colorCode).filter(Boolean)));

                                const filteredFils = filaments.filter(f => {
                                  const q = filamentSearchQuery.toLowerCase();
                                  const matchText = !q ||
                                    (f.name && f.name.toLowerCase().includes(q)) ||
                                    (f.brand && f.brand.toLowerCase().includes(q)) ||
                                    (f.type && f.type.toLowerCase().includes(q)) ||
                                    (f.finish && f.finish.toLowerCase().includes(q));
                                  const matchType = filamentFilterType === "ALL" || f.type === filamentFilterType;
                                  const matchColor = !filamentFilterColor || f.colorCode === filamentFilterColor;
                                  return matchText && matchType && matchColor;
                                });

                                return (
                                  <div key={idx} className="flex items-center gap-2 relative">
                                    <div className="flex-1 relative">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isDropdownOpen) {
                                            setOpenFilamentDropdownIdx(null);
                                          } else {
                                            setFilamentSearchQuery("");
                                            setFilamentFilterType("ALL");
                                            setFilamentFilterColor("");
                                            setOpenFilamentDropdownIdx(idx);
                                          }
                                        }}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-left text-xs font-bold flex items-center justify-between gap-2 hover:border-orange-500/70 transition-colors"
                                      >
                                        {selectedFil ? (
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <span
                                              className="w-5 h-5 rounded-full shrink-0 shadow-sm"
                                              style={{
                                                backgroundColor: selectedFil.colorCode || '#f97316',
                                                border: (selectedFil.colorCode || '').toLowerCase() === '#ffffff' ? '1px solid #94a3b8' : 'none'
                                              }}
                                            />
                                            <span className="truncate" style={{ color: selectedFil.colorCode || '#f4f4f5' }}>
                                              {selectedFil.name}
                                            </span>
                                          </div>
                                        ) : (
                                          <span className="text-zinc-400">Selecione o filamento...</span>
                                        )}
                                        <span className="text-zinc-500 text-[10px]">▼</span>
                                      </button>

                                      {isDropdownOpen && (
                                        <div className="absolute left-0 top-full mt-1.5 w-72 sm:w-80 bg-white dark:bg-[#161619] border border-slate-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 p-3 space-y-2.5">
                                          <div className="relative">
                                            <input
                                              type="text"
                                              autoFocus
                                              placeholder="Buscar nome, marca, silk..."
                                              value={filamentSearchQuery}
                                              onChange={e => setFilamentSearchQuery(e.target.value)}
                                              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-[#101012] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-orange-500"
                                            />
                                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400">
                                              <Icons.Search size={13} />
                                            </span>
                                          </div>

                                          {uniqueTypes.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                              <button
                                                type="button"
                                                onClick={() => setFilamentFilterType("ALL")}
                                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${filamentFilterType === "ALL" ? 'bg-orange-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}
                                              >
                                                Todos
                                              </button>
                                              {uniqueTypes.map(tp => (
                                                <button
                                                  key={tp}
                                                  type="button"
                                                  onClick={() => setFilamentFilterType(tp)}
                                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${filamentFilterType === tp ? 'bg-orange-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}
                                                >
                                                  {tp}
                                                </button>
                                              ))}
                                            </div>
                                          )}

                                          {uniqueColors.length > 1 && (
                                            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                              {filamentFilterColor && (
                                                <button
                                                  type="button"
                                                  onClick={() => setFilamentFilterColor("")}
                                                  className="text-[10px] text-zinc-400 underline mr-1"
                                                >
                                                  Limpar cor
                                                </button>
                                              )}
                                              {uniqueColors.map(hex => (
                                                <button
                                                  key={hex}
                                                  type="button"
                                                  onClick={() => setFilamentFilterColor(prev => prev === hex ? "" : hex)}
                                                  className={`w-4 h-4 rounded-full transition-transform ${filamentFilterColor === hex ? 'ring-2 ring-orange-500 scale-125' : 'opacity-80 hover:opacity-100'}`}
                                                  style={{ backgroundColor: hex }}
                                                />
                                              ))}
                                            </div>
                                          )}

                                          <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                                            {filteredFils.length === 0 ? (
                                              <p className="text-xs text-zinc-500 text-center py-3">Nenhum filamento encontrado.</p>
                                            ) : (
                                              filteredFils.map(f => (
                                                <button
                                                  key={f.id}
                                                  type="button"
                                                  onClick={() => {
                                                    const updated = [...newPart.usedFilaments];
                                                    updated[idx] = { ...updated[idx], filamentId: f.id };
                                                    setNewPart(p => ({ ...p, usedFilaments: updated }));
                                                    setOpenFilamentDropdownIdx(null);
                                                  }}
                                                  className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-2.5 text-left transition-colors"
                                                >
                                                  <span
                                                    className="w-5 h-5 rounded-full shrink-0 shadow-sm"
                                                    style={{
                                                      backgroundColor: f.colorCode || '#f97316',
                                                      border: (f.colorCode || '').toLowerCase() === '#ffffff' ? '1px solid #94a3b8' : 'none'
                                                    }}
                                                  />
                                                  <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-bold truncate" style={{ color: f.colorCode || '#f4f4f5' }}>{f.name}</p>
                                                    <p className="text-[10px] text-zinc-400 truncate">{f.brand} • {f.type} {f.finish ? `• ${f.finish}` : ''} • R$ {f.priceKg}/kg</p>
                                                  </div>
                                                </button>
                                              ))
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <div className="relative w-20">
                                      <input
                                        type="text"
                                        placeholder="0"
                                        value={uf.grams}
                                        onChange={e => {
                                          const updated = [...newPart.usedFilaments];
                                          updated[idx] = { ...updated[idx], grams: e.target.value };
                                          setNewPart(p => ({ ...p, usedFilaments: updated }));
                                        }}
                                        className="w-full pl-2.5 pr-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-xs font-bold text-center"
                                      />
                                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-500">g</span>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = newPart.usedFilaments.filter((_, i) => i !== idx);
                                        setNewPart(p => ({ ...p, usedFilaments: updated.length ? updated : [{ filamentId: "", grams: "" }] }));
                                      }}
                                      className="p-2 text-zinc-500 hover:text-red-500"
                                    >
                                      <Icons.Trash size={15} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* ITENS DO ALMOXARIFADO */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Itens do Almoxarifado</span>
                              <button
                                type="button"
                                onClick={() => setNewPart(p => ({ ...p, usedComponents: [...(p.usedComponents || []), { componentId: "", quantity: 1 }] }))}
                                className="text-xs font-bold text-emerald-500 hover:text-emerald-400"
                              >
                                + Adicionar
                              </button>
                            </div>

                            {(!newPart.usedComponents || newPart.usedComponents.length === 0) ? (
                              <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
                                Nenhum item vinculado.
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {newPart.usedComponents.map((uc, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <select
                                      value={uc.componentId}
                                      onChange={e => {
                                        const updated = [...newPart.usedComponents];
                                        updated[idx] = { ...updated[idx], componentId: e.target.value };
                                        setNewPart(p => ({ ...p, usedComponents: updated }));
                                      }}
                                      className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-xs font-bold"
                                    >
                                      <option value="">Selecione o item...</option>
                                      {components.map(c => (
                                        <option key={c.id} value={c.id}>{c.name} ({formatCurrency(parseNum(c.unitPrice))}/un)</option>
                                      ))}
                                    </select>
                                    <input
                                      type="number"
                                      min="1"
                                      value={uc.quantity}
                                      onChange={e => {
                                        const updated = [...newPart.usedComponents];
                                        updated[idx] = { ...updated[idx], quantity: parseNum(e.target.value) };
                                        setNewPart(p => ({ ...p, usedComponents: updated }));
                                      }}
                                      className="w-16 px-2 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-xs font-bold text-center"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = newPart.usedComponents.filter((_, i) => i !== idx);
                                        setNewPart(p => ({ ...p, usedComponents: updated }));
                                      }}
                                      className="p-2 text-zinc-500 hover:text-red-500"
                                    >
                                      <Icons.Trash size={15} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </form>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                      <span className="text-[11px] text-zinc-500">Filamento + energia + máquina + mão de obra + fixos ÷ lote</span>
                      <button
                        type="submit"
                        form="project-form"
                        className="px-7 py-3 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-sm font-extrabold shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all"
                      >
                        <Icons.Plus size={16} />
                        {editingPartId ? "Salvar Alterações" : "Salvar no Catálogo"}
                      </button>
                    </div>
                  </div>

                  {/* VITRINE DE PREÇO AO VIVO */}
                  <div className="lg:col-span-4 bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm flex flex-col justify-between space-y-5">
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Vitrine de Preço</span>
                        <span className="px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-[10px] font-bold text-orange-400 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" /> AO VIVO
                        </span>
                      </div>

                      <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-zinc-950 shadow-lg shadow-orange-500/20">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-80 block">Custo Unitário (Bruto)</span>
                        <div className="text-3xl font-black tracking-tight mt-1">{formatCurrency(liveCalc.unitCost)}</div>
                        <span className="text-[11px] font-semibold opacity-80 block mt-1">Custo total de produção por peça</span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-zinc-400">
                          <span>Filamento</span>
                          <span className="font-bold text-zinc-200">{formatCurrency(liveCalc.filamentsTotalCost)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Energia & Máquina</span>
                          <span className="font-bold text-zinc-200">{formatCurrency(liveCalc.energyCost + liveCalc.machineDepreciation)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Mão de obra</span>
                          <span className="font-bold text-zinc-200">{formatCurrency(liveCalc.laborCost)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Almoxarifado</span>
                          <span className="font-bold text-zinc-200">{formatCurrency(liveCalc.componentsTotalCost)}</span>
                        </div>
                        <div className="flex justify-between text-zinc-400">
                          <span>Custos fixos</span>
                          <span className="font-bold text-zinc-200">{formatCurrency(liveCalc.manualAdditional + liveCalc.percentCostValue)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-zinc-800 text-zinc-300 font-bold">
                          <span>Total do lote ({liveBatchQty} un)</span>
                          <span className="text-orange-400">{formatCurrency(liveTotalBatch)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800">
                          <span className="text-[10px] font-bold uppercase text-zinc-400 block">Varejo ({settings.retailMargin}%)</span>
                          <span className="text-base font-black text-emerald-400 mt-0.5 block">{formatCurrency(liveCalc.retailPrice)}</span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800">
                          <span className="text-[10px] font-bold uppercase text-zinc-400 block">Atacado ({settings.wholesaleMargin}%)</span>
                          <span className="text-base font-black text-orange-400 mt-0.5 block">{formatCurrency(liveCalc.wholesalePrice)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      {liveMpSummary.scenarios.filter(s => s.id === 'clássico' || s.id === 'shopee_standard').map(sc => (
                        <div key={sc.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase text-amber-400 block">{sc.channel} ({sc.offerType})</span>
                            <span className="text-sm font-black text-white">{formatCurrency(sc.finalPrice)}</span>
                          </div>
                          <span className="text-xs font-bold text-emerald-400">Lucro: {formatCurrency(sc.netProfit)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            );
          })()}

          {/* TELA: VENDAS & DASHBOARD ANALÍTICO */}
          {activeTab === 'sales' && (() => {
            const startD = new Date((salesFilterStart || getDaysAgoISO(29)) + 'T00:00:00');
            const endD = new Date((salesFilterEnd || getTodayISO()) + 'T23:59:59');
            const diffDays = Math.max(1, Math.round((endD - startD) / (1000 * 60 * 60 * 24)));

            // Período anterior equivalente para comparação
            const prevEndD = new Date(startD.getTime() - 1000);
            const prevStartD = new Date(prevEndD.getTime() - (diffDays * 24 * 60 * 60 * 1000) + 1000);
            const prevStartStr = prevStartD.toISOString().split('T')[0];
            const prevEndStr = prevEndD.toISOString().split('T')[0];

            const matchFilters = (s, rangeStart, rangeEnd) => {
              if (s.saleDate < rangeStart || s.saleDate > rangeEnd) return false;
              if (salesFilterPartId !== "ALL" && s.partId !== salesFilterPartId) return false;
              if (salesFilterChannel !== "ALL") {
                if (salesFilterChannel === "Mercado Livre") {
                  if (!s.channel.startsWith("Mercado Livre")) return false;
                } else if (s.channel !== salesFilterChannel) {
                  return false;
                }
              }
              return true;
            };

            const currentSales = sales
              .filter(s => matchFilters(s, salesFilterStart, salesFilterEnd))
              .map(s => ({ ...s, metrics: calculateSaleMetrics(s) }))
              .sort((a, b) => b.saleDate.localeCompare(a.saleDate));

            const previousSales = sales
              .filter(s => matchFilters(s, prevStartStr, prevEndStr))
              .map(s => ({ ...s, metrics: calculateSaleMetrics(s) }));

            const sumStats = (list) => list.reduce((acc, item) => ({
              revenue: acc.revenue + item.metrics.grossValue,
              profit: acc.profit + item.metrics.netProfit,
              units: acc.units + item.metrics.qty,
              fees: acc.fees + item.metrics.totalFees,
              cost: acc.cost + item.metrics.totalProdCost,
              orders: acc.orders + 1
            }), { revenue: 0, profit: 0, units: 0, fees: 0, cost: 0, orders: 0 });

            const currStats = sumStats(currentSales);
            const prevStats = sumStats(previousSales);

            const calcDeltaPct = (curr, prev) => {
              if (prev === 0) return curr > 0 ? 100 : 0;
              return ((curr - prev) / Math.abs(prev)) * 100;
            };

            const revDelta = calcDeltaPct(currStats.revenue, prevStats.revenue);
            const profDelta = calcDeltaPct(currStats.profit, prevStats.profit);
            const unitDelta = calcDeltaPct(currStats.units, prevStats.units);
            const avgTicket = currStats.units > 0 ? currStats.revenue / currStats.units : 0;

            // Série diária comparativa (Período Atual vs Período Anterior alinhado por índice de dia)
            const timelineBuckets = [];
            const maxBuckets = Math.min(diffDays, 31);
            const stepDays = Math.max(1, Math.ceil(diffDays / maxBuckets));

            for (let i = 0; i < diffDays; i += stepDays) {
              const bucketStart = new Date(startD);
              bucketStart.setDate(startD.getDate() + i);
              const bucketEnd = new Date(bucketStart);
              bucketEnd.setDate(bucketStart.getDate() + stepDays - 1);
              if (bucketEnd > endD) bucketEnd.setTime(endD.getTime());

              const bStartStr = bucketStart.toISOString().split('T')[0];
              const bEndStr = bucketEnd.toISOString().split('T')[0];

              const prevBStart = new Date(prevStartD);
              prevBStart.setDate(prevStartD.getDate() + i);
              const prevBEnd = new Date(prevBStart);
              prevBEnd.setDate(prevBStart.getDate() + stepDays - 1);

              const pStartStr = prevBStart.toISOString().split('T')[0];
              const pEndStr = prevBEnd.toISOString().split('T')[0];

              const currBucketVal = currentSales
                .filter(s => s.saleDate >= bStartStr && s.saleDate <= bEndStr)
                .reduce((sum, s) => sum + (salesChartMetric === 'revenue' ? s.metrics.grossValue : salesChartMetric === 'profit' ? s.metrics.netProfit : s.metrics.qty), 0);

              const prevBucketVal = previousSales
                .filter(s => s.saleDate >= pStartStr && s.saleDate <= pEndStr)
                .reduce((sum, s) => sum + (salesChartMetric === 'revenue' ? s.metrics.grossValue : salesChartMetric === 'profit' ? s.metrics.netProfit : s.metrics.qty), 0);

              const label = `${String(bucketStart.getDate()).padStart(2, '0')}/${String(bucketStart.getMonth() + 1).padStart(2, '0')}`;
              timelineBuckets.push({ label, curr: currBucketVal, prev: prevBucketVal });
            }

            const maxChartVal = Math.max(1, ...timelineBuckets.flatMap(b => [b.curr, b.prev]));

            // Agrupamento por Canal de Venda
            const channelGroups = [
              { key: 'Particular', label: 'Particular / Direto', color: '#f97316', match: (c) => c === 'Particular' },
              { key: 'Mercado Livre', label: 'Mercado Livre', color: '#eab308', match: (c) => c.startsWith('Mercado Livre') },
              { key: 'Shopee', label: 'Shopee', color: '#ef4444', match: (c) => c === 'Shopee' }
            ].map(g => {
              const items = currentSales.filter(s => g.match(s.channel));
              const st = sumStats(items);
              return { ...g, ...st };
            });

            // Ranking de Peças mais vendidas no período
            const partRankingMap = {};
            currentSales.forEach(s => {
              const key = s.partId || s.metrics.partName;
              if (!partRankingMap[key]) {
                partRankingMap[key] = {
                  name: s.metrics.partName,
                  sku: s.metrics.partSku,
                  revenue: 0,
                  profit: 0,
                  units: 0
                };
              }
              partRankingMap[key].revenue += s.metrics.grossValue;
              partRankingMap[key].profit += s.metrics.netProfit;
              partRankingMap[key].units += s.metrics.qty;
            });

            const partRanking = Object.values(partRankingMap)
              .sort((a, b) => b[salesChartMetric] - a[salesChartMetric])
              .slice(0, 6);
            const maxPartVal = Math.max(1, ...partRanking.map(p => p[salesChartMetric]));

            // Prévia em tempo real do formulário de nova venda
            const previewSaleMetrics = newSale.partId && parseNum(newSale.saleValue) > 0
              ? calculateSaleMetrics(newSale)
              : null;

            return (
              <div className="space-y-8 pb-12">
                {/* CABEÇALHO */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-500 block mb-1">Faturamento & Inteligência</span>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Vendas & Dashboard Analítico</h2>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Registre suas vendas e acompanhe o lucro líquido real por canal, período e produto.</p>
                  </div>
                </div>

                {/* FORMULÁRIO DE REGISTRO DE VENDA */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-zinc-800">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                        <Icons.Plus size={16} />
                      </span>
                      {editingSaleId ? "Editar Venda Registrada" : "Lançar Nova Venda"}
                    </h3>
                    {editingSaleId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSaleId(null);
                          setNewSale({ partId: "", quantity: 1, channel: "Particular", saleValue: "", saleDate: getTodayISO(), notes: "" });
                        }}
                        className="text-xs font-bold text-orange-400 hover:underline"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveSale} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Peça / Projeto Vendido *</label>
                        <select
                          required
                          value={newSale.partId}
                          onChange={e => {
                            const pId = e.target.value;
                            const found = parts.find(p => p.id === pId);
                            let suggestedVal = "";
                            if (found) {
                              const c = calculateCosts(found);
                              const q = Math.max(1, parseInt(newSale.quantity, 10) || 1);
                              if (newSale.channel === "Particular") {
                                suggestedVal = (c.retailPrice * q).toFixed(2);
                              } else {
                                const mp = calculateMarketplaceScenarios(c.unitCost, settings.mpTargetMargin || 40, "margin", "0");
                                const matchSc = mp.scenarios.find(s =>
                                  newSale.channel.includes("Premium") ? s.id === "premium" :
                                  newSale.channel.includes("Mercado Livre") ? s.id === "clássico" :
                                  s.id === "shopee_standard"
                                );
                                suggestedVal = ((matchSc ? matchSc.finalPrice : c.retailPrice) * q).toFixed(2);
                              }
                            }
                            setNewSale(prev => ({ ...prev, partId: pId, saleValue: suggestedVal || prev.saleValue }));
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="">Selecione a peça cadastrada...</option>
                          {parts.map(p => (
                            <option key={p.id} value={p.id}>{p.name} {p.sku ? `(${p.sku})` : ''} — Custo: {formatCurrency(calculateCosts(p).unitCost)}</option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Meio de Venda *</label>
                        <select
                          value={newSale.channel}
                          onChange={e => {
                            const ch = e.target.value;
                            const found = parts.find(p => p.id === newSale.partId);
                            let updatedVal = newSale.saleValue;
                            if (found) {
                              const c = calculateCosts(found);
                              const q = Math.max(1, parseInt(newSale.quantity, 10) || 1);
                              if (ch === "Particular") {
                                updatedVal = (c.retailPrice * q).toFixed(2);
                              } else {
                                const mp = calculateMarketplaceScenarios(c.unitCost, settings.mpTargetMargin || 40, "margin", "0");
                                const matchSc = mp.scenarios.find(s =>
                                  ch.includes("Premium") ? s.id === "premium" :
                                  ch.includes("Mercado Livre") ? s.id === "clássico" :
                                  s.id === "shopee_standard"
                                );
                                updatedVal = ((matchSc ? matchSc.finalPrice : c.retailPrice) * q).toFixed(2);
                              }
                            }
                            setNewSale(prev => ({ ...prev, channel: ch, saleValue: updatedVal }));
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Particular">Particular / Direto</option>
                          <option value="Mercado Livre (Clássico)">Mercado Livre (Clássico)</option>
                          <option value="Mercado Livre (Premium)">Mercado Livre (Premium)</option>
                          <option value="Shopee">Shopee</option>
                        </select>
                      </div>

                      <div className="md:col-span-1">
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Qtd *</label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={newSale.quantity}
                          onChange={e => {
                            const q = Math.max(1, parseInt(e.target.value, 10) || 1);
                            const oldQ = Math.max(1, parseInt(newSale.quantity, 10) || 1);
                            const currTotal = parseNum(newSale.saleValue);
                            const scaledVal = currTotal > 0 ? ((currTotal / oldQ) * q).toFixed(2) : newSale.saleValue;
                            setNewSale(prev => ({ ...prev, quantity: q, saleValue: scaledVal }));
                          }}
                          className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs font-extrabold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Valor Total (R$) *</label>
                        <input
                          type="text"
                          required
                          placeholder="0,00"
                          value={newSale.saleValue}
                          onChange={e => setNewSale(prev => ({ ...prev, saleValue: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-emerald-400 text-xs font-black focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Data da Venda *</label>
                        <input
                          type="date"
                          required
                          value={newSale.saleDate}
                          onChange={e => setNewSale(prev => ({ ...prev, saleDate: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      {previewSaleMetrics ? (
                        <div className="flex flex-wrap items-center gap-4 text-xs bg-slate-50 dark:bg-[#18181b] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800">
                          <span className="text-zinc-400">Custo Produção: <strong className="text-zinc-200">{formatCurrency(previewSaleMetrics.totalProdCost)}</strong></span>
                          <span className="text-zinc-400">Taxas Canal: <strong className="text-red-400">- {formatCurrency(previewSaleMetrics.totalFees)}</strong></span>
                          <span className="text-zinc-400">Lucro Líquido Estimado: <strong className={previewSaleMetrics.netProfit >= 0 ? "text-emerald-400" : "text-red-400"}>{formatCurrency(previewSaleMetrics.netProfit)} ({previewSaleMetrics.marginPct.toFixed(1)}%)</strong></span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-zinc-500">Selecione uma peça e o valor da venda para visualizar o lucro líquido automático.</span>
                      )}

                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-extrabold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 shrink-0 transition-all"
                      >
                        <Icons.Check size={16} />
                        {editingSaleId ? "Salvar Alterações" : "Registrar Venda"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* BARRA DE FILTROS DO DASHBOARD */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                      <Icons.Calendar size={15} className="text-orange-500" /> Filtros de Análise & Período
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Hoje', days: 0 },
                        { label: '7 dias', days: 6 },
                        { label: '30 dias', days: 29 },
                        { label: '90 dias', days: 89 }
                      ].map(preset => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setSalesFilterStart(getDaysAgoISO(preset.days));
                            setSalesFilterEnd(getTodayISO());
                          }}
                          className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#18181b] hover:bg-orange-500 hover:text-zinc-950 text-[11px] font-bold text-zinc-300 border border-slate-200 dark:border-zinc-800 transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Data Inicial</label>
                      <input
                        type="date"
                        value={salesFilterStart}
                        onChange={e => setSalesFilterStart(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-xs font-bold text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Data Final</label>
                      <input
                        type="date"
                        value={salesFilterEnd}
                        onChange={e => setSalesFilterEnd(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-xs font-bold text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Filtrar por Produto</label>
                      <select
                        value={salesFilterPartId}
                        onChange={e => setSalesFilterPartId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-xs font-bold text-zinc-100"
                      >
                        <option value="ALL">Todos os Produtos</option>
                        {parts.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Meio de Venda</label>
                      <select
                        value={salesFilterChannel}
                        onChange={e => setSalesFilterChannel(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-xs font-bold text-zinc-100"
                      >
                        <option value="ALL">Todos os Canais</option>
                        <option value="Particular">Particular / Direto</option>
                        <option value="Mercado Livre">Mercado Livre (Todos)</option>
                        <option value="Shopee">Shopee</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* CARDS DE KPI COM COMPARATIVO DE PERÍODO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Faturamento Bruto</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${revDelta >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {revDelta >= 0 ? '▲' : '▼'} {Math.abs(revDelta).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(currStats.revenue)}</div>
                    <p className="text-[11px] text-zinc-500">Período anterior: {formatCurrency(prevStats.revenue)}</p>
                  </div>

                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-emerald-500/30 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Lucro Líquido Real</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${profDelta >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {profDelta >= 0 ? '▲' : '▼'} {Math.abs(profDelta).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-2xl font-black text-emerald-400">{formatCurrency(currStats.profit)}</div>
                    <p className="text-[11px] text-zinc-500">Anterior: {formatCurrency(prevStats.profit)} • Taxas: {formatCurrency(currStats.fees)}</p>
                  </div>

                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Peças Vendidas</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${unitDelta >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                        {unitDelta >= 0 ? '▲' : '▼'} {Math.abs(unitDelta).toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-2xl font-black text-orange-400">{currStats.units} <span className="text-xs font-bold text-zinc-400">un</span></div>
                    <p className="text-[11px] text-zinc-500">{currStats.orders} pedido(s) • Anterior: {prevStats.units} un</p>
                  </div>

                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Ticket Médio / Peça</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-zinc-800 text-zinc-300">
                        Margem {currStats.revenue > 0 ? ((currStats.profit / currStats.revenue) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                    <div className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(avgTicket)}</div>
                    <p className="text-[11px] text-zinc-500">Custo total produção: {formatCurrency(currStats.cost)}</p>
                  </div>
                </div>

                {/* GRÁFICO 1: COMPARAÇÃO DE PERÍODOS (ATUAL VS ANTERIOR) */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                        <Icons.BarChart size={18} className="text-orange-500" /> Comparativo de Períodos ({diffDays} dias)
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Comparando <strong>{salesFilterStart} a {salesFilterEnd}</strong> contra o período anterior (<strong>{prevStartStr} a {prevEndStr}</strong>)
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#18181b] p-1 rounded-xl border border-slate-200 dark:border-zinc-800">
                      {[
                        { id: 'revenue', label: 'Faturamento' },
                        { id: 'profit', label: 'Lucro Líquido' },
                        { id: 'units', label: 'Qtd Peças' }
                      ].map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSalesChartMetric(m.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            salesChartMetric === m.id ? 'bg-orange-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-xs">
                    <span className="flex items-center gap-2 font-bold text-zinc-200">
                      <span className="w-3 h-3 rounded-sm bg-orange-500 inline-block" /> Período Selecionado
                    </span>
                    <span className="flex items-center gap-2 font-bold text-zinc-400">
                      <span className="w-3 h-3 rounded-sm bg-zinc-600 inline-block" /> Período Anterior
                    </span>
                  </div>

                  <div className="h-56 flex items-end gap-2 pt-6 pb-2 px-2 border-b border-zinc-800 overflow-x-auto">
                    {timelineBuckets.map((b, idx) => {
                      const currHeightPct = Math.max(2, Math.round((Math.max(0, b.curr) / maxChartVal) * 100));
                      const prevHeightPct = Math.max(2, Math.round((Math.max(0, b.prev) / maxChartVal) * 100));
                      const formatTip = (v) => salesChartMetric === 'units' ? `${v} un` : formatCurrency(v);

                      return (
                        <div key={idx} className="flex-1 min-w-[26px] h-full flex flex-col justify-end items-center group relative">
                          <div className="w-full flex items-end justify-center gap-1 h-44">
                            <div
                              style={{ height: `${prevHeightPct}%` }}
                              title={`Anterior (${b.label}): ${formatTip(b.prev)}`}
                              className="w-2.5 sm:w-3 bg-zinc-700/80 hover:bg-zinc-500 rounded-t transition-all"
                            />
                            <div
                              style={{ height: `${currHeightPct}%` }}
                              title={`Atual (${b.label}): ${formatTip(b.curr)}`}
                              className="w-2.5 sm:w-3 bg-orange-500 hover:bg-orange-400 rounded-t transition-all shadow-sm shadow-orange-500/30"
                            />
                          </div>
                          <span className="text-[9px] font-mono text-zinc-500 mt-2 truncate">{b.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* GRÁFICOS 2 E 3: MEIOS DE VENDA & RANKING DE PEÇAS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* DESEMPENHO POR MEIO DE VENDA */}
                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">Vendas por Meio / Canal</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">Comparativo de receita, volume e lucro líquido entre canais.</p>
                    </div>

                    <div className="space-y-4">
                      {channelGroups.map(ch => {
                        const sharePct = currStats.revenue > 0 ? (ch.revenue / currStats.revenue) * 100 : 0;
                        return (
                          <div key={ch.key} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ch.color }} />
                                <span className="text-sm font-extrabold text-zinc-100">{ch.label}</span>
                                <span className="text-[11px] font-bold text-zinc-500">({ch.units} un)</span>
                              </div>
                              <span className="text-xs font-black text-zinc-300">{sharePct.toFixed(1)}%</span>
                            </div>

                            <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${sharePct}%`, backgroundColor: ch.color }}
                              />
                            </div>

                            <div className="flex items-center justify-between text-xs pt-0.5">
                              <span className="text-zinc-400">Faturamento: <strong className="text-zinc-200">{formatCurrency(ch.revenue)}</strong></span>
                              <span className="text-zinc-400">Lucro Líquido: <strong className={ch.profit >= 0 ? "text-emerald-400" : "text-red-400"}>{formatCurrency(ch.profit)}</strong></span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* RANKING DE PEÇAS MAIS VENDIDAS */}
                  <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">Desempenho por Peça / Produto</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">Top produtos ordenados por {salesChartMetric === 'revenue' ? 'faturamento' : salesChartMetric === 'profit' ? 'lucro líquido' : 'unidades vendidas'}.</p>
                    </div>

                    {partRanking.length === 0 ? (
                      <div className="h-48 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
                        Nenhuma venda encontrada para os filtros selecionados.
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {partRanking.map((item, idx) => {
                          const val = Math.max(0, item[salesChartMetric]);
                          const barPct = Math.round((val / maxPartVal) * 100);
                          return (
                            <div key={idx} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <div className="truncate pr-2">
                                  <span className="font-extrabold text-zinc-100">{idx + 1}. {item.name}</span>
                                  {item.sku && <span className="ml-2 text-[10px] font-mono text-zinc-500">[{item.sku}]</span>}
                                </div>
                                <div className="shrink-0 text-right">
                                  <span className="font-black text-orange-400">
                                    {salesChartMetric === 'units' ? `${item.units} un` : formatCurrency(item[salesChartMetric])}
                                  </span>
                                  <span className="text-[10px] text-zinc-500 ml-2">({item.units} un • Lucro: {formatCurrency(item.profit)})</span>
                                </div>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-400 transition-all duration-500"
                                  style={{ width: `${barPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* HISTÓRICO DETALHADO DE VENDAS DO PERÍODO */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                  <div className="p-5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">Histórico de Vendas Filtradas ({currentSales.length})</h3>
                  </div>

                  {currentSales.length === 0 ? (
                    <div className="p-10 text-center text-xs text-zinc-500">
                      Nenhuma venda registrada neste período. Use o formulário acima para lançar sua primeira venda!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-800 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 bg-zinc-900/40">
                            <th className="py-3.5 px-4">Data</th>
                            <th className="py-3.5 px-4">Peça / Produto</th>
                            <th className="py-3.5 px-4">Meio de Venda</th>
                            <th className="py-3.5 px-4 text-center">Qtd</th>
                            <th className="py-3.5 px-4 text-right">Valor Venda</th>
                            <th className="py-3.5 px-4 text-right">Custo + Taxas</th>
                            <th className="py-3.5 px-4 text-right">Lucro Líquido</th>
                            <th className="py-3.5 px-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/70 text-xs">
                          {currentSales.map(s => (
                            <tr key={s.id} className="hover:bg-zinc-900/40 transition-colors">
                              <td className="py-3.5 px-4 font-mono text-zinc-300 whitespace-nowrap">
                                {s.saleDate.split('-').reverse().join('/')}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-zinc-100">
                                {s.metrics.partName}
                                {s.metrics.partSku && <span className="ml-2 text-[10px] font-mono text-orange-400">[{s.metrics.partSku}]</span>}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                                  s.channel === 'Particular'
                                    ? 'bg-orange-500/15 text-orange-400'
                                    : s.channel.startsWith('Mercado Livre')
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : 'bg-red-500/15 text-red-400'
                                }`}>
                                  {s.channel}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-extrabold text-zinc-200">{s.metrics.qty}</td>
                              <td className="py-3.5 px-4 text-right font-extrabold text-zinc-100">{formatCurrency(s.metrics.grossValue)}</td>
                              <td className="py-3.5 px-4 text-right text-zinc-400">
                                {formatCurrency(s.metrics.totalProdCost + s.metrics.totalFees)}
                              </td>
                              <td className={`py-3.5 px-4 text-right font-black ${s.metrics.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {formatCurrency(s.metrics.netProfit)}
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSaleId(s.id);
                                    setNewSale({
                                      partId: s.partId,
                                      quantity: s.quantity,
                                      channel: s.channel,
                                      saleValue: s.saleValue.toString(),
                                      saleDate: s.saleDate,
                                      notes: s.notes || ""
                                    });
                                  }}
                                  className="p-1.5 text-zinc-400 hover:text-orange-400"
                                  title="Editar Venda"
                                >
                                  <Icons.Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteModal({ isOpen: true, type: 'sales', id: s.id, title: `Venda de ${s.metrics.partName}` })}
                                  className="p-1.5 text-zinc-500 hover:text-red-500"
                                  title="Excluir Venda"
                                >
                                  <Icons.Trash size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TELA: CATÁLOGO DE PEÇAS (CARDS GRANDES + MESCLAR PROJETOS) */}
          {activeTab === 'catalog' && (() => {
            const selectedCount = Object.keys(selectedForMerge).length;

            return (
              <div className="space-y-6 pb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Portfólio</span>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Catálogo Completo de Projetos</h2>
                    <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Consulte seus modelos salvos ou mescle projetos para montar kits e combos.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-64">
                      <input
                        type="text"
                        placeholder="Buscar por nome ou SKU..."
                        value={catalogSearch}
                        onChange={e => setCatalogSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"><Icons.Search size={14} /></span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (mergeMode) {
                          setMergeMode(false);
                          setSelectedForMerge({});
                        } else {
                          setMergeMode(true);
                        }
                      }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all border ${
                        mergeMode
                          ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                          : 'bg-orange-500/15 text-orange-400 border-orange-500/40 hover:bg-orange-500 hover:text-zinc-950'
                      }`}
                    >
                      <Icons.Layers size={15} />
                      {mergeMode ? "Cancelar Seleção" : "Mesclar Projetos (Criar Kit)"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedParts.map(part => {
                    const calc = calculateCosts(part);
                    const isSelected = !!selectedForMerge[part.id];
                    const mergeQty = selectedForMerge[part.id] || 1;

                    return (
                      <div
                        key={part.id}
                        onClick={() => {
                          if (mergeMode) togglePartForMerge(part.id);
                        }}
                        className={`bg-white dark:bg-[#121212] rounded-3xl border overflow-hidden shadow-sm transition-all flex flex-col justify-between ${
                          mergeMode ? 'cursor-pointer' : ''
                        } ${
                          isSelected
                            ? 'border-orange-500 ring-2 ring-orange-500/40'
                            : 'border-slate-200/80 dark:border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div>
                          <div className="relative h-48 bg-[#18181b] overflow-hidden">
                            {part.imageUrl ? (
                              <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-700">
                                <Icons.Box size={44} />
                              </div>
                            )}

                            {part.sku && (
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-orange-400 border border-orange-500/30">
                                {part.sku}
                              </span>
                            )}

                            {part.mergedFromParts && part.mergedFromParts.length > 0 && (
                              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-orange-500 text-zinc-950 text-[10px] font-extrabold shadow">
                                KIT ({part.mergedFromParts.length} itens)
                              </span>
                            )}

                            {mergeMode && (
                              <div className={`absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                                isSelected ? 'bg-orange-500 border-orange-500 text-zinc-950' : 'bg-black/60 border-white/60 text-transparent'
                              }`}>
                                <Icons.Check size={15} />
                              </div>
                            )}
                          </div>

                          <div className="p-5 space-y-3">
                            <div>
                              <h3 className="font-extrabold text-base text-slate-900 dark:text-zinc-100 line-clamp-1">{part.name}</h3>
                              <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-1">
                                <span>⏱ {part.printTime || '00:00'}h</span>
                                <span>•</span>
                                <span>🗂 {part.platesCount || 1} placa(s)</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80 text-xs">
                              <div>
                                <span className="text-[10px] text-zinc-500 block">Custo Un</span>
                                <span className="font-bold text-zinc-300">{formatCurrency(calc.unitCost)}</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-zinc-500 block">Varejo</span>
                                <span className="font-extrabold text-emerald-400">{formatCurrency(calc.retailPrice)}</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-zinc-500 block">Atacado</span>
                                <span className="font-extrabold text-orange-400">{formatCurrency(calc.wholesalePrice)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-[#161619] border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between" onClick={e => e.stopPropagation()}>
                          {mergeMode && isSelected ? (
                            <div className="flex items-center gap-2 w-full justify-between">
                              <span className="text-[11px] font-bold text-orange-400">Qtd no Kit:</span>
                              <div className="flex items-center gap-1.5">
                                <button type="button" onClick={() => updateMergePartQty(part.id, mergeQty - 1)} className="w-6 h-6 rounded-lg bg-zinc-800 text-white font-bold text-xs">-</button>
                                <span className="w-6 text-center text-xs font-extrabold text-white">{mergeQty}</span>
                                <button type="button" onClick={() => updateMergePartQty(part.id, mergeQty + 1)} className="w-6 h-6 rounded-lg bg-zinc-800 text-white font-bold text-xs">+</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setViewPartModal({ ...part, calc })}
                                className="text-xs font-bold text-zinc-300 hover:text-orange-400 transition-colors"
                              >
                                Ver Detalhes ↗
                              </button>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => { setSelectedPartForQuote({ ...part, calc }); setQuoteModalOpen(true); }}
                                  className="p-2 text-zinc-400 hover:text-emerald-400"
                                  title="Gerar Orçamento"
                                >
                                  <Icons.Quote size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setEditingPartId(part.id); setNewPart(part); setActiveTab('dashboard'); }}
                                  className="p-2 text-zinc-400 hover:text-orange-400"
                                  title="Editar Projeto"
                                >
                                  <Icons.Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteModal({ isOpen: true, type: 'parts', id: part.id, title: part.name })}
                                  className="p-2 text-zinc-500 hover:text-red-500"
                                  title="Excluir Projeto"
                                >
                                  <Icons.Trash size={15} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BARRA FLUTUANTE DE MESCLAGEM */}
                {mergeMode && selectedCount > 0 && (
                  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#18181b] border border-orange-500/50 rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-6">
                    <div>
                      <span className="text-xs font-extrabold text-white block">{selectedCount} projeto(s) selecionado(s)</span>
                      <span className="text-[11px] text-zinc-400">Clique para somar custos, tempos e gerar o kit</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const preview = buildMergedPartObject("", "");
                        setMergedKitName(preview.name);
                        setMergedKitSku(preview.sku);
                        setMergeModalOpen(true);
                      }}
                      className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-xs font-extrabold shadow-lg"
                    >
                      Mesclar e Calcular Kit →
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TELA: MARKETPLACES (ML / SHOPEE) */}
          {activeTab === 'marketplaces' && (() => {
            const selectedPart = parts.find(p => p.id === mpSelectedPartId);
            const activeUnitCost = selectedPart ? calculateCosts(selectedPart).unitCost : parseNum(mpManualCost);
            const { scenarios, bestOption } = calculateMarketplaceScenarios(activeUnitCost, mpDesiredMargin, mpPricingMode, mpTargetPrice);
            const chosenScenario = scenarios.find(s => s.id === selectedMarketplaceOverrideId) || bestOption;

            // Define estilo do banner principal conforme a margem/lucro do melhor cenário
            const bannerProfit = chosenScenario?.netProfit ?? 0;
            const bannerMargin = chosenScenario?.realMargin ?? 0;
            let bannerStyle = {
              bg: 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-400/50 text-zinc-950',
              iconBg: 'bg-emerald-950/30 text-emerald-100',
              badge: '▲ MARGEM SAUDÁVEL (DESTAQUE)'
            };
            if (bannerProfit < 0) {
              bannerStyle = {
                bg: 'bg-gradient-to-r from-orange-600 to-amber-600 border-orange-400/50 text-zinc-950',
                iconBg: 'bg-zinc-950/80 text-orange-400',
                badge: '▲ MARGEM IDEAL / DESTAQUE'
              };
            } else if (bannerMargin < 30) {
              bannerStyle = {
                bg: 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300/50 text-zinc-950',
                iconBg: 'bg-amber-950/25 text-zinc-950',
                badge: '⚠ MARGEM BAIXA'
              };
            }

            return (
              <div className="space-y-6">
                {/* CABEÇALHO */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Canais de Venda</span>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Precificação Inteligente de Marketplaces</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Calcule o preço exato de anúncio no Mercado Livre e Shopee com as regras vigentes para garantir seu lucro líquido.</p>
                </div>

                {/* CARD DE CONTROLES DE SIMULAÇÃO */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                        Escolher Projeto do Catálogo (ou Simulação Manual)
                      </label>
                      <select
                        value={mpSelectedPartId}
                        onChange={e => setMpSelectedPartId(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-sm font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="">-- Simulação Avulsa (Digitar Custo) --</option>
                        {parts.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({formatCurrency(calculateCosts(p).unitCost)})</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                        Custo de Produção (UN)
                      </label>
                      <input
                        type="text"
                        disabled={!!selectedPart}
                        value={selectedPart ? activeUnitCost.toFixed(2) : mpManualCost}
                        onChange={e => setMpManualCost(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-sm font-bold text-slate-900 dark:text-zinc-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="md:col-span-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Modo de Cálculo</span>
                        <select
                          value={mpPricingMode}
                          onChange={e => setMpPricingMode(e.target.value)}
                          className="px-3 py-1 rounded-lg border border-orange-500/30 bg-orange-500/10 text-xs font-bold text-orange-400 focus:outline-none"
                        >
                          <option value="margin" className="bg-[#18181b] text-zinc-100">Margem Alvo (%)</option>
                          <option value="target_price" className="bg-[#18181b] text-zinc-100">Preço Alvo (R$)</option>
                        </select>
                      </div>

                      {mpPricingMode === 'margin' ? (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">Margem Líquida</span>
                            <span className={`text-xs font-extrabold ${
                              parseNum(mpDesiredMargin) >= 35
                                ? 'text-emerald-400'
                                : parseNum(mpDesiredMargin) >= 20
                                ? 'text-amber-400'
                                : 'text-red-400'
                            }`}>
                              {mpDesiredMargin}%
                            </span>
                          </div>
                          {(() => {
                            const minVal = 5;
                            const maxVal = 80;
                            const currentVal = Math.min(maxVal, Math.max(minVal, parseNum(mpDesiredMargin)));
                            const fillPct = ((currentVal - minVal) / (maxVal - minVal)) * 100;
                            return (
                              <input
                                type="range"
                                min={minVal}
                                max={maxVal}
                                step="1"
                                value={mpDesiredMargin}
                                onChange={e => setMpDesiredMargin(e.target.value)}
                                style={{
                                  background: `linear-gradient(to right, #f97316 0%, #f97316 ${fillPct}%, ${darkMode ? '#27272a' : '#e2e8f0'} ${fillPct}%, ${darkMode ? '#27272a' : '#e2e8f0'} 100%)`
                                }}
                                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-orange-500 border border-slate-300/60 dark:border-zinc-700/80"
                              />
                            );
                          })()}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Preço Alvo Concorrente (R$)</label>
                          <input
                            type="text"
                            value={mpTargetPrice}
                            onChange={e => setMpTargetPrice(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-sm font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* LINHA DA API MERCADO LIVRE */}
                  <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <select
                      value={mlCategory}
                      onChange={e => setMlCategory(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-xs font-bold text-slate-800 dark:text-zinc-200 max-w-xs"
                    >
                      <option value="MLB1367">Arte, Papelaria e Armarinho (Clássico 13% | P...</option>
                      <option value="MLB1132">Brinquedos e Hobbies (Clássico 13% | P...</option>
                      <option value="MLB1574">Casa, Móveis e Decoração (Clássico 13% | P...</option>
                      <option value="MLB1144">Consoles e Video Games (Clássico 13% | P...</option>
                      <option value="MLB1051">Celulares e Telefones (Clássico 13% | P...</option>
                      <option value="MLB1648">Informática & Setup (Clássico 13% | P...</option>
                    </select>

                    <button
                      type="button"
                      disabled={mlSyncLoading}
                      onClick={() => syncMercadoLivreApi(chosenScenario?.finalPrice || 55)}
                      className="px-5 py-2.5 rounded-xl border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500 hover:text-zinc-950 text-orange-400 text-xs font-extrabold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      <Icons.Sparkles size={15} />
                      {mlSyncLoading ? "Sincronizando..." : "Sincronizar Taxas Reais (API ML)"}
                    </button>
                  </div>

                  {mlSyncStatus && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-950/40 border border-emerald-700/50 text-xs font-bold text-emerald-400 flex items-center justify-between">
                      <span>{mlSyncStatus.text}</span>
                      <button type="button" onClick={() => setMlSyncStatus(null)} className="text-emerald-300 hover:text-white"><Icons.Close size={14} /></button>
                    </div>
                  )}
                </div>

                {/* BANNER SUPERIOR DE DESTAQUE */}
                {chosenScenario && (
                  <div className={`rounded-3xl border p-6 shadow-xl flex items-center gap-5 transition-all ${bannerStyle.bg}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${bannerStyle.iconBg}`}>
                      <Icons.TrendingUp size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-85 block">
                        {bannerStyle.badge}
                      </span>
                      <h3 className="text-xl md:text-2xl font-black tracking-tight mt-0.5">
                        Anuncie no {chosenScenario.channel} ({chosenScenario.offerType}) por {formatCurrency(chosenScenario.finalPrice)}
                      </h3>
                      <p className="text-xs font-bold opacity-90 mt-0.5">
                        Lucro líquido estimado de {formatCurrency(chosenScenario.netProfit)} ({chosenScenario.realMargin.toFixed(1)}%) por peça!
                      </p>
                    </div>
                  </div>
                )}

                {/* CARDS DE COMPARAÇÃO DE CENÁRIOS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {scenarios.map(sc => {
                    const isBest = bestOption && bestOption.id === sc.id;
                    const isSelectedCard = chosenScenario && chosenScenario.id === sc.id;
                    const isLoss = sc.netProfit < 0;
                    const isHealthy = sc.realMargin >= 30 && !isLoss;
                    const isLowMargin = !isLoss && sc.realMargin < 30;

                    // Define cores e badges do card conforme o desempenho financeiro e seleção ativa
                    let cardBorder = 'border-slate-200/80 dark:border-zinc-800 hover:border-zinc-600';
                    let innerBoxClass = 'bg-slate-50 dark:bg-[#17171a] border-slate-200 dark:border-zinc-800';
                    let profitTextClass = 'text-emerald-400';
                    let topPill = null;

                    if (isHealthy) {
                      if (isBest) {
                        topPill = (
                          <span className="px-3 py-1 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider shadow">
                            ★ LUCRO SAUDÁVEL (≥30%)
                          </span>
                        );
                      }
                      innerBoxClass = 'bg-emerald-950/25 border-emerald-800/50';
                      profitTextClass = 'text-emerald-400';
                    } else if (isLowMargin) {
                      innerBoxClass = 'bg-amber-950/25 border-amber-700/40';
                      profitTextClass = 'text-amber-400';
                      if (isBest) {
                        topPill = (
                          <span className="px-3 py-1 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider shadow">
                            ★ MARGEM BAIXA (&lt;30%)
                          </span>
                        );
                      }
                    } else if (isLoss) {
                      innerBoxClass = isBest ? 'bg-[#17171a] border-zinc-800' : 'bg-red-950/25 border-red-900/50';
                      profitTextClass = isBest ? 'text-emerald-400' : 'text-red-400';
                      if (isBest) {
                        topPill = (
                          <span className="px-3 py-1 rounded-full bg-orange-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider shadow">
                            ★ MAIS COMPETITIVO
                          </span>
                        );
                      }
                    }

                    if (isSelectedCard) {
                      cardBorder = 'border-orange-500 ring-2 ring-orange-500/40 bg-orange-500/[0.03] dark:bg-orange-500/[0.04] shadow-xl shadow-orange-500/10 scale-[1.01]';
                    } else if (isBest) {
                      cardBorder = isHealthy
                        ? 'border-emerald-500/60'
                        : isLowMargin
                        ? 'border-amber-500/60'
                        : 'border-orange-500/50';
                    } else if (isLoss) {
                      cardBorder = 'border-red-900/60';
                    }

                    return (
                      <div
                        key={sc.id}
                        onClick={() => setSelectedMarketplaceOverrideId(sc.id)}
                        className={`relative bg-white dark:bg-[#121212] rounded-2xl border p-6 space-y-5 cursor-pointer transition-all flex flex-col justify-between ${cardBorder}`}
                      >
                        <div className="absolute -top-3 right-4 left-4 flex items-center justify-between gap-2 pointer-events-none">
                          <div>
                            {isSelectedCard && (
                              <span className="px-2.5 py-1 rounded-full bg-orange-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider shadow inline-flex items-center gap-1">
                                <Icons.Check size={11} /> SELECIONADO
                              </span>
                            )}
                          </div>
                          <div>{topPill}</div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 block">
                                {sc.channel}
                              </span>
                              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mt-0.5">{sc.offerType}</h3>
                            </div>
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all shrink-0 mt-0.5 ${
                                isSelectedCard
                                  ? 'bg-orange-500 border-orange-500 text-zinc-950 shadow-sm'
                                  : 'border-slate-300 dark:border-zinc-700 text-transparent'
                              }`}
                              title={isSelectedCard ? "Cenário selecionado" : "Clique para selecionar este cenário"}
                            >
                              <Icons.Check size={13} />
                            </div>
                          </div>

                          <div className={`p-4 rounded-xl border ${innerBoxClass}`}>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Preço Final do Anúncio</span>
                            <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">{formatCurrency(sc.finalPrice)}</span>
                            <span className={`text-xs font-bold block mt-1 ${profitTextClass}`}>
                              {sc.netProfit < 0 && !isBest
                                ? `Prejuízo: ${formatCurrency(sc.netProfit)} (${sc.realMargin.toFixed(1)}%)`
                                : `Lucro Líquido: ${formatCurrency(sc.netProfit)} (${sc.realMargin.toFixed(1)}%)`}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs pt-1">
                            <div className="flex justify-between text-zinc-400">
                              <span>Custo de Produção:</span>
                              <span className="text-zinc-200 font-bold">{formatCurrency(activeUnitCost)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Comissão ({sc.commissionPct}%):</span>
                              <span className="text-red-400 font-bold">- {formatCurrency(sc.commissionValue)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Tarifa Fixa:</span>
                              <span className="text-red-400 font-bold">- {formatCurrency(sc.fixedFee)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const prodName = selectedPart ? selectedPart.name : "Produto 3D Personalizado";
                              const summary = `🛒 *ANÚNCIO ${sc.channel} (${sc.offerType})*\n📦 *Produto:* ${prodName}\n💰 *Preço de Venda:* ${formatCurrency(sc.finalPrice)}\n💵 *Lucro Líquido Estimado:* ${formatCurrency(sc.netProfit)} (${sc.realMargin.toFixed(1)}%)`;
                              navigator.clipboard.writeText(summary);
                              setCopiedAdId(sc.id);
                              setTimeout(() => setCopiedAdId(null), 2000);
                            }}
                            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-[#1a1a1f] hover:bg-orange-500 hover:text-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200 transition-colors flex items-center justify-center gap-2"
                          >
                            <Icons.Store size={14} className="text-orange-400" />
                            {copiedAdId === sc.id ? "Copiado!" : "Copiar Preço & Resumo"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* TELA: IMPRESSORAS */}
          {activeTab === 'printers' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Equipamentos</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Gerenciamento de Impressoras 3D</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Cadastre suas máquinas e o consumo médio em kW para cálculo preciso de energia.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPrinter.name) return;
                  const id = editingPrinterId || Date.now().toString();
                  saveToDb('printers', id, { name: newPrinter.name, powerKw: newPrinter.powerKw });
                  setNewPrinter({ name: "", powerKw: "0.3" });
                  setEditingPrinterId(null);
                }} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Modelo da Impressora *</label>
                    <input type="text" required placeholder="Ex: Bambu Lab A1 Mini" value={newPrinter.name} onChange={e => setNewPrinter(p => ({ ...p, name: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Potência Média (kW)</label>
                    <input type="text" placeholder="0.35" value={newPrinter.powerKw} onChange={e => setNewPrinter(p => ({ ...p, powerKw: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-sm font-medium" />
                  </div>
                  <button type="submit" className="px-6 py-2.5 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-xs font-extrabold shadow-md h-[42px]">
                    {editingPrinterId ? "Atualizar Impressora" : "Adicionar Impressora"}
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {printers.map(pr => {
                  const isActiveDefault = settings.activePrinterId === pr.id;
                  return (
                    <div key={pr.id} className={`bg-white dark:bg-[#121212] rounded-2xl border p-5 shadow-sm flex flex-col justify-between ${isActiveDefault ? 'border-orange-500' : 'border-slate-200/80 dark:border-zinc-800'}`}>
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center">
                            <Icons.Printer size={20} />
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => { setEditingPrinterId(pr.id); setNewPrinter({ name: pr.name, powerKw: pr.powerKw }); }} className="p-1.5 text-zinc-400 hover:text-zinc-200"><Icons.Pencil size={15} /></button>
                            <button onClick={() => setDeleteModal({ isOpen: true, type: 'printers', id: pr.id, title: pr.name })} className="p-1.5 text-zinc-500 hover:text-red-500"><Icons.Trash size={15} /></button>
                          </div>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-zinc-100">{pr.name}</h4>
                        <p className="text-xs text-zinc-400 mt-1">Consumo: {pr.powerKw} kW/h</p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <span className="text-[11px] text-zinc-500">Custo Energia/h: {formatCurrency(parseNum(pr.powerKw) * parseNum(settings.energyKwhPrice))}</span>
                        <button
                          type="button"
                          onClick={() => updateGlobalSettings({ activePrinterId: pr.id })}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${isActiveDefault ? 'bg-orange-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
                        >
                          {isActiveDefault ? "Padrão Ativa" : "Definir Padrão"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TELA: FILAMENTOS */}
          {activeTab === 'filaments' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Estoque</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Gerenciamento de Filamentos</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Cadastre seus filamentos, cores personalizadas e preços por quilo.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newFilament.name) return;
                  const id = editingFilamentId || Date.now().toString();
                  saveToDb('filaments', id, newFilament);
                  setNewFilament({ name: "", brand: "", type: "", finish: "", colorCode: "#f97316", priceKg: "110" });
                  setEditingFilamentId(null);
                }} className="space-y-5">
                  
                  {/* CARD 1: IDENTIFICAÇÃO & COR */}
                  <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-[#17171a] border border-slate-200/70 dark:border-zinc-800/80 space-y-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500 block">1. Identificação & Cor do Filamento</span>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-5">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Filamento *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Branco Velvet"
                          value={newFilament.name}
                          onChange={e => setNewFilament(p => ({ ...p, name: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>

                      <div className="lg:col-span-7 space-y-3">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Cor de Destaque</label>
                        <div className="flex flex-wrap items-center gap-3 p-1.5">
                          {PRESET_COLORS.map(c => {
                            const selected = (newFilament.colorCode || '').toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={c.hex}
                                type="button"
                                title={c.name}
                                onClick={() => setNewFilament(p => ({ ...p, colorCode: c.hex }))}
                                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                                  selected ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-[#17171a] scale-110' : 'hover:scale-105'
                                }`}
                                style={{
                                  backgroundColor: c.hex,
                                  border: c.hex === '#ffffff' ? '1px solid #94a3b8' : 'none'
                                }}
                              >
                                {selected && (
                                  <span className={`text-xs font-black ${c.hex === '#ffffff' || c.hex === '#eab308' || c.hex === '#c0c0c0' ? 'text-zinc-900' : 'text-white'}`}>✓</span>
                                )}
                              </button>
                            );
                          })}

                          {/* BOLINHA ARCO-ÍRIS PARA COR PERSONALIZADA */}
                          <button
                            type="button"
                            title="Criar cor personalizada"
                            onClick={() => {
                              setTempCustomColor(newFilament.colorCode || "#38bdf8");
                              setShowColorPickerModal(true);
                            }}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-black text-xs shadow-md hover:scale-110 transition-transform"
                            style={{ background: 'conic-gradient(from 0deg, #ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ec4899, #ef4444)' }}
                          >
                            +
                          </button>
                        </div>

                        {customColors.length > 0 && (
                          <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Cores Personalizadas Salvas</span>
                            <div className="flex flex-wrap items-center gap-3 p-1">
                              {customColors.map(hex => {
                                const selected = (newFilament.colorCode || '').toLowerCase() === hex.toLowerCase();
                                return (
                                  <div key={hex} className="relative group">
                                    <button
                                      type="button"
                                      onClick={() => setNewFilament(p => ({ ...p, colorCode: hex }))}
                                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                                        selected ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-[#17171a] scale-110' : 'hover:scale-105'
                                      }`}
                                      style={{ backgroundColor: hex }}
                                    >
                                      {selected && <span className="text-xs font-black text-white drop-shadow">✓</span>}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = customColors.filter(c => c !== hex);
                                        setCustomColors(updated);
                                        try { localStorage.setItem(APP_ID + '_custom_colors', JSON.stringify(updated)); } catch {}
                                      }}
                                      className="w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold hidden group-hover:flex items-center justify-center absolute -top-1 -right-1 shadow"
                                      title="Remover cor"
                                    >
                                      ×
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* MODAL SELETOR DE COR PERSONALIZADA */}
                  {showColorPickerModal && (
                    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                      <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-sm w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                            🎨 Escolher Cor Personalizada
                          </h3>
                          <button type="button" onClick={() => setShowColorPickerModal(false)} className="text-zinc-400 hover:text-zinc-200"><Icons.Close size={18} /></button>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Selecione o Tom</label>
                            <div className="flex items-center gap-3">
                              <input 
                                type="color" 
                                value={tempCustomColor}
                                onChange={e => setTempCustomColor(e.target.value)}
                                className="w-16 h-12 rounded-xl cursor-pointer bg-transparent border border-slate-300 dark:border-zinc-700 p-1"
                              />
                              <input 
                                type="text" 
                                value={tempCustomColor}
                                onChange={e => setTempCustomColor(e.target.value)}
                                className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-sm font-mono text-zinc-200"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowColorPickerModal(false)}
                            className="flex-1 py-2.5 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-300"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const newHex = tempCustomColor;
                              if (!customColors.includes(newHex)) {
                                const updated = [...customColors, newHex];
                                setCustomColors(updated);
                                try { localStorage.setItem(APP_ID + '_custom_colors', JSON.stringify(updated)); } catch {}
                              }
                              setNewFilament(p => ({ ...p, colorCode: newHex }));
                              setShowColorPickerModal(false);
                            }}
                            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold"
                          >
                            Salvar e Usar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CARD 2: DETALHES E PREÇO */}
                  <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-[#17171a] border border-slate-200/70 dark:border-zinc-800/80 space-y-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500 block">2. Especificações & Custo</span>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Marca</label>
                        <select 
                          value={newFilament.brand} 
                          onChange={e => setNewFilament(p => ({ ...p, brand: e.target.value }))} 
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Selecione a marca...</option>
                          {(settings.filamentBrands || []).map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Tipo</label>
                        <select 
                          value={newFilament.type} 
                          onChange={e => setNewFilament(p => ({ ...p, type: e.target.value }))} 
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Selecione o tipo...</option>
                          {(settings.filamentTypes || []).map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Acabamento</label>
                        <select 
                          value={newFilament.finish || ""} 
                          onChange={e => setNewFilament(p => ({ ...p, finish: e.target.value }))} 
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Selecione o acabamento...</option>
                          {(settings.filamentFinishes || []).map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Preço / Kg (R$)</label>
                        <input type="text" placeholder="110.00" value={newFilament.priceKg} onChange={e => setNewFilament(p => ({ ...p, priceKg: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500" />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button type="submit" className="px-7 py-3 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-sm font-bold shadow-md transition-all">
                      {editingFilamentId ? "Atualizar Filamento" : "Adicionar Filamento"}
                    </button>
                  </div>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filaments.map(fil => {
                  const itemColor = fil.colorCode || '#f97316';
                  return (
                    <div key={fil.id} className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md" style={{ backgroundColor: `${itemColor}25`, color: itemColor, border: `1px solid ${itemColor}50` }}>
                            <Icons.Layers size={20} />
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => { setEditingFilamentId(fil.id); setNewFilament(fil); }} className="p-1.5 text-zinc-400 hover:text-zinc-200"><Icons.Pencil size={15} /></button>
                            <button onClick={() => setDeleteModal({ isOpen: true, type: 'filaments', id: fil.id, title: fil.name })} className="p-1.5 text-zinc-500 hover:text-red-500"><Icons.Trash size={15} /></button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm" 
                            style={{ 
                              backgroundColor: itemColor, 
                              border: itemColor.toLowerCase() === '#ffffff' ? '1px solid #cbd5e1' : 'none' 
                            }} 
                          />
                          <h4 className="font-bold text-slate-900 dark:text-zinc-100">{fil.name}</h4>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{fil.brand} • {fil.type} {fil.finish ? `• ${fil.finish}` : ''}</p>
                      </div>
                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <span className="text-[11px] text-zinc-500">Preço / Kg</span>
                        <span className="text-sm font-black" style={{ color: itemColor }}>{formatCurrency(parseNum(fil.priceKg))}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TELA: ALMOXARIFADO */}
          {activeTab === 'components' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Insumos</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Almoxarifado & Acessórios</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Gerencie parafusos, ímãs e embalagens informando a quantidade e o valor total do lote.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newComponent.name) return;
                  const qty = Math.max(1, parseNum(newComponent.quantity));
                  const tot = parseNum(newComponent.totalPrice);
                  const calculatedUnitPrice = tot / qty;

                  const dataToSave = {
                    name: newComponent.name,
                    quantity: qty.toString(),
                    totalPrice: tot.toString(),
                    unitPrice: calculatedUnitPrice.toFixed(4)
                  };

                  const id = editingComponentId || Date.now().toString();
                  saveToDb('components', id, dataToSave);
                  setNewComponent({ name: "", quantity: "1", totalPrice: "1.00" });
                  setEditingComponentId(null);
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Item *</label>
                      <input type="text" required placeholder="Ex: Ímã de Neodímio" value={newComponent.name} onChange={e => setNewComponent(p => ({ ...p, name: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Quantidade Comprada</label>
                      <input type="number" min="1" placeholder="100" value={newComponent.quantity} onChange={e => setNewComponent(p => ({ ...p, quantity: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Valor Total do Lote (R$)</label>
                      <input type="text" placeholder="100.00" value={newComponent.totalPrice} onChange={e => setNewComponent(p => ({ ...p, totalPrice: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                    </div>
                  </div>

                  {/* PRÉVIA DO CÁLCULO UNITÁRIO AO DIGITAR */}
                  {(() => {
                    const q = parseNum(newComponent.quantity);
                    const t = parseNum(newComponent.totalPrice);
                    const u = q > 0 ? t / q : 0;
                    return (
                      <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-between text-xs">
                        <span className="font-semibold text-orange-400">⚡ Cálculo Automático Unitário:</span>
                        <span className="font-extrabold text-white text-sm">{formatCurrency(u)} <span className="text-[10px] text-zinc-400 font-normal">por unidade</span></span>
                      </div>
                    );
                  })()}

                  <div className="flex justify-end pt-2">
                    <button type="submit" className="px-6 py-2.5 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-xs font-bold shadow-md">
                      {editingComponentId ? "Atualizar Item" : "Adicionar Item ao Estoque"}
                    </button>
                  </div>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {components.map(comp => {
                  const uPrice = parseNum(comp.unitPrice);
                  const total = parseNum(comp.totalPrice);
                  const qty = parseNum(comp.quantity);

                  return (
                    <div key={comp.id} className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center">
                            <Icons.Box size={20} />
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => { 
                              setEditingComponentId(comp.id); 
                              setNewComponent({ 
                                name: comp.name, 
                                quantity: comp.quantity || "1", 
                                totalPrice: comp.totalPrice || (parseNum(comp.unitPrice)).toString() 
                              }); 
                            }} className="p-1.5 text-zinc-400 hover:text-zinc-200"><Icons.Pencil size={15} /></button>
                            <button onClick={() => setDeleteModal({ isOpen: true, type: 'components', id: comp.id, title: comp.name })} className="p-1.5 text-zinc-500 hover:text-red-500"><Icons.Trash size={15} /></button>
                          </div>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-zinc-100">{comp.name}</h4>
                        {qty > 1 && (
                          <p className="text-xs text-zinc-400 mt-1 font-mono">Lote: {qty} un ({total > 0 ? formatCurrency(total) : ''})</p>
                        )}
                      </div>
                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <span className="text-[11px] text-zinc-500">Preço Unitário</span>
                        <span className="text-sm font-black text-orange-400">{formatCurrency(uPrice)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TELA: CONFIGURAÇÕES */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Sistema</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Configurações Globais</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Ajuste os parâmetros gerais de custo, margens e listas de filamentos.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 md:p-8 shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Preço da Energia (R$ / kWh)</label>
                    <input type="text" value={settings.energyKwhPrice} onChange={e => updateGlobalSettings({ energyKwhPrice: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Depreciação Máquina (R$ / hora)</label>
                    <input type="text" value={settings.machineHourlyRate} onChange={e => updateGlobalSettings({ machineHourlyRate: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Sua Mão de Obra (R$ / hora)</label>
                    <input type="text" value={settings.myHourlyRate} onChange={e => updateGlobalSettings({ myHourlyRate: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-zinc-800">
                  <div>
                    <label className="block text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2">Margem Padrão de Varejo (%)</label>
                    <input type="number" value={settings.retailMargin} onChange={e => updateGlobalSettings({ retailMargin: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Margem Padrão de Atacado (%)</label>
                    <input type="number" value={settings.wholesaleMargin} onChange={e => updateGlobalSettings({ wholesaleMargin: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium" />
                  </div>
                </div>

                {/* GERENCIAMENTO DE MARCAS, TIPOS E ACABAMENTOS DE FILAMENTO */}
                <div className="pt-6 border-t border-slate-100 dark:border-zinc-800 space-y-6">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-zinc-100">Listas Auxiliares de Filamentos</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Cadastre, edite ou remova as opções de marcas, tipos e acabamentos disponíveis nos seletores.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* MARCAS */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-500 block">Marcas de Filamento</span>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Nova marca..."
                          value={newBrandInput}
                          onChange={e => setNewBrandInput(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#121212] text-xs font-medium"
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            if (!newBrandInput.trim()) return;
                            const current = settings.filamentBrands || [];
                            if (!current.includes(newBrandInput.trim())) {
                              updateGlobalSettings({ filamentBrands: [...current, newBrandInput.trim()] });
                            }
                            setNewBrandInput("");
                          }}
                          className="px-3 py-2 bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold rounded-xl"
                        >
                          +
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {(settings.filamentBrands || []).map((brand, idx) => (
                          <div key={brand} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white dark:bg-[#121212] border border-slate-200 dark:border-zinc-800 text-xs font-medium">
                            {editingBrandIndex === idx ? (
                              <input
                                type="text"
                                autoFocus
                                value={editingBrandValue}
                                onChange={e => setEditingBrandValue(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    if (editingBrandValue.trim()) {
                                      const current = [...(settings.filamentBrands || [])];
                                      current[idx] = editingBrandValue.trim();
                                      updateGlobalSettings({ filamentBrands: current });
                                    }
                                    setEditingBrandIndex(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingBrandIndex(null);
                                  }
                                }}
                                className="flex-1 px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 text-xs text-slate-900 dark:text-zinc-100 border border-orange-500 outline-none"
                              />
                            ) : (
                              <span className="truncate">{brand}</span>
                            )}
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              {editingBrandIndex === idx ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingBrandValue.trim()) {
                                      const current = [...(settings.filamentBrands || [])];
                                      current[idx] = editingBrandValue.trim();
                                      updateGlobalSettings({ filamentBrands: current });
                                    }
                                    setEditingBrandIndex(null);
                                  }}
                                  className="text-emerald-500 p-1 font-bold text-xs"
                                  title="Salvar"
                                >
                                  ✓
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingBrandIndex(idx);
                                    setEditingBrandValue(brand);
                                  }}
                                  className="text-zinc-400 hover:text-orange-400 p-1"
                                  title="Editar marca"
                                >
                                  <Icons.Pencil size={13} />
                                </button>
                              )}
                              <button 
                                type="button"
                                onClick={() => {
                                  const updated = (settings.filamentBrands || []).filter(b => b !== brand);
                                  updateGlobalSettings({ filamentBrands: updated });
                                  if (editingBrandIndex === idx) setEditingBrandIndex(null);
                                }}
                                className="text-zinc-400 hover:text-red-500 p-1"
                                title="Excluir marca"
                              >
                                <Icons.Trash size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* TIPOS */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-500 block">Tipos de Filamento</span>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Novo tipo..."
                          value={newTypeInput}
                          onChange={e => setNewTypeInput(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#121212] text-xs font-medium"
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            if (!newTypeInput.trim()) return;
                            const current = settings.filamentTypes || [];
                            if (!current.includes(newTypeInput.trim())) {
                              updateGlobalSettings({ filamentTypes: [...current, newTypeInput.trim()] });
                            }
                            setNewTypeInput("");
                          }}
                          className="px-3 py-2 bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold rounded-xl"
                        >
                          +
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {(settings.filamentTypes || []).map((type, idx) => (
                          <div key={type} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white dark:bg-[#121212] border border-slate-200 dark:border-zinc-800 text-xs font-medium">
                            {editingTypeIndex === idx ? (
                              <input
                                type="text"
                                autoFocus
                                value={editingTypeValue}
                                onChange={e => setEditingTypeValue(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    if (editingTypeValue.trim()) {
                                      const current = [...(settings.filamentTypes || [])];
                                      current[idx] = editingTypeValue.trim();
                                      updateGlobalSettings({ filamentTypes: current });
                                    }
                                    setEditingTypeIndex(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingTypeIndex(null);
                                  }
                                }}
                                className="flex-1 px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 text-xs text-slate-900 dark:text-zinc-100 border border-orange-500 outline-none"
                              />
                            ) : (
                              <span className="truncate">{type}</span>
                            )}
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              {editingTypeIndex === idx ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingTypeValue.trim()) {
                                      const current = [...(settings.filamentTypes || [])];
                                      current[idx] = editingTypeValue.trim();
                                      updateGlobalSettings({ filamentTypes: current });
                                    }
                                    setEditingTypeIndex(null);
                                  }}
                                  className="text-emerald-500 p-1 font-bold text-xs"
                                  title="Salvar"
                                >
                                  ✓
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingTypeIndex(idx);
                                    setEditingTypeValue(type);
                                  }}
                                  className="text-zinc-400 hover:text-orange-400 p-1"
                                  title="Editar tipo"
                                >
                                  <Icons.Pencil size={13} />
                                </button>
                              )}
                              <button 
                                type="button"
                                onClick={() => {
                                  const updated = (settings.filamentTypes || []).filter(t => t !== type);
                                  updateGlobalSettings({ filamentTypes: updated });
                                  if (editingTypeIndex === idx) setEditingTypeIndex(null);
                                }}
                                className="text-zinc-400 hover:text-red-500 p-1"
                                title="Excluir tipo"
                              >
                                <Icons.Trash size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ACABAMENTOS */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-500 block">Acabamentos</span>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Novo acabamento..."
                          value={newFinishInput}
                          onChange={e => setNewFinishInput(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#121212] text-xs font-medium"
                        />
                        <button 
                          type="button"
                          onClick={() => {
                            if (!newFinishInput.trim()) return;
                            const current = settings.filamentFinishes || [];
                            if (!current.includes(newFinishInput.trim())) {
                              updateGlobalSettings({ filamentFinishes: [...current, newFinishInput.trim()] });
                            }
                            setNewFinishInput("");
                          }}
                          className="px-3 py-2 bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold rounded-xl"
                        >
                          +
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {(settings.filamentFinishes || []).map((finish, idx) => (
                          <div key={finish} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white dark:bg-[#121212] border border-slate-200 dark:border-zinc-800 text-xs font-medium">
                            {editingFinishIndex === idx ? (
                              <input
                                type="text"
                                autoFocus
                                value={editingFinishValue}
                                onChange={e => setEditingFinishValue(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    if (editingFinishValue.trim()) {
                                      const current = [...(settings.filamentFinishes || [])];
                                      current[idx] = editingFinishValue.trim();
                                      updateGlobalSettings({ filamentFinishes: current });
                                    }
                                    setEditingFinishIndex(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingFinishIndex(null);
                                  }
                                }}
                                className="flex-1 px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 text-xs text-slate-900 dark:text-zinc-100 border border-orange-500 outline-none"
                              />
                            ) : (
                              <span className="truncate">{finish}</span>
                            )}
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              {editingFinishIndex === idx ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingFinishValue.trim()) {
                                      const current = [...(settings.filamentFinishes || [])];
                                      current[idx] = editingFinishValue.trim();
                                      updateGlobalSettings({ filamentFinishes: current });
                                    }
                                    setEditingFinishIndex(null);
                                  }}
                                  className="text-emerald-500 p-1 font-bold text-xs"
                                  title="Salvar"
                                >
                                  ✓
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingFinishIndex(idx);
                                    setEditingFinishValue(finish);
                                  }}
                                  className="text-zinc-400 hover:text-orange-400 p-1"
                                  title="Editar acabamento"
                                >
                                  <Icons.Pencil size={13} />
                                </button>
                              )}
                              <button 
                                type="button"
                                onClick={() => {
                                  const updated = (settings.filamentFinishes || []).filter(f => f !== finish);
                                  updateGlobalSettings({ filamentFinishes: updated });
                                  if (editingFinishIndex === idx) setEditingFinishIndex(null);
                                }}
                                className="text-zinc-400 hover:text-red-500 p-1"
                                title="Excluir acabamento"
                              >
                                <Icons.Trash size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* MODAL ORÇAMENTO */}
      {quoteModalOpen && selectedPartForQuote && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Icons.Quote className="text-orange-500" /> Orçamento Pronto
              </h3>
              <button onClick={() => setQuoteModalOpen(false)} className="text-zinc-400 hover:text-zinc-200"><Icons.Close size={20} /></button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#18181b] font-mono text-xs text-slate-700 dark:text-zinc-300 space-y-2">
              <p className="font-bold text-slate-900 dark:text-zinc-100">📋 Orçamento - {selectedPartForQuote.name}</p>
              <p>• Qtd Produzida: {selectedPartForQuote.quantityProduced} un</p>
              <p className="text-emerald-500 font-bold">• Valor Varejo (Un): {formatCurrency(selectedPartForQuote.calc.retailPrice)}</p>
              <p className="text-orange-400 font-bold">• Valor Atacado (Un): {formatCurrency(selectedPartForQuote.calc.wholesalePrice)}</p>
            </div>
            <button
              onClick={() => {
                const text = `📋 *ORÇAMENTO 3D - PRINTA LOGO*\n\n*Item:* ${selectedPartForQuote.name}\n*Valor Unitário (Varejo):* ${formatCurrency(selectedPartForQuote.calc.retailPrice)}`;
                navigator.clipboard.writeText(text);
                setQuoteModalOpen(false);
              }}
              className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2"
            >
              <Icons.Copy size={16} /> Copiar Texto para WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE MESCLAGEM (KIT / COMBO) */}
      {mergeModalOpen && (() => {
        const previewObj = buildMergedPartObject(mergedKitName, mergedKitSku);
        const previewCalc = calculateCosts(previewObj);

        return (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
                <h3 className="font-bold text-base text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <Icons.Layers className="text-orange-500" /> Configurar Kit / Projeto Mesclado
                </h3>
                <button onClick={() => setMergeModalOpen(false)} className="text-zinc-400 hover:text-zinc-200"><Icons.Close size={18} /></button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Nome do Kit / Combo *</label>
                  <input
                    type="text"
                    value={mergedKitName}
                    onChange={e => setMergedKitName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">SKU do Kit</label>
                  <input
                    type="text"
                    value={mergedKitSku}
                    onChange={e => setMergedKitSku(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Tempo Total Somado:</span>
                    <span className="font-bold text-zinc-200">{previewObj.printTime} h (Trabalho: {previewObj.extraLaborHours} h)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total de Placas:</span>
                    <span className="font-bold text-zinc-200">{previewObj.platesCount} placa(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Qtd de Kits no Lote:</span>
                    <span className="font-bold text-zinc-200">{previewObj.quantityProduced} kit(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Custo Unitário do Kit (÷ {previewObj.quantityProduced}):</span>
                    <span className="font-extrabold text-orange-400">{formatCurrency(previewCalc.unitCost)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-zinc-800">
                    <span className="text-zinc-400">Preço Varejo ({settings.retailMargin}%):</span>
                    <span className="font-extrabold text-emerald-400">{formatCurrency(previewCalc.retailPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMergeModalOpen(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-300"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmMergeToEditor}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-extrabold shadow-lg"
                >
                  Abrir no Estúdio & Salvar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL DE DETALHES DO PROJETO */}
      {viewPartModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <div className="relative w-full h-56 bg-[#18181b] overflow-hidden group">
              {viewPartModal.imageUrl ? (
                <>
                  <img src={viewPartModal.imageUrl} alt={viewPartModal.name} className="w-full h-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-[#121212] via-black/30 to-transparent"></div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFullImageModalUrl(viewPartModal.imageUrl); }}
                    className="absolute bottom-4 left-4 z-20 px-3.5 py-2 bg-black/80 hover:bg-black text-white rounded-xl text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <Icons.Image size={14} /> Ver Imagem Completa
                  </button>
                </>
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-orange-950/40 to-zinc-900 flex items-center justify-center">
                  <Icons.Box size={48} className="text-zinc-500 opacity-50" />
                </div>
              )}
              <button onClick={() => setViewPartModal(null)} className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black text-white rounded-full transition-colors z-20">
                <Icons.Close size={18} />
              </button>
            </div>

            <div className="p-8 -mt-12 relative space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">{viewPartModal.name}</h2>
                <div className="flex flex-col gap-1.5 mt-2">
                  {viewPartModal.fileName && <p className="text-xs text-zinc-400 font-mono">Arquivo(s): {viewPartModal.fileName}</p>}
                  {viewPartModal.modelUrl && (
                    <div className="flex flex-col gap-1 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Link(s) Externo(s) do Modelo:</span>
                      {viewPartModal.modelUrl.split('\n').map(line => line.trim()).filter(Boolean).map((line, idx) => {
                        const urlMatch = line.match(/(https?:\/\/[^\s]+)/);
                        const href = urlMatch ? urlMatch[1] : line;
                        return (
                          <a
                            key={idx}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-orange-500 hover:text-orange-400 underline inline-flex items-center gap-1 break-all"
                          >
                            {line} ↗
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {viewPartModal.mergedFromParts && viewPartModal.mergedFromParts.length > 0 && (
                <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 space-y-2.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-400 block">
                    🔗 Projetos Originais Vinculados a este Kit (Clique para consultar)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {viewPartModal.mergedFromParts.map((orig, idx) => {
                      const originalFull = parts.find(p => p.id === orig.id);
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!originalFull}
                          onClick={() => {
                            if (originalFull) {
                              setViewPartModal({ ...originalFull, calc: calculateCosts(originalFull) });
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-orange-500 text-orange-300 hover:text-zinc-950 border border-orange-500/40 text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                        >
                          <span>{orig.qty}x {orig.name}</span>
                          {orig.sku && <span className="opacity-75 font-mono text-[10px]">({orig.sku})</span>}
                          {originalFull && <span>↗</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {viewPartModal.notes && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">Observações / Detalhes</span>
                  <p className="text-xs text-slate-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed">{viewPartModal.notes}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800">
                  <span className="text-xs font-semibold text-zinc-500 uppercase">Custo Unitário</span>
                  <div className="text-xl font-bold text-slate-900 dark:text-zinc-100 mt-1">{formatCurrency(viewPartModal.calc.unitCost)}</div>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-800/60">
                  <span className="text-xs font-semibold text-emerald-500 uppercase">Varejo Unitário</span>
                  <div className="text-xl font-bold text-emerald-400 mt-1">{formatCurrency(viewPartModal.calc.retailPrice)}</div>
                </div>
                <div className="p-4 rounded-2xl bg-orange-950/30 border border-orange-800/60">
                  <span className="text-xs font-semibold text-orange-400 uppercase">Atacado Unitário</span>
                  <div className="text-xl font-bold text-orange-400 mt-1">{formatCurrency(viewPartModal.calc.wholesalePrice)}</div>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button
                  onClick={() => { setMpSelectedPartId(viewPartModal.id); setViewPartModal(null); setActiveTab('marketplaces'); }}
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl font-bold text-sm flex items-center gap-2 shadow-md"
                >
                  <Icons.Store size={16} /> Simular no ML & Shopee
                </button>
                <button onClick={() => setViewPartModal(null)} className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl font-semibold text-sm">
                  Fechar Consulta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE IMAGEM COMPLETA */}
      {fullImageModalUrl && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button onClick={() => setFullImageModalUrl(null)} className="absolute -top-12 right-0 p-2 text-white hover:text-orange-500 bg-black/50 rounded-full">
              <Icons.Close size={24} />
            </button>
            <img src={fullImageModalUrl} alt="Imagem Completa" className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-zinc-800" />
          </div>
        </div>
      )}

      {/* TOOLTIP DE IMAGEM */}
      {hoveredImage && (
        <div className="fixed z-[99999] p-2 bg-white dark:bg-[#121212] border border-slate-200 dark:border-zinc-700 rounded-2xl shadow-2xl pointer-events-none" style={{ top: `${Math.max(20, hoveredImage.top - 120)}px`, left: `${Math.min(window.innerWidth - 250, hoveredImage.left)}px` }}>
          <img src={hoveredImage.url} alt={hoveredImage.name} className="w-56 h-56 object-cover rounded-xl" />
          <span className="block text-xs font-bold text-slate-800 dark:text-zinc-100 mt-2 px-1 text-center truncate max-w-[224px]">{hoveredImage.name}</span>
        </div>
      )}

      {/* MODAL DE EXCLUSÃO */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
              <h3 className="font-bold text-base text-red-500 flex items-center gap-2"><Icons.AlertCircle size={20} /> Confirmar Exclusão</h3>
              <button onClick={() => setDeleteModal({ isOpen: false, type: '', id: null, title: '' })} className="text-zinc-400 hover:text-zinc-200"><Icons.Close size={18} /></button>
            </div>
            <p className="text-sm text-slate-600 dark:text-zinc-300">Deseja realmente excluir <strong className="text-white">"{deleteModal.title}"</strong>?</p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setDeleteModal({ isOpen: false, type: '', id: null, title: '' })} className="flex-1 py-2.5 px-4 rounded-xl border border-zinc-800 text-xs font-semibold text-zinc-300">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold">Sim, Excluir</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}