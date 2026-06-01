import { create } from 'zustand';
import { getMentions, getViralMentions } from '../api/feed';

const useFeedStore = create((set, get) => ({
  mentions: [],
  viralMentions: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },

  // Fetch mentions for a politician
  fetchMentions: async (slug, params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await getMentions(slug, params);
      set({
        mentions: response.data,
        pagination: response.pagination,
        loading: false,
      });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Fetch viral mentions for a politician
  fetchViralMentions: async (slug, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await getViralMentions(slug, limit);
      set({
        viralMentions: response.data,
        loading: false,
      });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Add a new mention (for real-time updates)
  addMention: (mention) => {
    set((state) => ({
      mentions: [mention, ...state.mentions].slice(0, state.pagination.limit),
    }));
  },

  // Clear feed data
  clearFeed: () => {
    set({
      mentions: [],
      viralMentions: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0,
      },
    });
  },
}));

export default useFeedStore;