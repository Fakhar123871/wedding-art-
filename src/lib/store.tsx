"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getTemplate } from "@/data/templates";
import type {
  CanvasState,
  Draft,
  Order,
  Purchase,
  Template,
  Toast,
  User,
} from "@/types";
import { buildDefaultCanvas, uid } from "@/lib/utils";

const STORAGE_KEY = "invitation-arts-v1";

const demoUser: User = {
  id: "cus-1042",
  name: "Amara Khan",
  email: "amara.khan@example.com",
  phone: "+1 (415) 555-0148",
  joined: "2026-03-12",
  plan: "premium",
};

function makeDraft(
  templateId: string,
  name: string,
  updatedAt: string,
  changes?: (canvas: CanvasState) => void,
): Draft {
  const template = getTemplate(templateId) as Template;
  const canvas = buildDefaultCanvas(template);
  if (changes) changes(canvas);
  return {
    id: `draft-${templateId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    templateId,
    name,
    updatedAt,
    canvas,
    musicId: template.audio.includes("velvet") ? "velvet-night" : template.audio.includes("blush") ? "blush-waltz" : "golden-hour",
  };
}

function createDefaults() {
  const aurelia = makeDraft("aurelia", "Sara & Hamza — Aurelia", "2026-12-06T18:42:00.000Z", (canvas) => {
    const set = (role: string, content: string) => {
      const element = canvas.elements.find((el) => el.role === role);
      if (element) element.content = content;
    };
    set("bride", "Sara");
    set("groom", "Hamza");
    set("date", "Saturday, the twenty-fourth of April");
    set("venue", "The Arches");
    set("address", "Half Moon Bay, California");
    set("family", "The Raza & Farooq families");
  });
  const rose = makeDraft("rose-atelier", "Amelie & Luca — Rose Atelier", "2026-12-04T10:15:00.000Z");

  const purchases: Purchase[] = [
    {
      id: "pur-1",
      templateId: "midnight-gilded",
      orderId: "IA-2048",
      purchasedAt: "2026-12-05T14:20:00.000Z",
      amount: 55,
      plan: "premium",
    },
    {
      id: "pur-2",
      templateId: "garden-of-eden",
      orderId: "IA-2031",
      purchasedAt: "2026-10-18T09:05:00.000Z",
      amount: 39,
      plan: "premium",
    },
  ];

  const orders: Order[] = [
    {
      id: "IA-2048",
      customer: "Amara Khan",
      email: "amara.khan@example.com",
      template: "Midnight Gilded",
      templateId: "midnight-gilded",
      amount: 55,
      status: "Paid",
      method: "Card",
      date: "2026-12-05",
    },
    {
      id: "IA-2031",
      customer: "Amara Khan",
      email: "amara.khan@example.com",
      template: "Garden of Eden",
      templateId: "garden-of-eden",
      amount: 39,
      status: "Paid",
      method: "Apple Pay",
      date: "2026-10-18",
    },
    {
      id: "IA-1987",
      customer: "Amara Khan",
      email: "amara.khan@example.com",
      template: "The Golden Hour",
      templateId: "the-golden-hour",
      amount: 38,
      status: "Refunded",
      method: "Card",
      date: "2026-08-02",
    },
  ];

  return {
    user: demoUser as User | null,
    drafts: [aurelia, rose],
    purchases,
    orders,
  };
}

type AppState = {
  user: User | null;
  drafts: Draft[];
  purchases: Purchase[];
  orders: Order[];
};

type StoreValue = AppState & {
  hydrated: boolean;
  toasts: Toast[];
  toast: (title: string, description?: string, variant?: Toast["variant"]) => void;
  dismissToast: (id: string) => void;
  login: (input: { email: string; name?: string; remember?: boolean }) => void;
  signup: (input: { name: string; email: string }) => void;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
  resetDemo: () => void;
  saveDraft: (input: {
    id?: string;
    templateId: string;
    name: string;
    canvas: CanvasState;
    musicId: string;
  }) => Draft;
  deleteDraft: (id: string) => void;
  getDraft: (id: string) => Draft | undefined;
  isPurchased: (templateId: string) => boolean;
  getPurchase: (templateId: string) => Purchase | undefined;
  completePurchase: (input: {
    template: Template;
    amount: number;
    plan: "premium" | "custom";
    method: Order["method"];
    email: string;
    customer: string;
    addon?: boolean;
  }) => Order;
};

const StoreContext = createContext<StoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => createDefaults());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed && Array.isArray(parsed.drafts) && Array.isArray(parsed.purchases)) {
          setState((current) => ({ ...current, ...parsed }));
        }
      }
    } catch {
      // A malformed local draft should never block the experience.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be full (for example after a large image upload); fail quietly.
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, description?: string, variant: Toast["variant"] = "success") => {
      const id = uid("toast");
      setToasts((current) => [...current.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id));
      }, 4200);
    },
    [],
  );

  const login = useCallback(({ email, name }: { email: string; name?: string }) => {
    const derivedName =
      name?.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
    setState((current) => ({
      ...current,
      user: {
        ...(current.user ?? demoUser),
        id: current.user?.id ?? uid("cus"),
        name: derivedName,
        email,
        phone: current.user?.phone ?? "",
        joined: current.user?.joined ?? new Date().toISOString().slice(0, 10),
        plan: "premium",
      },
    }));
  }, []);

  const signup = useCallback(({ name, email }: { name: string; email: string }) => {
    setState((current) => ({
      ...current,
      user: {
        id: uid("cus"),
        name,
        email,
        phone: "",
        joined: new Date().toISOString().slice(0, 10),
        plan: "free",
      },
    }));
  }, []);

  const logout = useCallback(() => {
    setState((current) => ({ ...current, user: null }));
  }, []);

  const updateProfile = useCallback((patch: Partial<User>) => {
    setState((current) => ({
      ...current,
      user: current.user ? { ...current.user, ...patch } : current.user,
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(createDefaults());
  }, []);

  const saveDraft = useCallback(
    (input: { id?: string; templateId: string; name: string; canvas: CanvasState; musicId: string }) => {
      const now = new Date().toISOString();
      const saved: Draft = {
        id: input.id ?? uid("draft"),
        templateId: input.templateId,
        name: input.name,
        canvas: input.canvas,
        musicId: input.musicId,
        updatedAt: now,
      };
      setState((current) => {
        const exists = current.drafts.some((draft) => draft.id === saved.id);
        return {
          ...current,
          drafts: exists
            ? current.drafts.map((draft) => (draft.id === saved.id ? saved : draft))
            : [saved, ...current.drafts],
        };
      });
      return saved;
    },
    [],
  );

  const deleteDraft = useCallback((id: string) => {
    setState((current) => ({ ...current, drafts: current.drafts.filter((draft) => draft.id !== id) }));
  }, []);

  const getDraft = useCallback(
    (id: string) => state.drafts.find((draft) => draft.id === id),
    [state.drafts],
  );

  const isPurchased = useCallback(
    (templateId: string) => state.purchases.some((purchase) => purchase.templateId === templateId),
    [state.purchases],
  );

  const getPurchase = useCallback(
    (templateId: string) => state.purchases.find((purchase) => purchase.templateId === templateId),
    [state.purchases],
  );

  const completePurchase = useCallback(
    (input: {
      template: Template;
      amount: number;
      plan: "premium" | "custom";
      method: Order["method"];
      email: string;
      customer: string;
      addon?: boolean;
    }) => {
      const suffix = String(Math.floor(1000 + Math.random() * 9000));
      const order: Order = {
        id: `IA-${suffix}`,
        customer: input.customer || "Guest",
        email: input.email,
        template: input.template.title,
        templateId: input.template.id,
        amount: input.amount,
        status: "Paid",
        method: input.method,
        date: new Date().toISOString().slice(0, 10),
      };
      setState((current) => {
        if (current.purchases.some((purchase) => purchase.templateId === input.template.id)) {
          return { ...current, orders: [order, ...current.orders] };
        }
        return {
          ...current,
          orders: [order, ...current.orders],
          purchases: [
            {
              id: uid("pur"),
              templateId: input.template.id,
              orderId: order.id,
              purchasedAt: new Date().toISOString(),
              amount: input.amount,
              plan: input.plan,
            },
            ...current.purchases,
          ],
        };
      });
      return order;
    },
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      hydrated,
      toasts,
      toast,
      dismissToast,
      login,
      signup,
      logout,
      updateProfile,
      resetDemo,
      saveDraft,
      deleteDraft,
      getDraft,
      isPurchased,
      getPurchase,
      completePurchase,
    }),
    [
      state,
      hydrated,
      toasts,
      toast,
      dismissToast,
      login,
      signup,
      logout,
      updateProfile,
      resetDemo,
      saveDraft,
      deleteDraft,
      getDraft,
      isPurchased,
      getPurchase,
      completePurchase,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside AppStoreProvider");
  return context;
}
