import { configureStore } from '@reduxjs/toolkit'
import authReducer from './redux/authSlice'
import filterReducer from './redux/filterSlice'
import productReducer from './redux/productSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    filters: filterReducer,
    products: productReducer,
  },
})
