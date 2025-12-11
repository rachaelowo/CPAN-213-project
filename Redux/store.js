import { configureStore } from '@reduxjs/toolkit';
import locationReducer from './locationSlice';
import contactsReducer from './contactsSlice';
import tipsReducer from './tipsSclice';


const store = configureStore({
  reducer: {
    location: locationReducer,
    contacts: contactsReducer,
    tips: tipsReducer,
  }
});

export default store;
