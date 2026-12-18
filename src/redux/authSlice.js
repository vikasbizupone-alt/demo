import { createSlice } from '@reduxjs/toolkit'

const asStockList = (value) => (Array.isArray(value) ? value : [])

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    role: null,
    isAuthenticated: false,
    status: localStorage.getItem('accessToken') ? 'checking' : 'guest',
    productViews: [],
    productLikes: [],
  },
  reducers: {
    setAuthSession: (state, action) => {
      const user = action.payload ?? null
      state.user = user
      state.role = user?.role ?? user?.roleType ?? null
      state.isAuthenticated = user?.isAuthenticated !== false
      state.status = 'authenticated'
      state.productViews = asStockList(user?.lstStockView)
      state.productLikes = asStockList(user?.lstStockLikes)
    },
    setProductLike: (state, action) => {
      const stockId = Number(action.payload?.stockId)
      if (!Number.isFinite(stockId)) return

      const withoutStock = state.productLikes.filter((item) => Number(item?.stockId) !== stockId)
      state.productLikes = action.payload.isLike
        ? [...withoutStock, { stockId }]
        : withoutStock
    },
    setProductView: (state, action) => {
      const stockId = Number(action.payload?.stockId)
      if (!Number.isFinite(stockId)) return
      if (state.productViews.some((item) => Number(item?.stockId) === stockId)) return
      state.productViews.push({ stockId })
    },
    logoutUser: (state) => {
      state.user = null
      state.role = null
      state.isAuthenticated = false
      state.status = 'guest'
      state.productViews = []
      state.productLikes = []
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    },
  },
})

export const { setAuthSession, setProductLike, setProductView, logoutUser } = authSlice.actions
export default authSlice.reducer
