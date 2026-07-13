import { create } from 'zustand';

export interface DesignElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  style: Record<string, unknown>;
  content: Record<string, unknown>;
  locked: boolean;
  visible: boolean;
}

export interface DesignState {
  generatorKey: string;
  themeId: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  sections: Record<string, unknown>;
  elements: DesignElement[];
  metadata: {
    width: number;
    height: number;
    orientation: 'portrait' | 'landscape';
  };
}

interface GeneratorState {
  currentProductId: string | null;
  designState: DesignState | null;
  isDirty: boolean;
  selectedElementId: string | null;
  zoom: number;

  setDesignState: (state: DesignState) => void;
  updateColors: (colors: Partial<DesignState['colors']>) => void;
  updateFonts: (fonts: Partial<DesignState['fonts']>) => void;
  updateElement: (id: string, updates: Partial<DesignElement>) => void;
  addElement: (element: DesignElement) => void;
  removeElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  setProductId: (id: string | null) => void;
  setDirty: (dirty: boolean) => void;
  reset: () => void;
}

const defaultDesignState: DesignState = {
  generatorKey: '',
  themeId: 'default',
  colors: {
    primary: '#3b82f6',
    secondary: '#64748b',
    accent: '#10b981',
    background: '#ffffff',
    text: '#1e293b',
  },
  fonts: {
    heading: 'Poppins',
    body: 'Inter',
  },
  sections: {},
  elements: [],
  metadata: {
    width: 1050,
    height: 600,
    orientation: 'landscape',
  },
};

export const useGeneratorStore = create<GeneratorState>((set) => ({
  currentProductId: null,
  designState: null,
  isDirty: false,
  selectedElementId: null,
  zoom: 100,

  setDesignState: (state) => set({ designState: state, isDirty: true }),
  updateColors: (colors) =>
    set((s) => ({
      designState: s.designState ? { ...s.designState, colors: { ...s.designState.colors, ...colors } } : null,
      isDirty: true,
    })),
  updateFonts: (fonts) =>
    set((s) => ({
      designState: s.designState ? { ...s.designState, fonts: { ...s.designState.fonts, ...fonts } } : null,
      isDirty: true,
    })),
  updateElement: (id, updates) =>
    set((s) => ({
      designState: s.designState
        ? {
            ...s.designState,
            elements: s.designState.elements.map((el) => (el.id === id ? { ...el, ...updates } : el)),
          }
        : null,
      isDirty: true,
    })),
  addElement: (element) =>
    set((s) => ({
      designState: s.designState
        ? { ...s.designState, elements: [...s.designState.elements, element] }
        : null,
      isDirty: true,
    })),
  removeElement: (id) =>
    set((s) => ({
      designState: s.designState
        ? { ...s.designState, elements: s.designState.elements.filter((el) => el.id !== id) }
        : null,
      isDirty: true,
      selectedElementId: s.selectedElementId === id ? null : s.selectedElementId,
    })),
  selectElement: (id) => set({ selectedElementId: id }),
  setZoom: (zoom) => set({ zoom }),
  setProductId: (id) => set({ currentProductId: id }),
  setDirty: (dirty) => set({ isDirty: dirty }),
  reset: () =>
    set({
      currentProductId: null,
      designState: null,
      isDirty: false,
      selectedElementId: null,
      zoom: 100,
    }),
}));
