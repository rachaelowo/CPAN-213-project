import { createSlice } from '@reduxjs/toolkit';

const tipsSlice = createSlice({
  name: 'tips',
  initialState: {
    tips: [],
    news: [],
  },
  reducers: {
    setTips: (state, action) => {
      state.tips = action.payload;
    },

    clearTips: (state) => {
      state.tips = [];
    },

    addTip: (state, action) => {
      state.tips.push(action.payload);
    },

    setNews: (state, action) => {
      state.news = action.payload;
    },

    clearNews: (state) => {
      state.news = [];
    }
  }
});

export const { setTips, clearTips, addTip, setNews, clearNews } = tipsSlice.actions;
export default tipsSlice.reducer;
