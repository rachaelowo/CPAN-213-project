import { createSlice } from '@reduxjs/toolkit';

const contactsSlice = createSlice({
  name: 'contacts',
  initialState: {
    list: [],
  },
  reducers: {
    addContact: (state, action) => {
      state.list.push(action.payload);
    },
    removeContact: (state, action) => {
      state.list = state.list.filter(c => c.id !== action.payload);
    },
    updateContact: (state, action) => {
      const index = state.list.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.list[index] = action.payload;
      }
    },
    setContacts: (state, action) => {
      state.list = action.payload;
    },
    clearContacts: (state) => {
      state.list = [];
    }
  }
});

export const { addContact, removeContact, updateContact, setContacts, clearContacts } = contactsSlice.actions;
export default contactsSlice.reducer;
