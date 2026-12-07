import { trackInsight } from "./analytics";
import { useSyncExternalStore } from "react";
import { DEFAULT_CREATION, type Creation, type DeliveryMethod } from "./creation";
import type { QuizAnswers } from "./quiz";

export interface CartLine {
  id: string;
  creation: Creation;
  qty: number;
}

export interface OrderAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: { creation: Creation; qty: number; unitPrice: number }[];
  subtotal: number;
  discoveryDiscount?: number;
  redeemedCoupon?: string;
  delivery: number;
  total: number;
  method: DeliveryMethod;
  address: OrderAddress;
  giftNote: string;
  cardLast4: string;
}

export interface SavedCreation {
  id: string;
  savedAt: string;
  creation: Creation;
}

export interface ScentifyState {
  discoveryCoupons: {code:string;value:number;used:boolean;orderId:string}[];
  quiz: { answers: QuizAnswers; step: number; completed: boolean };
  draft: Creation;
  cart: CartLine[];
  library: SavedCreation[];
  orders: Order[];
  lastOrderId: string | null;
  profile: { name: string; email: string } | null;
}

const KEY = "scentify-state-v1";

export const INITIAL_STATE: ScentifyState = {
  discoveryCoupons: [],
  quiz: { answers: {}, step: 0, completed: false },
  draft: DEFAULT_CREATION,
  cart: [],
  library: [],
  orders: [],
  lastOrderId: null,
  profile: null,
};

let state: ScentifyState = INITIAL_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ScentifyState>;
      state = { ...INITIAL_STATE, ...parsed, draft: { ...DEFAULT_CREATION, ...parsed.draft } };
    }
  } catch {
    state = INITIAL_STATE;
  }
}

function set(updater: (s: ScentifyState) => ScentifyState) {
  load();
  state = updater(state);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked — keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  load();
  return state;
}

export function useScentify(): ScentifyState {
  return useSyncExternalStore(subscribe, getSnapshot, () => INITIAL_STATE);
}

const noop = () => () => {};
/** False during SSR and hydration; true once browser-saved selections are available. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export const uid = (prefix = "") =>
  prefix + Math.random().toString(36).slice(2, 8).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();

export const actions = {
  setQuizAnswer(key: keyof QuizAnswers, value: string) {
    set((s) => ({ ...s, quiz: { ...s.quiz, answers: { ...s.quiz.answers, [key]: value } } }));
  },
  setQuizStep(step: number) {
    set((s) => ({ ...s, quiz: { ...s.quiz, step } }));
  },
  completeQuiz() {
    trackInsight("quiz_complete");
    set((s) => ({ ...s, quiz: { ...s.quiz, completed: true } }));
  },
  resetQuiz() {
    set((s) => ({ ...s, quiz: { answers: {}, step: 0, completed: false } }));
  },
  setDraft(creation: Creation) {
    set((s) => ({ ...s, draft: { ...creation } }));
  },
  updateDraft(patch: Partial<Creation>) {
    set((s) => ({ ...s, draft: { ...s.draft, ...patch } }));
  },
  addToCart(creation: Creation, qty = 1) {
    trackInsight("add_to_cart",creation.discoverySet?"Discovery Set":"Full-size fragrance");
    set((s) => ({ ...s, cart: [...s.cart, { id: uid("L"), creation: { ...creation }, qty }] }));
  },
  setQty(id: string, qty: number) {
    const q = Math.max(1, Math.min(10, qty));
    set((s) => ({ ...s, cart: s.cart.map((l) => (l.id === id ? { ...l, qty: q } : l)) }));
  },
  removeLine(id: string) {
    set((s) => ({ ...s, cart: s.cart.filter((l) => l.id !== id) }));
  },
  saveToLibrary(creation: Creation) {
    trackInsight("save_creation");
    set((s) => ({
      ...s,
      library: [{ id: uid("S"), savedAt: new Date().toISOString(), creation: { ...creation } }, ...s.library],
    }));
  },
  removeFromLibrary(id: string) {
    set((s) => ({ ...s, library: s.library.filter((x) => x.id !== id) }));
  },
  placeOrder(order: Order) {
    trackInsight("order");
    set((s) => ({ ...s, orders: [order, ...s.orders], cart: [], lastOrderId: order.id, discoveryCoupons:[...s.discoveryCoupons.map(c=>c.code===order.redeemedCoupon?{...c,used:true}:c),...order.lines.filter(l=>l.creation.discoverySet).flatMap(l=>Array.from({length:l.qty},(_,i)=>({code:"DISC-"+order.id.replace("SCN-","")+"-"+(i+1)+"-"+uid(),value:l.unitPrice,used:false,orderId:order.id})))] }));
  },
  setProfile(profile: { name: string; email: string } | null) {
    set((s) => ({ ...s, profile }));
  },
};
