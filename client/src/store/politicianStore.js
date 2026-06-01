import { create } from 'zustand';
import { getPoliticians, getPolitician } from '../api/politicians';

const usePoliticianStore = create((set, get) => ({
  politicians: [],
  currentPolitician: null,
  loading: false,
  error: null,

  // Fetch all politicians for the current user
  fetchPoliticians: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getPoliticians();
      set({ politicians: response.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Set the current politician by slug
  setCurrentPolitician: async (slug) => {
    set({ loading: true, error: null });
    try {
      const response = await getPolitician(slug);
      set({ currentPolitician: response.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Clear the current politician
  clearCurrentPolitician: () => {
    set({ currentPolitician: null });
  },

  // Add a new politician
  addPolitician: (politician) => {
    set((state) => ({
      politicians: [...state.politicians, politician],
    }));
  },

  // Update a politician
  updatePolitician: (updatedPolitician) => {
    set((state) => ({
      politicians: state.politicians.map((p) =>
        p.slug === updatedPolitician.slug ? updatedPolitician : p
      ),
      currentPolitician:
        state.currentPolitician?.slug === updatedPolitician.slug
          ? updatedPolitician
          : state.currentPolitician,
    }));
  },

  // Remove a politician
  removePolitician: (slug) => {
    set((state) => ({
      politicians: state.politicians.filter((p) => p.slug !== slug),
      currentPolitician: state.currentPolitician?.slug === slug ? null : state.currentPolitician,
    }));
  },
}));

export default usePoliticianStore;