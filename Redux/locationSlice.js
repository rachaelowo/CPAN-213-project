import { createSlice } from '@reduxjs/toolkit';

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    coords: null,
    tracking: false,
  },
  reducers: {
    setLocation: (state, action) => {
      state.coords = action.payload;
    },

    startTracking: (state) => {
      state.tracking = true;
    },

    stopTracking: (state) => {
      state.tracking = false;
    },

    clearLocation: (state) => {
      state.coords = null;
    },

    toggleTracking: (state) => {
      state.tracking = !state.tracking;
    }
  }
});

export const { 
  setLocation, 
  startTracking, 
  stopTracking, 
  clearLocation,
  toggleTracking  
} = locationSlice.actions;

export default locationSlice.reducer;
