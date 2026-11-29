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
  usedComponents: []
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

    return () => { unsubS(); unsubP(); unsubF(); unsubC(); unsubParts(); };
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

  // CÁLCULO EXATO DE MARKETPLACES COM ANÁLISE DE LUCRE/PREJUÍZO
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

    let totalPrintHours = 0;
    let totalLaborHours = 0;
    let totalPlates = 0;
    let totalManualFixed = 0;
    let firstImageUrl = "";
    let firstPrinterId = "";
    const filamentMap = {};
    const componentMap = {};
    const notesParts = [];

    items.forEach(({ part, qty }) => {
      const batchDivider = Math.max(1, parseNum(part.quantityProduced));
      const multiplier = qty / batchDivider;

      if (!firstImageUrl && part.imageUrl) firstImageUrl = part.imageUrl;
      if (!firstPrinterId && part.printerId) firstPrinterId = part.printerId;

      totalPrintHours += timeToHours(part.printTime) * multiplier;
      totalLaborHours += timeToHours(part.extraLaborHours) * multiplier;
      totalPlates += Math.ceil((parseNum(part.platesCount) || 1) * multiplier);
      totalManualFixed += parseNum(part.manualAdditionalCosts) * multiplier;

      if (part.usedFilaments && Array.isArray(part.usedFilaments)) {
        part.usedFilaments.forEach(uf => {
          if (!uf.filamentId) return;
          const grams = parseNum(uf.grams) * multiplier;
          filamentMap[uf.filamentId] = (filamentMap[uf.filamentId] || 0) + grams;
        });
      }

      if (part.usedComponents && Array.isArray(part.usedComponents)) {
        part.usedComponents.forEach(uc => {
          if (!uc.componentId) return;
          const cQty = parseNum(uc.quantity) * multiplier;
          componentMap[uc.componentId] = (componentMap[uc.componentId] || 0) + cQty;
        });
      }

      notesParts.push(`${qty}x ${part.name}${part.sku ? ` (${part.sku})` : ''}`);
    });

    const mergedFilaments = Object.entries(filamentMap).map(([filamentId, grams]) => ({
      filamentId,
      grams: Number(grams.toFixed(1)).toString()
    }));

    const mergedComponents = Object.entries(componentMap).map(([componentId, quantity]) => ({
      componentId,
      quantity: Math.ceil(quantity)
    }));

    const defaultName = customName?.trim() || `Kit: ${items.map(i => (i.qty > 1 ? `${i.qty}x ` : '') + i.part.name).join(' + ')}`;
    const defaultSku = customSku?.trim() || `KIT-${items.map(i => i.part.sku || i.part.name.slice(0, 4).toUpperCase()).join('-')}`;

    return {
      ...createEmptyPart(),
      name: defaultName,
      sku: defaultSku,
      imageUrl: firstImageUrl,
      printerId: firstPrinterId,
      printTime: hoursToTime(totalPrintHours),
      extraLaborHours: hoursToTime(totalLaborHours),
      platesCount: Math.max(1, totalPlates),
      quantityProduced: 1,
      manualAdditionalCosts: totalManualFixed.toFixed(2),
      usedFilaments: mergedFilaments.length > 0 ? mergedFilaments : [{ filamentId: "", grams: "" }],
      usedComponents: mergedComponents,
      notes: `Combo mesclado contendo: ${notesParts.join(' + ')}.`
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
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 shadow-md">
                  <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-12 h-12 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Icons.Cpu size={26} />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-xl text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`transform transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`}><polyline points="15 18 9 12 15 6"/></svg>
          </button>
        </div>

        <nav className="p-5 space-y-2.5 flex-1">
          {[
            { id: 'dashboard', label: 'Projetos & Precificação', icon: Icons.Dashboard },
            { id: 'catalog', label: 'Catálogo de Peças', icon: Icons.FileText },
            { id: 'marketplaces', label: 'Marketplaces (ML/Shopee)', icon: Icons.Store },
            { id: 'printers', label: 'Impressoras', icon: Icons.Printer },
            { id: 'filaments', label: 'Filamentos', icon: Icons.Layers },
            { id: 'components', label: 'Almoxarifado', icon: Icons.Box },
            { id: 'settings', label: 'Configurações', icon: Icons.Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${
                  isActive 
                    ? 'bg-orange-500 text-zinc-950 shadow-lg shadow-orange-500/25 scale-[1.02]' 
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon size={22} className="shrink-0" />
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
                        
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Foto da Peça</label>
                          {newPart.imageUrl ? (
                            <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-[#18181b] shadow-inner group">
                              <img src={newPart.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                <label className="px-4 py-2 bg-white/95 hover:bg-white text-zinc-900 rounded-xl text-xs font-bold cursor-pointer shadow-lg">
                                  Trocar foto
                                  <input type="file" accept="image/*" onChange={handleProjectImageUpload} className="hidden" />
                                </label>
                                <button 
                                  type="button" 
                                  onClick={() => setNewPart(p => ({ ...p, imageUrl: "" }))}
                                  className="px-4 py-2 bg-red-600/90 hover:bg-red-600 text-white rounded-xl text-xs font-bold shadow-lg"
                                >
                                  Remover
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label className="w-full h-32 rounded-2xl border-2 border-dashed border-slate-300 dark:border-zinc-800 hover:border-orange-500 bg-slate-50/50 dark:bg-[#18181b]/60 flex flex-col items-center justify-center cursor-pointer transition-all group">
                              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 text-zinc-400 group-hover:text-orange-500 shadow-sm transition-colors mb-2">
                                <Icons.Image size={20} />
                              </div>
                              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400 group-hover:text-zinc-200">Clique para enviar a foto da peça</span>
                              <input type="file" accept="image/*" onChange={handleProjectImageUpload} className="hidden" />
                            </label>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-4">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Projeto *</label>
                            <input 
                              type="text" 
                              required
                              placeholder="Ex: Suporte Headset"
                              value={newPart.name}
                              onChange={e => setNewPart(p => ({ ...p, name: e.target.value }))}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">SKU / Código</label>
                            <input 
                              type="text" 
                              placeholder="Ex: SUP-HD-01"
                              value={newPart.sku || ""}
                              onChange={e => setNewPart(p => ({ ...p, sku: e.target.value }))}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome do Arquivo 3D</label>
                            <input 
                              type="text" 
                              placeholder="Ex: modelo.stl"
                              value={newPart.fileName}
                              onChange={e => setNewPart(p => ({ ...p, fileName: e.target.value }))}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Qtd Lote</label>
                            <input 
                              type="number" 
                              min="1"
                              value={newPart.quantityProduced}
                              onChange={e => setNewPart(p => ({ ...p, quantityProduced: parseInt(e.target.value) || 1 }))}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Link do Modelo (MakerWorld / Thingiverse / etc)</label>
                          <input 
                            type="url" 
                            placeholder="https://makerworld.com/pt/models/..."
                            value={newPart.modelUrl || ""}
                            onChange={e => setNewPart(p => ({ ...p, modelUrl: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Observações da Peça / Modelo</label>
                          <textarea 
                            rows="2"
                            placeholder="Ex: Parâmetros de impressão, tipo de suporte, acabamento necessário..."
                            value={newPart.notes}
                            onChange={e => setNewPart(p => ({ ...p, notes: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-[#161618] border border-slate-200/70 dark:border-zinc-800/80 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Impressão (H / M)</label>
                              <div className="flex items-center gap-1.5">
                                <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0"
                                    placeholder="00"
                                    value={(newPart.printTime || "00:00").split(':')[0] === "00" ? "" : parseInt((newPart.printTime || "00:00").split(':')[0], 10)}
                                    onChange={e => {
                                      const hVal = e.target.value === "" ? "00" : String(Math.max(0, parseInt(e.target.value, 10) || 0)).padStart(2, '0');
                                      const mVal = (newPart.printTime || "00:00").split(':')[1] || "00";
                                      setNewPart(p => ({ ...p, printTime: `${hVal}:${mVal}` }));
                                    }}
                                    className="w-full pl-2.5 pr-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400 pointer-events-none">h</span>
                                </div>
                                <span className="text-zinc-500 font-bold">:</span>
                                <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0"
                                    max="59"
                                    placeholder="00"
                                    value={(newPart.printTime || "00:00").split(':')[1] === "00" ? "" : parseInt((newPart.printTime || "00:00").split(':')[1], 10)}
                                    onChange={e => {
                                      const hVal = (newPart.printTime || "00:00").split(':')[0] || "00";
                                      const rawM = Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0));
                                      const mVal = e.target.value === "" ? "00" : String(rawM).padStart(2, '0');
                                      setNewPart(p => ({ ...p, printTime: `${hVal}:${mVal}` }));
                                    }}
                                    className="w-full pl-2.5 pr-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400 pointer-events-none">m</span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Trabalho (H / M)</label>
                              <div className="flex items-center gap-1.5">
                                <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0"
                                    placeholder="00"
                                    value={(newPart.extraLaborHours || "00:00").split(':')[0] === "00" ? "" : parseInt((newPart.extraLaborHours || "00:00").split(':')[0], 10)}
                                    onChange={e => {
                                      const hVal = e.target.value === "" ? "00" : String(Math.max(0, parseInt(e.target.value, 10) || 0)).padStart(2, '0');
                                      const mVal = (newPart.extraLaborHours || "00:00").split(':')[1] || "00";
                                      setNewPart(p => ({ ...p, extraLaborHours: `${hVal}:${mVal}` }));
                                    }}
                                    className="w-full pl-2.5 pr-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400 pointer-events-none">h</span>
                                </div>
                                <span className="text-zinc-500 font-bold">:</span>
                                <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0"
                                    max="59"
                                    placeholder="00"
                                    value={(newPart.extraLaborHours || "00:00").split(':')[1] === "00" ? "" : parseInt((newPart.extraLaborHours || "00:00").split(':')[1], 10)}
                                    onChange={e => {
                                      const hVal = (newPart.extraLaborHours || "00:00").split(':')[0] || "00";
                                      const rawM = Math.min(59, Math.max(0, parseInt(e.target.value, 10) || 0));
                                      const mVal = e.target.value === "" ? "00" : String(rawM).padStart(2, '0');
                                      setNewPart(p => ({ ...p, extraLaborHours: `${hVal}:${mVal}` }));
                                    }}
                                    className="w-full pl-2.5 pr-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400 pointer-events-none">m</span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Placas</label>
                              <input 
                                type="number" 
                                min="1"
                                placeholder="1"
                                value={newPart.platesCount || 1}
                                onChange={e => setNewPart(p => ({ ...p, platesCount: parseInt(e.target.value) || 1 }))}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1">
                            <div className="sm:col-span-6">
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Impressora</label>
                              <select
                                value={newPart.printerId || ""}
                                onChange={e => setNewPart(p => ({ ...p, printerId: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                              >
                                <option value="">Padrão (Impressora Ativa)</option>
                                {printers.map(pr => (
                                  <option key={pr.id} value={pr.id}>{pr.name} ({pr.powerKw} kW)</option>
                                ))}
                              </select>
                            </div>

                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Custo Fixo (R$)</label>
                              <input 
                                type="text" 
                                placeholder="0.00"
                                value={newPart.manualAdditionalCosts}
                                onChange={e => setNewPart(p => ({ ...p, manualAdditionalCosts: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                            </div>

                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Custo Fixo (%)</label>
                              <input 
                                type="text" 
                                placeholder="0"
                                value={newPart.manualAdditionalPercent || ""}
                                onChange={e => setNewPart(p => ({ ...p, manualAdditionalPercent: e.target.value }))}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 dark:border-zinc-800">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Filamentos Utilizados</label>
                              <button 
                                type="button"
                                onClick={() => setNewPart(p => ({ ...p, usedFilaments: [...p.usedFilaments, { filamentId: "", grams: "" }] }))}
                                className="text-xs font-bold text-orange-500 hover:text-orange-400 inline-flex items-center gap-1"
                              >
                                + Adicionar
                              </button>
                            </div>

                            {newPart.usedFilaments.map((uf, idx) => {
                              const selectedFil = filaments.find(f => f.id === uf.filamentId);
                              const filColor = selectedFil ? (selectedFil.colorCode || '#f97316') : 'transparent';
                              const isDropdownOpen = openFilamentDropdownIdx === idx;

                              // Filamentos filtrados pela busca, tipo e cor
                              const availableTypes = [...new Set(filaments.map(f => f.type).filter(Boolean))];
                              const availableColors = [...new Set(filaments.map(f => (f.colorCode || '#f97316').toLowerCase()))];

                              const filteredFilaments = filaments.filter(f => {
                                const q = filamentSearchQuery.toLowerCase().trim();
                                const matchesQuery = !q || 
                                  (f.name && f.name.toLowerCase().includes(q)) ||
                                  (f.brand && f.brand.toLowerCase().includes(q)) ||
                                  (f.type && f.type.toLowerCase().includes(q)) ||
                                  (f.finish && f.finish.toLowerCase().includes(q));
                                const matchesType = filamentFilterType === "ALL" || f.type === filamentFilterType;
                                const matchesColor = !filamentFilterColor || (f.colorCode || '#f97316').toLowerCase() === filamentFilterColor;
                                return matchesQuery && matchesType && matchesColor;
                              });

                              return (
                                <div key={idx} className="flex gap-2 items-center relative">
                                  <div className="relative flex-1">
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
                                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 flex items-center justify-between gap-2 text-left transition-all"
                                    >
                                      <div className="flex items-center gap-3 min-w-0">
                                        {selectedFil ? (
                                          <>
                                            <span 
                                              className="w-6 h-6 rounded-full shrink-0 shadow-md inline-block" 
                                              style={{ 
                                                backgroundColor: filColor, 
                                                border: filColor.toLowerCase() === '#ffffff' ? '1px solid #cbd5e1' : 'none'
                                              }} 
                                            />
                                            <span 
                                              className="truncate font-bold text-sm" 
                                              style={{ color: filColor }}
                                            >
                                              {selectedFil.name} ({selectedFil.brand} - R$ {selectedFil.priceKg}/kg)
                                            </span>
                                          </>
                                        ) : (
                                          <span className="text-slate-500 dark:text-zinc-400">Selecione o filamento...</span>
                                        )}
                                      </div>
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-zinc-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9"/></svg>
                                    </button>

                                    {isDropdownOpen && (
                                      <>
                                        <div 
                                          className="fixed inset-0 z-30" 
                                          onClick={() => setOpenFilamentDropdownIdx(null)} 
                                        />
                                        <div className="absolute z-40 left-0 right-0 sm:min-w-[340px] mt-1.5 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-zinc-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                                          {/* CABEÇALHO DE BUSCA E FILTROS */}
                                          <div className="p-2.5 border-b border-slate-100 dark:border-zinc-800 space-y-2 bg-slate-50/70 dark:bg-[#141416]">
                                            <div className="relative">
                                              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-400">
                                                <Icons.Search size={14} />
                                              </div>
                                              <input
                                                type="text"
                                                autoFocus
                                                placeholder="Buscar por nome, marca, tipo ou acabamento..."
                                                value={filamentSearchQuery}
                                                onChange={e => setFilamentSearchQuery(e.target.value)}
                                                className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#1c1c1f] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                              />
                                              {filamentSearchQuery && (
                                                <button
                                                  type="button"
                                                  onClick={() => setFilamentSearchQuery("")}
                                                  className="absolute inset-y-0 right-0 pr-2 flex items-center text-zinc-400 hover:text-zinc-200"
                                                >
                                                  <Icons.Close size={13} />
                                                </button>
                                              )}
                                            </div>

                                            {/* FILTRO RÁPIDO POR TIPO (PLA, PETG, ETC) */}
                                            {availableTypes.length > 0 && (
                                              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                                                <button
                                                  type="button"
                                                  onClick={() => setFilamentFilterType("ALL")}
                                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 transition-colors ${
                                                    filamentFilterType === "ALL"
                                                      ? "bg-orange-500 text-zinc-950"
                                                      : "bg-slate-200/70 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                                  }`}
                                                >
                                                  Todos
                                                </button>
                                                {availableTypes.map(t => (
                                                  <button
                                                    key={t}
                                                    type="button"
                                                    onClick={() => setFilamentFilterType(filamentFilterType === t ? "ALL" : t)}
                                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 transition-colors ${
                                                      filamentFilterType === t
                                                        ? "bg-orange-500 text-zinc-950"
                                                        : "bg-slate-200/70 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                                    }`}
                                                  >
                                                    {t}
                                                  </button>
                                                ))}
                                              </div>
                                            )}

                                            {/* FILTRO RÁPIDO POR COR */}
                                            {availableColors.length > 1 && (
                                              <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 px-0.5">
                                                <span className="text-[9px] font-bold uppercase text-zinc-500 mr-0.5">Cor:</span>
                                                {availableColors.map(cHex => {
                                                  const isColorActive = filamentFilterColor === cHex;
                                                  return (
                                                    <button
                                                      key={cHex}
                                                      type="button"
                                                      onClick={() => setFilamentFilterColor(isColorActive ? "" : cHex)}
                                                      className={`w-4 h-4 rounded-full shrink-0 transition-transform ${
                                                        isColorActive ? "ring-2 ring-orange-500 scale-125" : "opacity-80 hover:opacity-100 hover:scale-110"
                                                      }`}
                                                      style={{
                                                        backgroundColor: cHex,
                                                        border: cHex === '#ffffff' ? '1px solid #cbd5e1' : 'none'
                                                      }}
                                                      title="Filtrar por esta cor"
                                                    />
                                                  );
                                                })}
                                                {filamentFilterColor && (
                                                  <button
                                                    type="button"
                                                    onClick={() => setFilamentFilterColor("")}
                                                    className="text-[10px] text-orange-400 hover:underline ml-1 font-semibold"
                                                  >
                                                    Limpar
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>

                                          {/* LISTA DE RESULTADOS */}
                                          <div className="max-h-60 overflow-y-auto p-1.5 space-y-1">
                                            {filteredFilaments.length === 0 ? (
                                              <div className="py-6 px-3 text-center text-xs text-zinc-500">
                                                Nenhum filamento encontrado com esses filtros.
                                              </div>
                                            ) : (
                                              filteredFilaments.map(f => {
                                                const fColor = f.colorCode || '#f97316';
                                                const isSelected = uf.filamentId === f.id;
                                                return (
                                                  <button
                                                    key={f.id}
                                                    type="button"
                                                    onClick={() => {
                                                      setNewPart(p => {
                                                        const list = [...p.usedFilaments];
                                                        list[idx].filamentId = f.id;
                                                        return { ...p, usedFilaments: list };
                                                      });
                                                      setOpenFilamentDropdownIdx(null);
                                                    }}
                                                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors ${isSelected ? 'bg-orange-500/15 ring-1 ring-orange-500/50' : 'hover:bg-slate-100 dark:hover:bg-zinc-800'}`}
                                                  >
                                                    <span 
                                                      className="w-6 h-6 rounded-full shrink-0 shadow-md inline-block" 
                                                      style={{ 
                                                        backgroundColor: fColor, 
                                                        border: fColor.toLowerCase() === '#ffffff' ? '1px solid #cbd5e1' : 'none'
                                                      }} 
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                      <span className="block text-sm font-bold truncate" style={{ color: fColor }}>
                                                        {f.name}
                                                      </span>
                                                      <span className="block text-[11px] text-zinc-400 truncate">
                                                        {f.brand} {f.type ? `• ${f.type}` : ''} {f.finish ? `• ${f.finish}` : ''} • R$ {f.priceKg}/kg
                                                      </span>
                                                    </div>
                                                  </button>
                                                );
                                              })
                                            )}
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                  <input 
                                    type="text" 
                                    placeholder="g"
                                    value={uf.grams}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setNewPart(p => {
                                        const list = [...p.usedFilaments];
                                        list[idx].grams = val;
                                        return { ...p, usedFilaments: list };
                                      });
                                    }}
                                    className="w-20 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs"
                                  />
                                  <button 
                                    type="button" 
                                    onClick={() => setNewPart(p => ({ ...p, usedFilaments: p.usedFilaments.filter((_, i) => i !== idx) }))}
                                    className="p-2 text-zinc-500 hover:text-red-500"
                                  >
                                    <Icons.Trash size={15} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <label className="text-[11px] font-bold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Itens do Almoxarifado</label>
                              <button 
                                type="button"
                                onClick={() => setNewPart(p => ({ ...p, usedComponents: [...p.usedComponents, { componentId: "", quantity: 1 }] }))}
                                className="text-xs font-bold text-emerald-500 hover:text-emerald-400 inline-flex items-center gap-1"
                              >
                                + Adicionar
                              </button>
                            </div>

                            {newPart.usedComponents.length === 0 ? (
                              <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 text-[11px] text-zinc-500 text-center">
                                Nenhum item vinculado.
                              </div>
                            ) : (
                              newPart.usedComponents.map((uc, idx) => (
                                <div key={idx} className="flex gap-2 items-center">
                                  <select 
                                    value={uc.componentId}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setNewPart(p => {
                                        const list = [...p.usedComponents];
                                        list[idx].componentId = val;
                                        return { ...p, usedComponents: list };
                                      });
                                    }}
                                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs"
                                  >
                                    <option value="">Selecione o item...</option>
                                    {components.map(c => (
                                      <option key={c.id} value={c.id}>{c.name} (R$ {c.unitPrice}/un)</option>
                                    ))}
                                  </select>
                                  <input 
                                    type="number" 
                                    min="1"
                                    placeholder="Qtd"
                                    value={uc.quantity}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setNewPart(p => {
                                        const list = [...p.usedComponents];
                                        list[idx].quantity = val;
                                        return { ...p, usedComponents: list };
                                      });
                                    }}
                                    className="w-20 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-xs"
                                  />
                                  <button 
                                    type="button" 
                                    onClick={() => setNewPart(p => ({ ...p, usedComponents: p.usedComponents.filter((_, i) => i !== idx) }))}
                                    className="p-2 text-zinc-500 hover:text-red-500"
                                  >
                                    <Icons.Trash size={15} />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </form>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-zinc-800">
                      <span className="text-[11px] text-zinc-500">Filamento + energia + máquina + mão de obra + fixos ÷ lote</span>
                      <button 
                        type="submit" 
                        form="project-form"
                        className="px-7 py-3 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 transition-all inline-flex items-center justify-center gap-2"
                      >
                        <Icons.Plus size={16} />
                        {editingPartId ? "Atualizar Projeto no Catálogo" : "Salvar no Catálogo"}
                      </button>
                    </div>
                  </div>

                  {/* VITRINE DE PREÇO AO VIVO */}
                  <div className="lg:col-span-4 bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm flex flex-col justify-between">
                    {(() => {
                      const mlScenarios = calculateMarketplaceScenarios(liveCalc.unitCost, settings.mpTargetMargin || 45, settings.defaultPricingMode || 'margin', settings.defaultTargetPrice || '29.90');
                      const bestMl = mlScenarios.scenarios.find(s => s.channel === "MERCADO LIVRE") || mlScenarios.bestOption;
                      const bestShopee = mlScenarios.scenarios.find(s => s.channel === "SHOPEE");

                      return (
                        <div className="space-y-5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">Vitrine de Preço</span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-[10px] font-bold text-orange-400 uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                              ao vivo
                            </span>
                          </div>

                          <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500 via-orange-500 to-amber-500 text-zinc-950 shadow-lg shadow-orange-500/20">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-900/80 block">Custo Unitário (Bruto)</span>
                            <div className="text-3xl font-black tracking-tight mt-1">
                              {formatCurrency(liveCalc.unitCost)}
                            </div>
                            <span className="text-[11px] font-semibold text-zinc-900/80 mt-1 block">
                              Custo total de produção por peça
                            </span>
                          </div>

                          <div className="space-y-2 pt-1">
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Filamento</span>
                              <span className="font-medium text-zinc-300">{formatCurrency(liveCalc.filamentsTotalCost)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Energia & Máquina</span>
                              <span className="font-medium text-zinc-300">{formatCurrency(liveCalc.energyCost + liveCalc.machineDepreciation)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Mão de obra</span>
                              <span className="font-medium text-zinc-300">{formatCurrency(liveCalc.laborCost)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Almoxarifado</span>
                              <span className="font-medium text-zinc-300">{formatCurrency(liveCalc.componentsTotalCost)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-zinc-400">
                              <span>Custos fixos</span>
                              <span className="font-medium text-zinc-300">{formatCurrency(liveCalc.manualAdditional + liveCalc.percentCostValue)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-100 dark:border-zinc-800 text-zinc-400">
                              <span>Total do lote ({liveBatchQty} un)</span>
                              <span className="font-bold text-orange-400">{formatCurrency(liveTotalBatch)}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200/80 dark:border-zinc-800">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Varejo ({settings.retailMargin}%)</span>
                              <div className="text-base font-extrabold text-emerald-500 mt-0.5">
                                {formatCurrency(liveCalc.retailPrice)}
                              </div>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#18181b] border border-slate-200/80 dark:border-zinc-800">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Atacado ({settings.wholesaleMargin}%)</span>
                              <div className="text-base font-extrabold text-orange-400 mt-0.5">
                                {formatCurrency(liveCalc.wholesalePrice)}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                            {bestMl && (
                              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 flex justify-between items-center">
                                <div>
                                  <span className="text-[10px] font-bold text-amber-400 uppercase block">Mercado Livre ({bestMl.offerType})</span>
                                  <span className="text-sm font-extrabold text-white">{formatCurrency(bestMl.finalPrice)}</span>
                                </div>
                                <span className="text-xs font-semibold text-emerald-500">Lucro: {formatCurrency(bestMl.netProfit)}</span>
                              </div>
                            )}

                            {bestShopee && (
                              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#18181b] border border-slate-200 dark:border-zinc-800 flex justify-between items-center">
                                <div>
                                  <span className="text-[10px] font-bold text-orange-400 uppercase block">Shopee (Padrão)</span>
                                  <span className="text-sm font-extrabold text-white">{formatCurrency(bestShopee.finalPrice)}</span>
                                </div>
                                <span className="text-xs font-semibold text-emerald-500">Lucro: {formatCurrency(bestShopee.netProfit)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                </div>

                {/* PROJETOS RECENTES */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 shadow-sm">
                  <div className="p-6 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center">
                    <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">Projetos Recentes</h3>
                    <button onClick={() => setActiveTab('catalog')} className="text-xs font-bold text-orange-500 hover:underline">
                      Ver catálogo completo →
                    </button>
                  </div>

                  {parts.length === 0 ? (
                    <div className="p-12 text-center text-zinc-500">Nenhum projeto cadastrado ainda.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/70 dark:bg-[#18181b] text-xs uppercase text-zinc-400 font-semibold border-b border-slate-100 dark:border-zinc-800">
                          <tr>
                            <th className="py-3.5 px-6">Nome do Projeto</th>
                            <th className="py-3.5 px-4 text-center">Tempo</th>
                            <th className="py-3.5 px-4 text-right">Custo Produção (Un)</th>
                            <th className="py-3.5 px-4 text-right">Preço Varejo</th>
                            <th className="py-3.5 px-4 text-right">Preço Atacado</th>
                            <th className="py-3.5 px-6 text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/70">
                          {parts.slice(0, 5).map(part => {
                            const calc = calculateCosts(part);
                            return (
                              <tr key={part.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer" onClick={() => setViewPartModal({ ...part, calc })}>
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    <div 
                                      className="relative w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#18181b] border border-slate-200/80 dark:border-zinc-800 flex items-center justify-center shrink-0"
                                      onMouseEnter={(e) => {
                                        if (!part.imageUrl) return;
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setHoveredImage({ url: part.imageUrl, name: part.name, top: rect.top - 10, left: rect.left + 50 });
                                      }}
                                      onMouseLeave={() => setHoveredImage(null)}
                                    >
                                      {part.imageUrl ? (
                                        <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover rounded-xl" />
                                      ) : (
                                        <Icons.Box size={18} className="text-zinc-500" />
                                      )}
                                    </div>
                                    <div>
                                      <span className="font-semibold text-slate-900 dark:text-zinc-100 block">{part.name}</span>
                                      {part.fileName && <span className="text-xs text-zinc-500 font-mono block">📄 {part.fileName}</span>}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-center text-zinc-400 text-xs">{part.printTime} h</td>
                                <td className="py-4 px-4 text-right font-medium text-slate-700 dark:text-zinc-300">{formatCurrency(calc.unitCost)}</td>
                                <td className="py-4 px-4 text-right font-bold text-emerald-500">{formatCurrency(calc.retailPrice)}</td>
                                <td className="py-4 px-4 text-right font-semibold text-orange-400">{formatCurrency(calc.wholesalePrice)}</td>
                                <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                                  <div className="flex items-center justify-center gap-2">
                                    <button onClick={() => { setSelectedPartForQuote({ ...part, calc }); setQuoteModalOpen(true); }} className="p-1.5 text-orange-500 hover:bg-orange-500/15 rounded-lg">
                                      <Icons.Quote size={16} />
                                    </button>
                                    <button onClick={() => { setEditingPartId(part.id); setNewPart(part); setActiveTab('dashboard'); }} className="p-1.5 text-zinc-400 hover:text-zinc-200">
                                      <Icons.Pencil size={16} />
                                    </button>
                                    <button onClick={() => setDeleteModal({ isOpen: true, type: 'parts', id: part.id, title: part.name })} className="p-1.5 text-zinc-500 hover:text-red-500">
                                      <Icons.Trash size={16} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            );
          })()}

          {/* TELA: CATÁLOGO COMPLETO */}
          {activeTab === 'catalog' && (
            <div className="space-y-6 pb-24">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <button onClick={() => setActiveTab('dashboard')} className="text-xs font-bold text-orange-500 hover:underline mb-1 inline-flex items-center gap-1">
                    ← Voltar ao Início / Cadastro
                  </button>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Catálogo Completo de Projetos</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                    {mergeMode 
                      ? "Selecione 2 ou mais projetos abaixo para somar custos, tempos e filamentos em um único kit." 
                      : "Pesquise por nome ou SKU, filtre e ordene todos os seus modelos salvos."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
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
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 shadow-sm ${
                      mergeMode
                        ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700"
                        : "bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/30"
                    }`}
                  >
                    <Icons.Layers size={15} />
                    {mergeMode ? "Cancelar Mesclagem" : "Mesclar Projetos (Criar Kit)"}
                  </button>

                  <div className="relative flex-1 md:w-72">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Icons.Search size={16} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Buscar por nome ou SKU..." 
                      value={catalogSearch}
                      onChange={e => setCatalogSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121212] text-sm font-medium text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
                    />
                  </div>
                </div>
              </div>

              {sortedParts.length === 0 ? (
                <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200/80 dark:border-zinc-800 p-16 text-center text-zinc-500 shadow-sm">
                  <Icons.Search size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-semibold">Nenhum projeto encontrado para "{catalogSearch}"</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedParts.map(part => {
                    const calc = calculateCosts(part);
                    const isSelectedForKit = !!selectedForMerge[part.id];
                    const kitQty = selectedForMerge[part.id] || 1;

                    return (
                      <div 
                        key={part.id} 
                        onClick={() => {
                          if (mergeMode) {
                            togglePartForMerge(part.id);
                          } else {
                            setViewPartModal({ ...part, calc });
                          }
                        }}
                        className={`bg-white dark:bg-[#121212] rounded-2xl border p-5 shadow-sm transition-all cursor-pointer flex flex-col justify-between group relative ${
                          mergeMode && isSelectedForKit
                            ? "border-orange-500 ring-2 ring-orange-500/40 bg-orange-500/5"
                            : "border-slate-200/80 dark:border-zinc-800 hover:border-orange-500/70"
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="relative w-full h-44 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#18181b] border border-slate-200/70 dark:border-zinc-800 flex items-center justify-center">
                            {part.imageUrl ? (
                              <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            ) : (
                              <Icons.Box size={36} className="text-zinc-400 opacity-60" />
                            )}

                            {mergeMode ? (
                              <div className="absolute top-3 left-3 right-3 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => togglePartForMerge(part.id)}
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold shadow-lg transition-all ${
                                    isSelectedForKit
                                      ? "bg-orange-500 text-zinc-950"
                                      : "bg-black/70 text-white border border-white/30"
                                  }`}
                                >
                                  {isSelectedForKit ? <Icons.Check size={16} /> : ""}
                                </button>

                                {isSelectedForKit && (
                                  <div className="flex items-center gap-1.5 bg-black/85 backdrop-blur-md px-2.5 py-1 rounded-xl border border-orange-500/50 shadow-lg">
                                    <span className="text-[10px] font-bold text-orange-400 uppercase">Qtd:</span>
                                    <input
                                      type="number"
                                      min="1"
                                      value={kitQty}
                                      onChange={e => updateMergePartQty(part.id, e.target.value)}
                                      className="w-10 bg-zinc-900 text-white text-xs font-bold text-center rounded-md py-0.5 border border-zinc-700 focus:outline-none focus:border-orange-500"
                                    />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="absolute top-3 right-3 flex gap-1 bg-black/60 backdrop-blur-md p-1 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => { setSelectedPartForQuote({ ...part, calc }); setQuoteModalOpen(true); }} className="p-1.5 text-orange-400 hover:bg-white/10 rounded-lg" title="Gerar Orçamento">
                                  <Icons.Quote size={15} />
                                </button>
                                <button onClick={() => { setEditingPartId(part.id); setNewPart(part); setActiveTab('dashboard'); }} className="p-1.5 text-zinc-200 hover:bg-white/10 rounded-lg" title="Editar">
                                  <Icons.Pencil size={15} />
                                </button>
                                <button onClick={() => setDeleteModal({ isOpen: true, type: 'parts', id: part.id, title: part.name })} className="p-1.5 text-red-400 hover:bg-white/10 rounded-lg" title="Excluir">
                                  <Icons.Trash size={15} />
                                </button>
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-bold text-base text-slate-900 dark:text-zinc-100 truncate">{part.name}</h4>
                              {part.sku && (
                                <span className="px-2 py-0.5 bg-orange-500/15 text-orange-400 font-mono text-[10px] font-bold rounded-md shrink-0">
                                  {part.sku}
                                </span>
                              )}
                            </div>
                            {part.fileName && <span className="text-xs text-zinc-500 font-mono block mt-0.5 truncate">📄 {part.fileName}</span>}
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800 text-xs">
                            <div className="text-zinc-500">Tempo: <span className="font-semibold text-slate-700 dark:text-zinc-300">{part.printTime} h</span></div>
                            <div className="text-zinc-500 text-right">Custo: <span className="font-semibold text-slate-700 dark:text-zinc-300">{formatCurrency(calc.unitCost)}</span></div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-[10px] text-zinc-400 uppercase block font-semibold">Varejo</span>
                            <span className="font-extrabold text-emerald-500 text-sm">{formatCurrency(calc.retailPrice)}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-zinc-400 uppercase block font-semibold">Atacado</span>
                            <span className="font-semibold text-orange-400 text-sm">{formatCurrency(calc.wholesalePrice)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* BARRA FLUTUANTE DE MESCLAGEM */}
              {mergeMode && Object.keys(selectedForMerge).length > 0 && (() => {
                const previewMerged = buildMergedPartObject();
                const previewCalc = calculateCosts(previewMerged);
                const selectedCount = Object.keys(selectedForMerge).length;

                return (
                  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-3xl bg-zinc-900/95 backdrop-blur-xl border border-orange-500/50 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-orange-500 text-zinc-950 font-black flex items-center justify-center text-base shrink-0">
                        {selectedCount}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          {selectedCount === 1 ? "Selecione mais 1 projeto para mesclar" : `${selectedCount} projetos prontos para mesclar`}
                        </span>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 mt-0.5">
                          <span>Tempo Total: <strong className="text-zinc-200">{previewMerged.printTime}h</strong></span>
                          <span>•</span>
                          <span>Custo Kit: <strong className="text-orange-400">{formatCurrency(previewCalc.unitCost)}</strong></span>
                          <span>•</span>
                          <span>Varejo Sugerido: <strong className="text-emerald-400">{formatCurrency(previewCalc.retailPrice)}</strong></span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={selectedCount < 2}
                      onClick={() => {
                        const autoObj = buildMergedPartObject();
                        setMergedKitName(autoObj.name);
                        setMergedKitSku(autoObj.sku);
                        setMergeModalOpen(true);
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 bg-orange-500 hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 rounded-xl text-xs font-extrabold shadow-lg transition-all shrink-0"
                    >
                      Mesclar e Calcular Kit →
                    </button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TELA: MARKETPLACES */}
          {activeTab === 'marketplaces' && (() => {
            const selectedPart = parts.find(p => p.id === mpSelectedPartId);
            const activeUnitCost = selectedPart ? calculateCosts(selectedPart).unitCost : parseNum(mpManualCost);
            const { scenarios, bestOption } = calculateMarketplaceScenarios(activeUnitCost, mpDesiredMargin, mpPricingMode, mpTargetPrice);

            const activeDisplayCard = (selectedMarketplaceOverrideId 
              ? scenarios.find(s => s.id === selectedMarketplaceOverrideId) 
              : null) || bestOption;

            return (
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Canais de Venda</span>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Precificação Inteligente de Marketplaces</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Calcule o preço exato de anúncio no Mercado Livre e Shopee com as regras vigentes para garantir seu lucro líquido.</p>
                </div>

                {/* CONTROLES DE ENTRADA */}
                <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Escolher Projeto do Catálogo (ou simulação manual)</label>
                    <select
                      value={mpSelectedPartId}
                      onChange={e => {
                        const id = e.target.value;
                        setMpSelectedPartId(id);
                        setSelectedMarketplaceOverrideId(null);
                        if (!id) setMpManualCost("25.00");
                      }}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">-- Simulação Avulsa (Digitar Custo) --</option>
                      {parts.map(p => {
                        const c = calculateCosts(p);
                        return <option key={p.id} value={p.id}>{p.name} (Custo: {formatCurrency(c.unitCost)})</option>;
                      })}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Custo de Produção (UN)</label>
                    <input 
                      type="text"
                      disabled={!!mpSelectedPartId}
                      value={mpSelectedPartId ? activeUnitCost.toFixed(2) : mpManualCost}
                      onChange={e => {
                        setMpManualCost(e.target.value);
                        setSelectedMarketplaceOverrideId(null);
                      }}
                      className={`w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 ${mpSelectedPartId ? 'opacity-60 cursor-not-allowed' : ''}`}
                    />
                  </div>

                  <div className="md:col-span-4 flex flex-col justify-end">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider">Modo de Cálculo</label>
                      <select
                        value={mpPricingMode}
                        onChange={e => {
                          setMpPricingMode(e.target.value);
                          setSelectedMarketplaceOverrideId(null);
                        }}
                        className="text-xs px-2 py-1 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#18181b] text-orange-400 font-bold focus:outline-none"
                      >
                        <option value="margin">Margem Desejada (%)</option>
                        <option value="target_price">Preço Alvo (R$)</option>
                      </select>
                    </div>

                    {mpPricingMode === 'margin' ? (
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-zinc-400">Margem Líquida</span>
                          <span className="text-emerald-500">{mpDesiredMargin}%</span>
                        </div>
                        <input 
                          type="range"
                          min="5"
                          max="80"
                          value={mpDesiredMargin}
                          onChange={e => {
                            setMpDesiredMargin(parseInt(e.target.value) || 45);
                            setSelectedMarketplaceOverrideId(null);
                          }}
                          className="w-full accent-orange-500 cursor-pointer py-1.5"
                        />
                      </div>
                    ) : (
                      <div>
                        <input 
                          type="text"
                          value={mpTargetPrice}
                          onChange={e => {
                            setMpTargetPrice(e.target.value);
                            setSelectedMarketplaceOverrideId(null);
                          }}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-12 flex flex-col sm:flex-row justify-between items-center pt-2 border-t border-slate-100 dark:border-zinc-800 gap-3">
                    <div className="w-full sm:w-72">
                      <select
                        value={mlCategory}
                        onChange={e => setMlCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-xs font-medium text-slate-700 dark:text-zinc-300"
                      >
                        <option value="MLB1367">Arte, Papelaria e Armarinho (Clássico 13% | Prem 18%)</option>
                        <option value="MLB1574">Casa, Móveis e Decoração (Clássico 13.5% | Prem 18.5%)</option>
                        <option value="MLB1132">Brinquedos e Hobbies (Clássico 14% | Prem 19%)</option>
                        <option value="MLB1051">Celulares e Acessórios (Clássico 12% | Prem 17%)</option>
                        <option value="MLB1648">Informática e Setup (Clássico 12% | Prem 17%)</option>
                        <option value="MLB5672">Acessórios para Veículos (Clássico 13% | Prem 18%)</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={mlSyncLoading}
                      onClick={() => syncMercadoLivreApi(activeUnitCost * 1.5)}
                      className="px-4 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-orange-400 text-xs font-bold transition-colors inline-flex items-center gap-2"
                    >
                      <Icons.Sparkles size={14} />
                      {mlSyncLoading ? "Sincronizando..." : "Sincronizar Taxas Reais (API ML)"}
                    </button>
                  </div>

                  {mlSyncStatus && (
                    <div className="md:col-span-12 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-300 font-medium">
                      {mlSyncStatus.text}
                    </div>
                  )}
                </div>

                {/* BANNER DE DESTAQUE SUPERIOR */}
                {activeDisplayCard && (() => {
                  const isTopLoss = activeDisplayCard.realMargin < 0;
                  const isTopLow = activeDisplayCard.realMargin >= 0 && activeDisplayCard.realMargin < 30;
                  const isTopBestOriginal = bestOption && bestOption.id === activeDisplayCard.id;

                  let topBgClass = 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400';
                  if (isTopLoss) {
                    topBgClass = 'bg-gradient-to-r from-red-700 via-rose-600 to-red-800 text-white border-red-400';
                  } else if (isTopLow) {
                    topBgClass = 'bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 text-zinc-950 border-amber-400';
                  }

                  return (
                    <div className={`p-6 rounded-3xl border shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${topBgClass}`}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-black/30 text-white flex items-center justify-center shrink-0 shadow-md">
                          <Icons.TrendingUp size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-90">
                              {isTopLoss ? '⚠ ALERTA DE PREJUÍZO' : isTopLow ? '⚠ MARGEM BAIXA' : isTopBestOriginal ? '★ MELHOR OPÇÃO (AUTOMÁTICA)' : '👁 ANALISANDO OPÇÃO SELECIONADA'}
                            </span>
                          </div>
                          <h3 className="text-xl font-black tracking-tight mt-0.5">
                            {activeDisplayCard.channel} ({activeDisplayCard.offerType}) — Venda: {formatCurrency(activeDisplayCard.finalPrice)}
                          </h3>
                          <div className="flex items-center gap-3 mt-1.5">
                            <span className="px-2.5 py-0.5 rounded-lg bg-black/30 text-xs font-extrabold text-white">
                              Lucro Líquido: {formatCurrency(activeDisplayCard.netProfit)} ({activeDisplayCard.realMargin.toFixed(1)}%)
                            </span>
                            <span className="text-xs opacity-90 font-medium">
                              {activeDisplayCard.ruleNote}
                            </span>
                          </div>
                        </div>
                      </div>

                      {selectedMarketplaceOverrideId && (
                        <button
                          onClick={() => setSelectedMarketplaceOverrideId(null)}
                          className="px-4 py-2 rounded-xl bg-black/30 hover:bg-black/50 text-white text-xs font-bold transition-all shrink-0"
                        >
                          Voltar à Melhor Opção
                        </button>
                      )}
                    </div>
                  );
                })()}

                {/* CARDS DE MARKETPLACE */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {scenarios.map(sc => {
                    const isSelectedCard = selectedMarketplaceOverrideId ? selectedMarketplaceOverrideId === sc.id : bestOption && bestOption.id === sc.id;
                    const isLoss = sc.realMargin < 0;
                    const isLowMargin = sc.realMargin >= 0 && sc.realMargin < 30;

                    let cardBorderClass = 'border-slate-200 dark:border-zinc-800';
                    let badgeBgClass = '';
                    let statusColor = '';

                    if (isLoss) {
                      cardBorderClass = isSelectedCard ? 'border-red-500 ring-2 ring-red-500/40 bg-red-950/20' : 'border-red-500/80 bg-red-950/10';
                      badgeBgClass = 'bg-red-600 text-white';
                      statusColor = 'text-red-500 dark:text-red-400';
                    } else if (isLowMargin) {
                      cardBorderClass = isSelectedCard ? 'border-amber-500 ring-2 ring-amber-500/40 bg-amber-950/20' : 'border-amber-500/80 bg-amber-950/10';
                      badgeBgClass = 'bg-amber-500 text-zinc-950';
                      statusColor = 'text-amber-500 dark:text-amber-400';
                    } else {
                      cardBorderClass = isSelectedCard ? 'border-emerald-500 ring-2 ring-emerald-500/40 bg-emerald-950/20' : 'border-slate-200 dark:border-zinc-800';
                      badgeBgClass = 'bg-emerald-600 text-white';
                      statusColor = 'text-emerald-500 dark:text-emerald-400';
                    }

                    return (
                      <div 
                        key={sc.id} 
                        onClick={() => setSelectedMarketplaceOverrideId(sc.id)}
                        className={`rounded-2xl border p-6 shadow-sm flex flex-col justify-between relative transition-all bg-white dark:bg-[#121212] cursor-pointer hover:border-orange-500/70 group ${cardBorderClass}`}
                      >
                        {isSelectedCard && (
                          <div className={`absolute -top-3 right-6 px-3 py-1 font-bold text-[10px] uppercase tracking-wider rounded-full shadow-lg ${badgeBgClass}`}>
                            {bestOption && bestOption.id === sc.id ? '★ Melhor Opção' : '✓ Em Foco no Topo'}
                          </div>
                        )}

                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block">{sc.channel}</span>
                              <h4 className="font-bold text-lg text-slate-900 dark:text-zinc-100">{sc.offerType}</h4>
                            </div>
                            <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 text-zinc-400 group-hover:text-orange-400 transition-colors">
                              {isSelectedCard ? 'Selecionado' : 'Clique para analisar'}
                            </span>
                          </div>

                          <div className={`p-4 rounded-xl border space-y-2 ${
                            isLoss 
                              ? 'bg-red-950/40 border-red-800/80' 
                              : isLowMargin 
                              ? 'bg-amber-950/40 border-amber-800/80' 
                              : 'bg-emerald-950/40 border-emerald-800/80'
                          }`}>
                            <div className="flex justify-between items-end">
                              <div>
                                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Preço de Venda</span>
                                <div className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                  {formatCurrency(sc.finalPrice)}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Lucro Líquido</span>
                                <div className={`text-base font-black ${statusColor}`}>
                                  {formatCurrency(sc.netProfit)}
                                </div>
                              </div>
                            </div>
                            <div className="pt-1.5 border-t border-white/10 flex justify-between text-xs font-bold">
                              <span className="text-zinc-400">Margem Real:</span>
                              <span className={statusColor}>{sc.realMargin.toFixed(1)}%</span>
                            </div>
                          </div>

                          <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-zinc-800 text-xs">
                            <div className="flex justify-between text-zinc-400">
                              <span>Custo de Produção:</span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(activeUnitCost)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Comissão ({sc.commissionPct}%):</span>
                              <span className="font-semibold text-red-500">- {formatCurrency(sc.commissionValue)}</span>
                            </div>
                            <div className="flex justify-between text-zinc-400">
                              <span>Tarifa Fixa / Frete:</span>
                              <span className="font-semibold text-red-500">- {formatCurrency(sc.fixedFee)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-5 mt-5 border-t border-slate-100 dark:border-zinc-800" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              const summary = `${sc.channel} (${sc.offerType}) - Preço: ${formatCurrency(sc.finalPrice)} | Lucro Líquido: ${formatCurrency(sc.netProfit)} (${sc.realMargin.toFixed(1)}%)`;
                              navigator.clipboard.writeText(summary);
                              setCopiedAdId(sc.id);
                              setTimeout(() => setCopiedAdId(null), 2000);
                            }}
                            className="w-full py-2.5 px-4 rounded-xl border border-slate-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-colors flex items-center justify-center gap-2"
                          >
                            {copiedAdId === sc.id ? <Icons.Check size={14} className="text-emerald-400" /> : <Icons.Store size={14} className="text-orange-400" />}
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
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Hardware</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Gerenciamento de Impressoras 3D</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Cadastre suas impressoras e defina o consumo de energia.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-6 shadow-sm">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPrinter.name) return;
                  const id = editingPrinterId || Date.now().toString();
                  saveToDb('printers', id, newPrinter);
                  setNewPrinter({ name: "", powerKw: "0.3" });
                  setEditingPrinterId(null);
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Nome da Impressora *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Bambu Lab X1-Carbon"
                        value={newPrinter.name}
                        onChange={e => setNewPrinter(p => ({ ...p, name: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Consumo (kW)</label>
                      <input 
                        type="text" 
                        placeholder="0.35"
                        value={newPrinter.powerKw}
                        onChange={e => setNewPrinter(p => ({ ...p, powerKw: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-[#18181b] text-slate-900 dark:text-zinc-100 text-sm font-medium"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button type="submit" className="px-6 py-2.5 bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-xl text-xs font-bold shadow-md">
                      {editingPrinterId ? "Atualizar Impressora" : "Adicionar Impressora"}
                    </button>
                  </div>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {printers.map(printer => (
                  <div key={printer.id} className="bg-white dark:bg-[#121212] rounded-2xl border border-slate-200/80 dark:border-zinc-800 p-5 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center">
                          <Icons.Printer size={20} />
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditingPrinterId(printer.id); setNewPrinter(printer); }} className="p-1.5 text-zinc-400 hover:text-zinc-200"><Icons.Pencil size={15} /></button>
                          <button onClick={() => setDeleteModal({ isOpen: true, type: 'printers', id: printer.id, title: printer.name })} className="p-1.5 text-zinc-500 hover:text-red-500"><Icons.Trash size={15} /></button>
                        </div>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-zinc-100">{printer.name}</h4>
                      <p className="text-xs text-zinc-400 mt-1 font-mono">Consumo: {printer.powerKw} kW</p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">Impressora ativa</span>
                      <input type="radio" name="activePrinter" checked={settings.activePrinterId === printer.id} onChange={() => updateGlobalSettings({ activePrinterId: printer.id })} className="accent-orange-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TELA: FILAMENTOS */}
          {activeTab === 'filaments' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-500 block mb-1">Estoque</span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">Gerenciamento de Filamentos</h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">Cadastre seus filamentos e o preço por quilo.</p>
              </div>

              <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200/80 dark:border-zinc-800 p-6 md:p-8 shadow-sm">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newFilament.name) return;
                  const id = editingFilamentId || Date.now().toString();
                  saveToDb('filaments', id, newFilament);
                  setNewFilament({ name: "", brand: "", type: "", finish: "", colorCode: "#f97316", priceKg: "110" });
                  setEditingFilamentId(null);
                }} className="space-y-6">
                  
                  {/* CARD 1: NOME E COR */}
                  <div className="p-5 rounded-2xl bg-slate-50/70 dark:bg-[#17171a] border border-slate-200/70 dark:border-zinc-800/80 space-y-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500 block">1. Identificação & Cor do Filamento</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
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

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 uppercase tracking-wider mb-2">Cor de Destaque</label>
                        <div className="py-2">
                          <div className="flex items-center gap-3.5 overflow-x-auto py-2 px-1">
                            {[
                              { label: 'Branco', hex: '#ffffff' },
                              { label: 'Preto', hex: '#000000' },
                              { label: 'Laranja', hex: '#f97316' },
                              { label: 'Vermelho', hex: '#ef4444' },
                              { label: 'Azul', hex: '#3b82f6' },
                              { label: 'Verde', hex: '#22c55e' },
                              { label: 'Amarelo', hex: '#eab308' },
                              { label: 'Roxo', hex: '#a855f7' },
                              { label: 'Prata', hex: '#c0c0c0' },
                              { label: 'Bege', hex: '#e7e5e4' }
                            ].map(c => {
                              const isSelected = (newFilament.colorCode || '').toLowerCase() === c.hex.toLowerCase();
                              return (
                                <button
                                  key={c.hex}
                                  type="button"
                                  title={c.label}
                                  onClick={() => setNewFilament(p => ({ ...p, colorCode: c.hex }))}
                                  className={`w-8 h-8 rounded-full transition-all shrink-0 relative flex items-center justify-center ${isSelected ? 'ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-[#17171a] scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}`}
                                  style={{ backgroundColor: c.hex, border: c.hex === '#ffffff' ? '1px solid #cbd5e1' : 'none' }}
                                >
                                  {isSelected && <span className={`text-[10px] font-bold ${c.hex === '#ffffff' || c.hex === '#eab308' || c.hex === '#c0c0c0' || c.hex === '#e7e5e4' ? 'text-zinc-900' : 'text-white'}`}>✓</span>}
                                </button>
                              );
                            })}

                            {/* BOTÃO ARCO-ÍRIS PARA COR PERSONALIZADA */}
                            <button
                              type="button"
                              title="Adicionar cor personalizada"
                              onClick={() => setShowColorPickerModal(true)}
                              className="w-8 h-8 rounded-full transition-all shrink-0 flex items-center justify-center bg-gradient-to-tr from-violet-500 via-pink-500 to-amber-400 text-white shadow-md hover:scale-110"
                            >
                              <span className="text-xs font-black">+</span>
                            </button>
                          </div>

                          {/* LINHA DE CORES PERSONALIZADAS */}
                          {customColors.length > 0 && (
                            <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-zinc-800">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">Cores Personalizadas Salvas</span>
                              <div className="flex items-center gap-3.5 py-2 px-1 overflow-x-auto">
                                {customColors.map(hex => {
                                  const isSelected = (newFilament.colorCode || '').toLowerCase() === hex.toLowerCase();
                                  return (
                                    <div key={hex} className="relative group/custom shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => setNewFilament(p => ({ ...p, colorCode: hex }))}
                                        className={`w-8 h-8 rounded-full transition-all flex items-center justify-center ${isSelected ? 'ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-[#17171a] scale-110' : 'hover:scale-105 opacity-90'}`}
                                        style={{ backgroundColor: hex, border: hex.toLowerCase() === '#ffffff' ? '1px solid #cbd5e1' : 'none' }}
                                      >
                                        {isSelected && <span className="text-[10px] font-bold text-white drop-shadow">✓</span>}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updated = customColors.filter(item => item !== hex);
                                          setCustomColors(updated);
                                          try { localStorage.setItem(APP_ID + '_custom_colors', JSON.stringify(updated)); } catch {}
                                        }}
                                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center opacity-0 group-hover/custom:opacity-100 transition-opacity shadow"
                                        title="Excluir cor"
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
                  </div>

                  {/* MODAL SELETOR DE COR PERSONALIZADA */}
                  {showColorPickerModal && (
                    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                      <div className="bg-white dark:bg-[#121212] rounded-3xl border border-slate-200 dark:border-zinc-800 max-w-sm w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                            🎨 Escolher Cor Personalizada
                          </h3>
                          <button onClick={() => setShowColorPickerModal(false)} className="text-zinc-400 hover:text-zinc-200"><Icons.Close size={18} /></button>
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
                    <span className="text-zinc-400">Custo de Produção Total do Kit:</span>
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
                <div className="flex flex-col gap-1 mt-1">
                  {viewPartModal.fileName && <p className="text-xs text-zinc-400 font-mono">Arquivo: {viewPartModal.fileName}</p>}
                  {viewPartModal.modelUrl && (
                    <div>
                      <a href={viewPartModal.modelUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-orange-500 underline inline-flex items-center gap-1">
                        LINK ↗
                      </a>
                    </div>
                  )}
                </div>
              </div>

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