import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { getBodyTypes, getBrandProducts, getFilterData, getUserProfile, logoutAccount } from './api/apiServices'
import AppRoutes from './routes/AppRoutes'
import { logoutUser, setAuthSession } from './redux/authSlice'
import { setFilterData, setFilterError, setFilterLoading } from './redux/filterSlice'
import { isAdminRole, toProfileUser } from './utils/auth'

let websiteFiltersRequest

const requestWebsiteFilters = () => {
  if (!websiteFiltersRequest) {
    websiteFiltersRequest = Promise.all([
      getFilterData(),
      getBrandProducts(),
      getBodyTypes(),
    ]).finally(() => {
      websiteFiltersRequest = null
    })
  }

  return websiteFiltersRequest
}

const toMakersAndModels = (list) => {
  if (!Array.isArray(list)) throw new Error('Invalid brand products response.')

  const makers = []
  const model = []
  list.forEach((brand) => {
    makers.push({
      id: brand.brandId,
      name: brand.brandName,
      logo: brand.brandLogoUrl,
      totalProducts: Number(brand.total) || 0,
    })
    ;(brand.lstProductByBrand || []).forEach((item) => {
      model.push({
        id: item.productId,
        name: item.productName,
        makerId: item.brandId ?? brand.brandId,
        totalProducts: Number(item.total) || 0,
      })
    })
  })

  return { makers, model }
}

const toBodyTypes = (list) => {
  if (!Array.isArray(list)) throw new Error('Invalid body type response.')

  return list.map((bodyType) => ({
    id: bodyType.bodyTypeId,
    name: bodyType.bodyType || bodyType.bodyTypeEnglishName || bodyType.bodyTypeName,
    totalProducts: Number(bodyType.total) || 0,
  }))
}

const WebsiteFilterLoader = () => {
  const dispatch = useDispatch()
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname !== '/' && pathname !== '/product-list') return undefined

    let active = true
    const fetchFilters = async () => {
      dispatch(setFilterLoading(true))
      try {
        const [filterResponse, brandProductsResponse, bodyTypesResponse] =
          await requestWebsiteFilters()
        if (active) {
          dispatch(setFilterData({
            ...filterResponse.data.data,
            ...toMakersAndModels(brandProductsResponse.data?.data),
            bodyTypes: toBodyTypes(bodyTypesResponse.data?.data),
          }))
        }
      } catch {
        if (active) {
          dispatch(setFilterError("We couldn't load the search filters. Please refresh and try again."))
        }
      }
    }

    fetchFilters()
    return () => { active = false }
  }, [dispatch, pathname])

  return null
}

const AuthSession = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken')
    if (!accessToken) return undefined

    let active = true
    getUserProfile(accessToken)
      .then((response) => {
        if (!active || !localStorage.getItem('accessToken')) return
        const user = toProfileUser(response.data?.data)
        if (response.data?.isSuccess && user && user.isAuthenticated !== false) {
          dispatch(setAuthSession(user))
        } else {
          dispatch(logoutUser())
        }
      })
      .catch(() => {
        if (active) dispatch(logoutUser())
      })

    return () => { active = false }
  }, [dispatch])

  return null
}

// An admin session stays on /admin routes only. Opening any public route
// logs the admin out and clears the access token and refresh token.
const AdminPublicLogout = () => {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const { isAuthenticated, role } = useSelector((state) => state.auth)

  useEffect(() => {
    if (!isAuthenticated || !isAdminRole(role)) return
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return

    const accessToken = localStorage.getItem('accessToken')
    if (accessToken) logoutAccount(accessToken).catch(() => {})
    dispatch(logoutUser())
  }, [dispatch, isAuthenticated, role, pathname])

  return null
}

const App = () => (
  <BrowserRouter>
    <AuthSession />
    <AdminPublicLogout />
    <WebsiteFilterLoader />
    <AppRoutes />
  </BrowserRouter>
)

export default App
