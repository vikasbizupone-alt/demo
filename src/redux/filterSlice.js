import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loading: true,
  error: null,
  makers: [],
  model: [],
  bodyTypes: [],
  fuelTypes: [],
  transmissions: [],
  bodyTypeCategory: [],
  country: [],
  port: [],
};

const filterSlice = createSlice({
  name: "filters",
  initialState,

  reducers: {
    setFilterLoading: (state, action) => {
      state.loading = action.payload;
    },

    setFilterData: (state, action) => {
      const data = action.payload || {};

      state.makers = data.makers || [];
      state.model = data.model || [];
      state.bodyTypes = data.bodyTypes ?? data.lstbodytype ?? [];
      state.fuelTypes = data.lstfuletype || [];
      state.transmissions = data.lsttransmission || [];
      state.bodyTypeCategory = data.lstBodyTypeCategory || [];
      state.country = data.lstCountry || [];
      state.port = data.lstPort || [];

      state.loading = false;
      state.error = null;
    },

    setFilterError: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    clearFilterError: (state) => {
      state.error = null;
    },

    resetFilterState: (state) => {
      state.loading = false;
      state.error = null;
      state.makers = [];
      state.model = [];
      state.bodyTypes = [];
      state.fuelTypes = [];
      state.transmissions = [];
      state.bodyTypeCategory = [];
      state.country = [];
      state.port = [];
    },
  },
});

export const {
  setFilterLoading,
  setFilterData,
  setFilterError,
  clearFilterError,
  resetFilterState,
} = filterSlice.actions;

export default filterSlice.reducer;
