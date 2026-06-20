import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useReducer } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AppAccount {
  id: string;
  appName: string;
  appPackage: string;
  accountName: string;
  accountId: string;
  iconColor: string;
  deepLinkScheme?: string;
  notes?: string;
  createdAt: number;
}

export interface MindMapNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  iconName: string;
  accountId?: string;
  automationId?: string;
  type: 'app' | 'group' | 'note' | 'link';
  url?: string;
  connections: string[]; // IDs of connected nodes
  createdAt: number;
}

export interface AutomationAction {
  id: string;
  type: 'open_app' | 'open_url' | 'send_message' | 'delay' | 'switch_account';
  appPackage?: string;
  accountId?: string;
  url?: string;
  message?: string;
  delayMs?: number;
  params?: Record<string, string>;
}

export interface Automation {
  id: string;
  name: string;
  nodeId?: string;
  actions: AutomationAction[];
  isActive: boolean;
  lastRunAt?: number;
  runCount: number;
  createdAt: number;
}

export interface MiroBoard {
  id: string;
  name: string;
  viewLink: string;
  lastSyncAt?: number;
}

export interface AppState {
  nodes: MindMapNode[];
  accounts: AppAccount[];
  automations: Automation[];
  miroToken?: string;
  miroBoards: MiroBoard[];
  selectedBoardId?: string;
  canvasOffset: { x: number; y: number };
  canvasScale: number;
  isLoaded: boolean;
}

// ─── Initial State ────────────────────────────────────────────────────────────

const DEMO_ACCOUNTS: AppAccount[] = [
  { id: 'acc1', appName: 'WhatsApp Business', appPackage: 'com.whatsapp.w4b', accountName: 'Cuenta 1', accountId: 'wa1', iconColor: '#25D366', deepLinkScheme: 'whatsapp', createdAt: Date.now() },
  { id: 'acc2', appName: 'WhatsApp Business', appPackage: 'com.whatsapp.w4b', accountName: 'Cuenta 2', accountId: 'wa2', iconColor: '#25D366', deepLinkScheme: 'whatsapp', createdAt: Date.now() },
  { id: 'acc3', appName: 'Telegram', appPackage: 'org.telegram.messenger', accountName: 'Personal', accountId: 'tg1', iconColor: '#2AABEE', deepLinkScheme: 'tg', createdAt: Date.now() },
  { id: 'acc4', appName: 'Gmail', appPackage: 'com.google.android.gm', accountName: 'Trabajo', accountId: 'gm1', iconColor: '#EA4335', createdAt: Date.now() },
  { id: 'acc5', appName: 'MEGA', appPackage: 'mega.privacy.android.app', accountName: 'Principal', accountId: 'mg1', iconColor: '#D9272E', createdAt: Date.now() },
  { id: 'acc6', appName: 'DiDi', appPackage: 'com.didiglobal.passenger', accountName: 'Personal', accountId: 'dd1', iconColor: '#FF6600', createdAt: Date.now() },
];

const DEMO_NODES: MindMapNode[] = [
  { id: 'n1', label: 'Multiple\nAccounts', x: 160, y: 300, color: '#4F46E5', iconName: 'apps', type: 'group', connections: ['n2', 'n3', 'n4', 'n5'], createdAt: Date.now() },
  { id: 'n2', label: 'WhatsApp\nBusiness', x: 60, y: 160, color: '#25D366', iconName: 'chat', accountId: 'acc1', type: 'app', connections: ['n1'], createdAt: Date.now() },
  { id: 'n3', label: 'Telegram', x: 280, y: 160, color: '#2AABEE', iconName: 'send', accountId: 'acc3', type: 'app', connections: ['n1'], createdAt: Date.now() },
  { id: 'n4', label: 'MEGA.NZ', x: 300, y: 400, color: '#D9272E', iconName: 'cloud', accountId: 'acc5', type: 'app', connections: ['n1'], createdAt: Date.now() },
  { id: 'n5', label: 'SmartFit', x: 60, y: 420, color: '#FF6600', iconName: 'fitness-center', type: 'app', connections: ['n1'], createdAt: Date.now() },
];

const initialState: AppState = {
  nodes: DEMO_NODES,
  accounts: DEMO_ACCOUNTS,
  automations: [],
  miroBoards: [],
  canvasOffset: { x: 0, y: 0 },
  canvasScale: 1,
  isLoaded: false,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'LOAD_STATE'; payload: Partial<AppState> }
  | { type: 'ADD_NODE'; payload: MindMapNode }
  | { type: 'UPDATE_NODE'; payload: { id: string; updates: Partial<MindMapNode> } }
  | { type: 'DELETE_NODE'; payload: string }
  | { type: 'MOVE_NODE'; payload: { id: string; x: number; y: number } }
  | { type: 'ADD_ACCOUNT'; payload: AppAccount }
  | { type: 'UPDATE_ACCOUNT'; payload: { id: string; updates: Partial<AppAccount> } }
  | { type: 'DELETE_ACCOUNT'; payload: string }
  | { type: 'ADD_AUTOMATION'; payload: Automation }
  | { type: 'UPDATE_AUTOMATION'; payload: { id: string; updates: Partial<Automation> } }
  | { type: 'DELETE_AUTOMATION'; payload: string }
  | { type: 'SET_MIRO_TOKEN'; payload: string | undefined }
  | { type: 'SET_MIRO_BOARDS'; payload: MiroBoard[] }
  | { type: 'SET_SELECTED_BOARD'; payload: string }
  | { type: 'SET_CANVAS'; payload: { offset?: { x: number; y: number }; scale?: number } }
  | { type: 'INCREMENT_RUN'; payload: string };

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload, isLoaded: true };

    case 'ADD_NODE':
      return { ...state, nodes: [...state.nodes, action.payload] };

    case 'UPDATE_NODE':
      return {
        ...state,
        nodes: state.nodes.map(n =>
          n.id === action.payload.id ? { ...n, ...action.payload.updates } : n
        ),
      };

    case 'DELETE_NODE':
      return {
        ...state,
        nodes: state.nodes
          .filter(n => n.id !== action.payload)
          .map(n => ({ ...n, connections: n.connections.filter(c => c !== action.payload) })),
      };

    case 'MOVE_NODE':
      return {
        ...state,
        nodes: state.nodes.map(n =>
          n.id === action.payload.id ? { ...n, x: action.payload.x, y: action.payload.y } : n
        ),
      };

    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, action.payload] };

    case 'UPDATE_ACCOUNT':
      return {
        ...state,
        accounts: state.accounts.map(a =>
          a.id === action.payload.id ? { ...a, ...action.payload.updates } : a
        ),
      };

    case 'DELETE_ACCOUNT':
      return { ...state, accounts: state.accounts.filter(a => a.id !== action.payload) };

    case 'ADD_AUTOMATION':
      return { ...state, automations: [...state.automations, action.payload] };

    case 'UPDATE_AUTOMATION':
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === action.payload.id ? { ...a, ...action.payload.updates } : a
        ),
      };

    case 'DELETE_AUTOMATION':
      return { ...state, automations: state.automations.filter(a => a.id !== action.payload) };

    case 'SET_MIRO_TOKEN':
      return { ...state, miroToken: action.payload };

    case 'SET_MIRO_BOARDS':
      return { ...state, miroBoards: action.payload };

    case 'SET_SELECTED_BOARD':
      return { ...state, selectedBoardId: action.payload };

    case 'SET_CANVAS':
      return {
        ...state,
        canvasOffset: action.payload.offset ?? state.canvasOffset,
        canvasScale: action.payload.scale ?? state.canvasScale,
      };

    case 'INCREMENT_RUN':
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === action.payload ? { ...a, runCount: a.runCount + 1, lastRunAt: Date.now() } : a
        ),
      };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = '@mindmap_state_v1';

interface StoreContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load persisted state on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as Partial<AppState>;
          dispatch({ type: 'LOAD_STATE', payload: saved });
        } catch {
          dispatch({ type: 'LOAD_STATE', payload: {} });
        }
      } else {
        dispatch({ type: 'LOAD_STATE', payload: {} });
      }
    });
  }, []);

  // Persist state on change
  useEffect(() => {
    if (!state.isLoaded) return;
    const { isLoaded, ...toSave } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [state]);

  return React.createElement(StoreContext.Provider, { value: { state, dispatch } }, children);
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
