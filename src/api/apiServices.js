import apiLayout from './apiLayout'
import api from './axios'

const AUTH_API_DELAY_MS = 1_000

const requireAccessToken = () => {
  const accessToken = localStorage.getItem('accessToken')?.trim()
  if (accessToken) return accessToken

  const error = new Error('Access token is required')
  error.code = 'AUTH_REQUIRED'
  throw error
}

const waitForAuthApiDelay = (signal) => {
  if (!localStorage.getItem('accessToken')) return Promise.resolve()

  let startedAt = Number(localStorage.getItem('authSessionStartedAt'))
  if (!startedAt) {
    startedAt = Date.now()
    localStorage.setItem('authSessionStartedAt', String(startedAt))
  }

  const remaining = startedAt + AUTH_API_DELAY_MS - Date.now()
  if (remaining <= 0) return Promise.resolve()

  return new Promise((resolve, reject) => {
    const cleanup = () => signal?.removeEventListener('abort', cancel)
    const timeout = setTimeout(() => {
      cleanup()
      resolve()
    }, 
    remaining
  )
    const cancel = () => {
      clearTimeout(timeout)
      cleanup()
      const error = new Error('Request canceled')
      error.code = 'ERR_CANCELED'
      reject(error)
    }

    if (signal?.aborted) cancel()
    else signal?.addEventListener('abort', cancel, { once: true })
  })
}

export const isAuthenticationError = (error) =>
  error?.code === 'AUTH_REQUIRED'
  || Number(error?.statusCode ?? error?.response?.status ?? error?.response?.data?.statusCode) === 401

export const adminLogin = async (data) => {
  const response = await api.post(apiLayout.adminLogin, data, { withCredentials: true })
  if (response.data?.isSuccess && response.data?.data?.authenticationResponse?.accessToken) {
    localStorage.setItem('authSessionStartedAt', String(Date.now()))
  }
  return response
}

export const registerUser = (data) =>
  api.post(apiLayout.register, data)

export const verifyRegistrationEmail = (otp, email) =>
  api.post(apiLayout.emailVerification, null, {
    params: { email, otp },
  })

export const resendRegistrationOtp = (email) =>
  api.patch(apiLayout.emailResendOtp, null, {
    params: { email },
  })

export const getAllCountries = () =>
  api.get(apiLayout.getAllCountries)

export const userLogin = async (data) => {
  const response = await api.post(apiLayout.userLogin, data, { withCredentials: true })
  if (response.data?.isSuccess && response.data?.data?.authenticationResponse?.accessToken) {
    localStorage.setItem('authSessionStartedAt', String(Date.now()))
  }
  return response
}

export const getUserProfile = (accessToken, { skipAuthRefresh = false } = {}) =>
  api.get(apiLayout.getUserProfile, {
    skipAuthRefresh,
    headers: { Authorization: `Bearer ${accessToken}` },
  })

export const logoutAccount = (accessToken) =>
  api.post(apiLayout.logout, {}, {
    withCredentials: true,
    skipAuthRefresh: true,
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  })

export const getFilterData = () => api.get(apiLayout.filterApi)

export const getBodyTypes = () => api.get(apiLayout.bodyTypesApi)

export const getBrandProducts = () => api.get(apiLayout.brandProductsApi)

export const getProductList = (params) =>
  api.get(apiLayout.productListing, { params })

export const addBiddingRequest = (data, accessToken) =>
  api.post(apiLayout.addBiddingRequest, data, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

export const addProductLike = (data, accessToken) =>
  api.post(apiLayout.addProductLike, data, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

export const addProductView = (data, accessToken, { signal } = {}) =>
  api.post(apiLayout.AddProductView, data, {
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })

export const addBiddingRemark = (biddingId, remark) => {
  const accessToken = requireAccessToken()
  return api.post(apiLayout.addBiddingRemark, { biddingId, remark }, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const getLatestBidPrice = (productId, { signal } = {}) =>
  api.get(apiLayout.getLatestBidPrice, {
    params: { PId: productId },
    signal,
  })

export const getBiddingDetails = async ({ signal } = {}) => {
  await waitForAuthApiDelay(signal)
  const accessToken = requireAccessToken()
  return api.get(apiLayout.getBiddingDetails, {
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const getBiddingDetailsByStockId = async (stockId, { signal } = {}) => {
  await waitForAuthApiDelay(signal)
  const accessToken = requireAccessToken()
  return api.get(apiLayout.getBiddingDetailsByStockId, {
    params: { stockId },
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const getBiddingDataFilters = async ({ signal } = {}) => {
  await waitForAuthApiDelay(signal)
  const accessToken = requireAccessToken()
  return api.get(apiLayout.getBiddingDataFilters, {
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const getChassisNoSuggestions = async (chassisNo, { signal } = {}) => {
  await waitForAuthApiDelay(signal)
  const accessToken = requireAccessToken()
  return api.get(apiLayout.getChassisNoSuggestions, {
    params: { ChassisNo: chassisNo },
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const updateBiddingStatus = (updates, { signal } = {}) => {
  const accessToken = requireAccessToken()
  return api.patch(apiLayout.updateBiddingStatus, updates, {
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export const getProductDetailsByProduct = (
  productId,
  { signal } = {},
) =>
  api.get(apiLayout.productDetailsByProduct, {
    params: { PID: productId },
    signal,
  })

export const getRussiaProductDetailsById = (
  productId,
  { signal, currencyCode = 'YEN', currencyValue = '1' } = {},
) =>
  api.get(apiLayout.russiaProductDetailsById, {
    params: {
      PId: productId,
      CurrencyCode: currencyCode,
      CurrencyValue: currencyValue,
    },
    signal,
  })
