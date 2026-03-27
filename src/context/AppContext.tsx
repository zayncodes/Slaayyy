import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Outfit, ClothingItem, SpendingEntry, WeeklyReward } from '../types';

interface AppState {
  outfits: Outfit[];
  clothingItems: ClothingItem[];
  spending: SpendingEntry[];
  weeklyReward: WeeklyReward | null;
  isLoading: boolean;
  error: string | null;
}

type Action =
  | { type: 'SET_OUTFITS'; payload: Outfit[] }
  | { type: 'ADD_OUTFIT'; payload: Outfit }
  | { type: 'DELETE_OUTFIT'; payload: string }
  | { type: 'SET_ITEMS'; payload: ClothingItem[] }
  | { type: 'ADD_ITEM'; payload: ClothingItem }
  | { type: 'UPDATE_ITEM'; payload: { id: string; data: Partial<ClothingItem> } }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'SET_SPENDING'; payload: SpendingEntry[] }
  | { type: 'ADD_SPENDING'; payload: SpendingEntry }
  | { type: 'SET_WEEKLY_REWARD'; payload: WeeklyReward }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: AppState = {
  outfits: [],
  clothingItems: [],
  spending: [],
  weeklyReward: null,
  isLoading: false,
  error: null,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_OUTFITS':
      return { ...state, outfits: action.payload };
    case 'ADD_OUTFIT':
      return { ...state, outfits: [action.payload, ...state.outfits] };
    case 'DELETE_OUTFIT':
      return { ...state, outfits: state.outfits.filter((o) => o.id !== action.payload) };
    case 'SET_ITEMS':
      return { ...state, clothingItems: action.payload };
    case 'ADD_ITEM':
      return { ...state, clothingItems: [...state.clothingItems, action.payload] };
    case 'UPDATE_ITEM':
      return {
        ...state,
        clothingItems: state.clothingItems.map((item) =>
          item.id === action.payload.id ? { ...item, ...action.payload.data } : item,
        ),
      };
    case 'DELETE_ITEM':
      return { ...state, clothingItems: state.clothingItems.filter((i) => i.id !== action.payload) };
    case 'SET_SPENDING':
      return { ...state, spending: action.payload };
    case 'ADD_SPENDING':
      return { ...state, spending: [action.payload, ...state.spending] };
    case 'SET_WEEKLY_REWARD':
      return { ...state, weeklyReward: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => null });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
