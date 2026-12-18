import { /* useCallback, */ useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { IconCheck, IconChevronDown, IconHome, IconSearch } from '@tabler/icons-react'
import { SearchSelect } from '../../../components/inputs/SearchSelect'
import DateRangePicker from '../../../components/inputs/DateRangePicker'
import {
  addBiddingRemark,
  getBiddingDataFilters,
  getBiddingDetails,
  getBiddingDetailsByStockId,
  /* getChassisNoSuggestions, */
  isAuthenticationError,
  updateBiddingStatus,
} from '../../../api/apiServices'
import { logoutUser } from '../../../redux/authSlice'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const createDefaultFilters = () => {
  return {
    clientId: '',
    chassisNo: '',
    stockId: '',
    dateFrom: '',
    dateTo: '',
  }
}

const getPageNumbers = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1)

  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= total)
    .sort((first, second) => first - second)
  const result = []

  sorted.forEach((pageNumber, index) => {
    if (index > 0 && pageNumber - sorted[index - 1] > 1) {
      result.push(`gap-${pageNumber}`)
    }
    result.push(pageNumber)
  })

  return result
}

const formatAmount = (amount) => {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  })
  const value = String(amount ?? 0)
  return /^-?\d+$/.test(value)
    ? formatter.format(BigInt(value))
    : formatter.format(Number(amount) || 0)
}

const formatDate = (date) => {
  if (!date) return '—'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const normalizeKey = (key) => key.toLowerCase().replace(/[^a-z0-9]/g, '')

const getProperty = (item, aliases) => {
  if (!item || typeof item !== 'object') return undefined
  const entries = Object.entries(item)
  for (const alias of aliases) {
    const normalizedAlias = normalizeKey(alias)
    const entry = entries.find(([key, value]) => (
      normalizeKey(key) === normalizedAlias && value !== null && value !== undefined
    ))
    if (entry) return entry[1]
  }
  return undefined
}

const displayStatusLabel = (label) => (
  String(label).trim().toLowerCase() === 'win or mature' ? 'Matured' : String(label).trim()
)

const getStatusClassName = (status) => {
  const normalized = String(status).trim().toLowerCase().replace(/[\s_-]/g, '')
  const knownStatusClasses = {
    onprocess: 'on-process',
    inprogress: 'in-progress',
    on: 'active',
    loss: 'loss',
    win: 'win',
    cancled: 'canceled',
    canceled: 'canceled',
    cancelled: 'canceled',
    winormature: 'matured',
  }
  return knownStatusClasses[normalized] || normalized.replace(/\s+/g, '-')
}

const getArrayByKey = (data, terms) => {
  if (!data || typeof data !== 'object') return null
  const entry = Object.entries(data).find(([key, value]) => (
    Array.isArray(value) && terms.some((term) => normalizeKey(key).includes(term))
  ))
  return entry?.[1] ?? null
}

const normalizeFilterOptions = (items, type) => items.map((item) => {
  if (typeof item === 'string' || typeof item === 'number') {
    return {
      value: String(item),
      label: type === 'status' ? displayStatusLabel(item) : String(item),
    }
  }
  const id = type === 'client'
    ? getProperty(item, ['clientId', 'customerId', 'id', 'value'])
    : getProperty(item, ['statusId', 'id', 'value'])
  const label = type === 'client'
    ? getProperty(item, ['clientName', 'customerName', 'name', 'label'])
    : getProperty(item, ['statusName', 'status', 'name', 'label'])
  if (id === undefined || label === undefined || String(label).trim() === '') return null
  return {
    value: String(id),
    label: type === 'status' ? displayStatusLabel(label) : String(label).trim(),
  }
}).filter(Boolean)

const readFilterOptions = (response) => {
  const data = response?.data?.data
  const clients = Array.isArray(data?.clients)
    ? data.clients
    : getArrayByKey(data, ['client', 'customer'])
  const statuses = Array.isArray(data?.status)
    ? data.status
    : getArrayByKey(data, ['status'])
  if (!clients?.length || !statuses?.length) {
    throw new Error("Filter options aren't available right now. Please refresh and try again.")
  }
  const options = {
    clients: normalizeFilterOptions(clients, 'client'),
    statuses: normalizeFilterOptions(statuses, 'status'),
  }
  if (!options.clients.length || !options.statuses.length) {
    throw new Error("Filter options aren't available right now. Please refresh and try again.")
  }
  return options
}

const readStatusOptionsFromBids = (items) => {
  const statuses = new Map()
  items.forEach((item) => {
    const id = getProperty(item, ['statusId'])
    const label = getProperty(item, ['statusName', 'status'])
    if (id === undefined || label === undefined || String(label).trim() === '') return

    const value = String(id)
    if (!statuses.has(value)) {
      statuses.set(value, {
        value,
        label: displayStatusLabel(label),
      })
    }
  })
  return [...statuses.values()]
}

/*
const readChassisSuggestions = (response) => {
  const data = response?.data?.data
  const suggestions = Array.isArray(data)
    ? data
    : getArrayByKey(data, ['chassis', 'suggestion', 'item', 'result', 'data']) || []
  return normalizeFilterOptions(
    suggestions.map((item) => (
      typeof item === 'string' ? item : {
        id: getProperty(item, ['chassisNo', 'chassisNumber', 'value', 'id']),
        name: getProperty(item, ['chassisNo', 'chassisNumber', 'name', 'label']),
      }
    )),
    'client',
  )
}
*/

const readBidRequestList = (response) => {
  const data = response?.data?.data
  if (Array.isArray(data)) return data
  const list = getArrayByKey(data, ['bidding', 'bidrequest', 'item', 'result', 'list'])
  if (list) return list
  throw new Error("We couldn't load bid requests because the response was incomplete.")
}

const normalizeBidRequest = (item, statusOptions = []) => {
  const rawStatusId = getProperty(item, ['statusId'])
  const rawStatus = getProperty(item, ['statusName', 'status'])
  const matchedStatus = statusOptions.find((option) => (
    (rawStatusId !== undefined && option.value === String(rawStatusId))
    || (rawStatus && option.label.toLowerCase() === displayStatusLabel(rawStatus).toLowerCase())
  ))
  const fallbackStatus = statusOptions.find((option) => option.label.toLowerCase() === 'pending')
  const selectedStatus = matchedStatus || (rawStatus ? null : fallbackStatus)
  const biddingId = getProperty(item, ['biddingId', 'bidId', 'id'])
  const clientId = getProperty(item, ['clientId'])

  return {
    id: String(biddingId),
    biddingId,
    clientId: String(clientId ?? ''),
    bidderName: getProperty(item, ['clientName', 'bidderName'])
      || (clientId !== undefined ? `Client ${clientId}` : '—'),
    chassisNo: getProperty(item, ['chassisNo', 'chassisNumber']) || '—',
    stockId: getProperty(item, ['stockId']) ?? '—',
    biddingDate: getProperty(item, ['biddingDate', 'date']) || '',
    amount: getProperty(item, ['bidPrice', 'amount']) ?? 0,
    remark: getProperty(item, ['remark']) || '',
    statusId: selectedStatus?.value ?? (rawStatusId === undefined ? '' : String(rawStatusId)),
    status: selectedStatus?.label || displayStatusLabel(rawStatus || 'Pending'),
  }
}

const getDateFilterValue = (value) => {
  if (!value) return ''
  const dateText = String(value)
  if (/^\d{4}-\d{2}-\d{2}/.test(dateText)) return dateText.slice(0, 10)

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const filterBidRequests = (items, filters) => {
  const clientId = String(filters.clientId ?? '')
  const chassisNo = String(filters.chassisNo ?? '').trim().toLowerCase()

  return items.filter((item) => {
    if (clientId && String(getProperty(item, ['clientId']) ?? '') !== clientId) return false
    if (chassisNo) {
      const itemChassisNo = String(getProperty(item, ['chassisNo', 'chassisNumber']) ?? '').toLowerCase()
      if (!itemChassisNo.includes(chassisNo)) return false
    }

    if (filters.dateFrom || filters.dateTo) {
      const biddingDate = getDateFilterValue(getProperty(item, ['biddingDate', 'date']))
      if (!biddingDate) return false
      if (filters.dateFrom && biddingDate < filters.dateFrom) return false
      if (filters.dateTo && biddingDate > filters.dateTo) return false
    }

    return true
  })
}

const requestBidDetails = (filters = {}, signal) => {
  const stockId = String(filters.stockId ?? '').trim()
  if (stockId) return getBiddingDetailsByStockId(stockId, { signal })

  return getBiddingDetails({ signal })
}

const getMenuPosition = (trigger, optionCount, minWidth = 0) => {
  const bounds = trigger.getBoundingClientRect()
  const menuWidth = Math.max(bounds.width, minWidth)
  const menuHeight = Math.min(optionCount * 38 + 12, window.innerHeight - 16, 240)
  const openAbove = window.innerHeight - bounds.bottom < menuHeight + 8
    && bounds.top > menuHeight + 8
  const top = openAbove ? bounds.top - menuHeight - 4 : bounds.bottom + 4
  const left = Math.min(bounds.left, window.innerWidth - menuWidth - 8)

  return {
    top: Math.max(8, Math.min(top, window.innerHeight - menuHeight - 8)),
    left: Math.max(8, left),
    width: menuWidth,
  }
}

const DropdownSelect = ({
  ariaLabel,
  value,
  options,
  onChange,
  wrapperClassName = '',
  triggerClassName = '',
  menuMinWidth,
  variant = 'default',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [menuPosition, setMenuPosition] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const optionRefs = useRef([])
  const menuId = useId()
  const selectedIndex = Math.max(options.findIndex((option) => String(option.value) === String(value)), 0)
  const selectedOption = options[selectedIndex]

  const openMenu = () => {
    const trigger = triggerRef.current
    if (!trigger || disabled || options.length === 0) return

    setMenuPosition(getMenuPosition(trigger, options.length, menuMinWidth))
    setActiveIndex(selectedIndex)
    setIsOpen(true)
  }

  useEffect(() => {
    if (!isOpen) return undefined

    const closeOnOutsidePointer = (event) => {
      if (!triggerRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const repositionMenu = () => {
      const trigger = triggerRef.current
      if (!trigger) {
        setIsOpen(false)
        return
      }

      const bounds = trigger.getBoundingClientRect()
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        setIsOpen(false)
        return
      }
      setMenuPosition(getMenuPosition(trigger, options.length, menuMinWidth))
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    window.addEventListener('resize', repositionMenu)
    window.addEventListener('scroll', repositionMenu, true)

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      window.removeEventListener('resize', repositionMenu)
      window.removeEventListener('scroll', repositionMenu, true)
    }
  }, [isOpen, menuMinWidth, options.length])

  useEffect(() => {
    if (isOpen) optionRefs.current[activeIndex]?.focus({ preventScroll: true })
  }, [activeIndex, isOpen])

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!isOpen) openMenu()
    }
  }

  const handleOptionKeyDown = (event, index) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index + direction + options.length) % options.length)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActiveIndex(event.key === 'Home' ? 0 : options.length - 1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu(true)
    } else if (event.key === 'Tab') {
      closeMenu()
    }
  }

  const selectOption = (option) => {
    onChange(option.value)
    closeMenu(true)
  }

  return (
    <div className={`dropdown-select ${wrapperClassName}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className={`dropdown-select__trigger ${triggerClassName}`.trim()}
        disabled={disabled}
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => (isOpen ? closeMenu() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{selectedOption?.label}</span>
        <IconChevronDown size={14} aria-hidden="true" />
      </button>
      {isOpen && menuPosition && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          className="dropdown-select__menu"
          role="listbox"
          aria-label={ariaLabel}
          style={menuPosition}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              ref={(element) => { optionRefs.current[index] = element }}
              type="button"
              className="dropdown-select__option"
              role="option"
              aria-selected={String(option.value) === String(value)}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => selectOption(option)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
            >
              {variant === 'status' ? (
                <span className="dropdown-select__option-label">
                  <span
                    className={`dropdown-select__status-dot is-${getStatusClassName(option.label)}`}
                    aria-hidden="true"
                  />
                  {option.label}
                </span>
              ) : (
                <span>{option.label}</span>
              )}
              {String(option.value) === String(value) && <IconCheck size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}

const BidRequestsPage = () => {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const searchControllerRef = useRef(null)
  /*
  const chassisControllerRef = useRef(null)
  const allChassisOptionsRef = useRef([])
  */
  const appliedFiltersRef = useRef(createDefaultFilters())
  const [bidRequests, setBidRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filterLoadError, setFilterLoadError] = useState('')
  const [clientOptions, setClientOptions] = useState([])
  const [statusOptions, setStatusOptions] = useState([])
  /*
  const [chassisOptions, setChassisOptions] = useState([])
  const [isChassisLoading, setIsChassisLoading] = useState(false)
  */
  const [remarkDrafts, setRemarkDrafts] = useState({})
  const [savingRemarkId, setSavingRemarkId] = useState(null)
  const [remarkSaveMessages, setRemarkSaveMessages] = useState({})
  const [editingRemarkId, setEditingRemarkId] = useState(null)
  const [savingStatusId, setSavingStatusId] = useState(null)
  const [statusSaveMessages, setStatusSaveMessages] = useState({})
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
  const [filters, setFilters] = useState(() => ({
    ...createDefaultFilters(),
    stockId: new URLSearchParams(location.search).get('stockId') ?? '',
  }))

  useEffect(() => {
    const controller = new AbortController()
    /*
    const chassisLoadController = new AbortController()
    chassisControllerRef.current = chassisLoadController
    */

    const loadInitialData = async () => {
      const defaultFilters = {
        ...createDefaultFilters(),
        stockId: new URLSearchParams(location.search).get('stockId') ?? '',
      }
      setFilters(defaultFilters)
      setIsLoading(true)
      setLoadError('')
      setFilterLoadError('')
      const [filtersResult, requestsResult] = await Promise.allSettled([
        Promise.resolve().then(() => getBiddingDataFilters({ signal: controller.signal })),
        Promise.resolve().then(() => requestBidDetails(defaultFilters, controller.signal)),
        /*
        Promise.resolve().then(() => getChassisNoSuggestions('', {
          signal: chassisLoadController.signal,
        })),
        */
      ])
      if (controller.signal.aborted) return

      let loadedStatuses = []
      if (filtersResult.status === 'fulfilled') {
        try {
          const responseData = filtersResult.value.data
          if (responseData?.isSuccess === false) {
            const error = new Error("We couldn't load filter options. Please refresh and try again.")
            error.statusCode = responseData.statusCode
            throw error
          }
          const options = readFilterOptions(filtersResult.value)
          setClientOptions(options.clients)
          setStatusOptions(options.statuses)
          loadedStatuses = options.statuses
        } catch (error) {
          if (isAuthenticationError(error)) {
            dispatch(logoutUser())
          } else {
            setFilterLoadError("We couldn't load filter options. Please refresh and try again.")
          }
        }
      } else if (filtersResult.reason?.code !== 'ERR_CANCELED') {
        if (isAuthenticationError(filtersResult.reason)) {
          dispatch(logoutUser())
        } else {
          setFilterLoadError("We couldn't load filter options. Please refresh and try again.")
        }
      }

      /*
      if (chassisResult.status === 'fulfilled') {
        try {
          const responseData = chassisResult.value.data
          if (responseData?.isSuccess === false) {
            const error = new Error("We couldn't load chassis suggestions. Please try again.")
            error.statusCode = responseData.statusCode
            throw error
          }
          const options = readChassisSuggestions(chassisResult.value)
          allChassisOptionsRef.current = options
          setChassisOptions(options)
        } catch (error) {
          if (isAuthenticationError(error)) {
            dispatch(logoutUser())
          } else {
            setFilterLoadError("We couldn't load chassis suggestions. Please try again.")
          }
        }
      } else if (chassisResult.reason?.code !== 'ERR_CANCELED') {
        if (isAuthenticationError(chassisResult.reason)) {
          dispatch(logoutUser())
        } else {
          setFilterLoadError("We couldn't load chassis suggestions. Please try again.")
        }
      }
      */

      if (requestsResult.status === 'fulfilled') {
        try {
          const responseData = requestsResult.value.data
          if (responseData?.isSuccess === false) {
            const error = new Error("We couldn't load bid requests. Please refresh and try again.")
            error.statusCode = responseData.statusCode
            throw error
          }
          const items = readBidRequestList(requestsResult.value)
          appliedFiltersRef.current = defaultFilters
          if (!loadedStatuses.length) {
            loadedStatuses = readStatusOptionsFromBids(items)
            setStatusOptions(loadedStatuses)
          }
          setBidRequests(items.map((item) => normalizeBidRequest(item, loadedStatuses)))
        } catch (error) {
          if (isAuthenticationError(error)) {
            dispatch(logoutUser())
          } else {
            setLoadError("We couldn't load bid requests. Please refresh and try again.")
          }
        }
      } else if (requestsResult.reason?.code !== 'ERR_CANCELED') {
        if (isAuthenticationError(requestsResult.reason)) {
          dispatch(logoutUser())
        } else {
          setLoadError("We couldn't load bid requests. Please refresh and try again.")
        }
      }
      if (!controller.signal.aborted) setIsLoading(false)
    }

    loadInitialData()
    return () => {
      controller.abort()
      // chassisLoadController.abort()
    }
  }, [dispatch, location.pathname, location.search, location.hash])

  useEffect(() => () => {
    searchControllerRef.current?.abort()
    // chassisControllerRef.current?.abort()
  }, [])

  const filteredRequests = bidRequests
  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const firstItemIndex = (currentPage - 1) * pageSize
  const visibleRequests = useMemo(
    () => filteredRequests.slice(firstItemIndex, firstItemIndex + pageSize),
    [filteredRequests, firstItemIndex, pageSize],
  )
  const updateRemarkDraft = (id, remark) => {
    setRemarkDrafts((current) => ({ ...current, [id]: remark }))
    setRemarkSaveMessages((current) => ({ ...current, [id]: '' }))
  }

  const changeStatus = async (request, statusId) => {
    if (!statusId || String(statusId) === request.statusId) return

    setSavingStatusId(request.id)
    setStatusSaveMessages((current) => ({ ...current, [request.id]: '' }))
    let statusUpdated = false
    try {
      const response = await updateBiddingStatus([{
        id: request.biddingId,
        statusId: Number(statusId),
      }])
      const responseData = response.data
      if (responseData?.isSuccess === false) {
        const error = new Error("We couldn't update the bid status. Please try again.")
        error.statusCode = responseData?.statusCode
        throw error
      }
      statusUpdated = true
      const status = statusOptions.find((option) => option.value === String(statusId))
      setBidRequests((current) => current.map((item) => (
        item.id === request.id
          ? { ...item, statusId: String(statusId), status: status?.label || item.status }
          : item
      )))

      const appliedFilters = appliedFiltersRef.current
      const refreshedResponse = await requestBidDetails(appliedFilters)
      if (refreshedResponse.data?.isSuccess === false) {
        throw new Error("The bid status was updated, but we couldn't refresh the list.")
      }
      const refreshedItems = filterBidRequests(
        readBidRequestList(refreshedResponse),
        appliedFilters,
      )
      const uniqueItems = [...new Map(refreshedItems.map((item) => [
        String(getProperty(item, ['biddingId', 'bidId', 'id'])),
        item,
      ])).values()]
      setBidRequests(uniqueItems.map((item) => normalizeBidRequest(item, statusOptions)))
    } catch (error) {
      if (isAuthenticationError(error)) {
        dispatch(logoutUser())
      } else {
        setStatusSaveMessages((current) => ({
          ...current,
          [request.id]: statusUpdated
            ? "The bid status was updated, but we couldn't refresh the list. Please refresh the page."
            : "We couldn't update the bid status. Please try again.",
        }))
      }
    } finally {
      setSavingStatusId(null)
    }
  }

  const saveRemark = async (request) => {
    const { id } = request
    const remark = remarkDrafts[id]
    if (remark === undefined) return

    setSavingRemarkId(id)
    setRemarkSaveMessages((current) => ({ ...current, [id]: '' }))
    try {
      const response = await addBiddingRemark(request.biddingId, remark)
      const responseData = response.data
      if (responseData?.isSuccess !== true) {
        const error = new Error("We couldn't save the remark. Please try again.")
        error.statusCode = responseData?.statusCode
        throw error
      }

      setBidRequests((current) => current.map((item) => (
        item.id === id ? { ...item, remark } : item
      )))
      setRemarkDrafts((current) => {
        const next = { ...current }
        delete next[id]
        return next
      })
      setRemarkSaveMessages((current) => ({
        ...current,
        [id]: 'Remark saved successfully.',
      }))
      setEditingRemarkId(null)
    } catch (error) {
      if (isAuthenticationError(error)) {
        dispatch(logoutUser())
      } else {
        setRemarkSaveMessages((current) => ({
          ...current,
          [id]: "We couldn't save the remark. Please try again.",
        }))
      }
    } finally {
      setSavingRemarkId(null)
    }

  }

  const changePageSize = (size) => {
    setPageSize(size)
    setPage(1)
  }

  const searchBidRequests = async (event, searchFilters = filters) => {
    event?.preventDefault()
    setPage(1)
    searchControllerRef.current?.abort()
    const controller = new AbortController()
    searchControllerRef.current = controller
    setIsLoading(true)
    setLoadError('')
    try {
      const response = await requestBidDetails(searchFilters, controller.signal)
      if (controller.signal.aborted) return

      if (response.data?.isSuccess === false) {
        const error = new Error("We couldn't search bid requests. Please try again.")
        error.statusCode = response.data.statusCode
        throw error
      }
      const responseItems = readBidRequestList(response)
      const items = String(searchFilters.stockId ?? '').trim()
        ? responseItems
        : filterBidRequests(responseItems, searchFilters)
      const uniqueItems = [...new Map(items.map((item) => [
        String(getProperty(item, ['biddingId', 'bidId', 'id'])),
        item,
      ])).values()]
      setBidRequests(uniqueItems.map((item) => normalizeBidRequest(item, statusOptions)))
      appliedFiltersRef.current = { ...searchFilters }
    } catch (error) {
      if (error.code === 'ERR_CANCELED' || controller.signal.aborted) return
      if (isAuthenticationError(error)) {
        dispatch(logoutUser())
      } else {
        setLoadError("We couldn't search bid requests. Please try again.")
      }
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }

  const showStockBidRequests = (stockId) => {
    setPage(1)
    const search = new URLSearchParams({ stockId: String(stockId) }).toString()
    navigate({ pathname: location.pathname, search: `?${search}` })
  }

  /*
  const searchChassis = useCallback(async (chassisNo) => {
    chassisControllerRef.current?.abort()
    setFilterLoadError('')
    const searchTerm = String(chassisNo ?? '').trim()
    if (!searchTerm) {
      setChassisOptions(allChassisOptionsRef.current)
      setIsChassisLoading(false)
      return
    }

    setChassisOptions([])
    const controller = new AbortController()
    chassisControllerRef.current = controller
    setIsChassisLoading(true)
    try {
      const response = await getChassisNoSuggestions(searchTerm, { signal: controller.signal })
      if (controller.signal.aborted) return
      if (response.data?.isSuccess === false) {
        const error = new Error("We couldn't load chassis suggestions. Please try again.")
        error.statusCode = response.data.statusCode
        throw error
      }
      setChassisOptions(readChassisSuggestions(response))
    } catch (error) {
      if (error.code === 'ERR_CANCELED' || controller.signal.aborted) return
      if (isAuthenticationError(error)) {
        dispatch(logoutUser())
      } else {
        setFilterLoadError("We couldn't load chassis suggestions. Please try again.")
      }
    } finally {
      if (!controller.signal.aborted) setIsChassisLoading(false)
    }
  }, [location.hash, location.pathname, location.search, navigate])
  */

  const clearFilters = async () => {
    const defaultFilters = createDefaultFilters()
    setFilters(defaultFilters)
    setPage(1)
    // chassisControllerRef.current?.abort()
    // setChassisOptions(allChassisOptionsRef.current)
    setFilterLoadError('')
    const searchParams = new URLSearchParams(location.search)
    if (searchParams.has('stockId')) {
      searchParams.delete('stockId')
      const search = searchParams.toString()
      navigate({
        pathname: location.pathname,
        search: search ? `?${search}` : '',
      }, { replace: true })
      return
    }
    setIsLoading(true)
    setLoadError('')
    searchControllerRef.current?.abort()
    const controller = new AbortController()
    searchControllerRef.current = controller
    try {
      const response = await getBiddingDetails({ signal: controller.signal })
      if (controller.signal.aborted) return
      if (response.data?.isSuccess === false) {
        const error = new Error("We couldn't load bid requests. Please refresh and try again.")
        error.statusCode = response.data.statusCode
        throw error
      }
      setBidRequests(readBidRequestList(response).map((item) => normalizeBidRequest(item, statusOptions)))
      appliedFiltersRef.current = defaultFilters
    } catch (error) {
      if (error.code === 'ERR_CANCELED' || controller.signal.aborted) return
      if (isAuthenticationError(error)) {
        dispatch(logoutUser())
      } else {
        setLoadError("We couldn't load bid requests. Please refresh and try again.")
      }
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }

  const selectFilter = (name) => (event) => {
    setFilters((current) => ({ ...current, [name]: event.target.value }))
  }

  return (
    <section className="dashboard-body bid-requests-page" aria-labelledby="bid-requests-title">
      <div className="breadcrumbTitle">
        <div className="LeftSection">
          <div className="breadcrumbBlock">
            <Link to="/product-list" aria-label="Stock list">
              <IconHome size={13} />
            </Link>
            <span>/</span>
            <span>View Bid Requests</span>
          </div>
          <div className="sectionTitle">
            <h3 id="bid-requests-title">View Bid Requests</h3>
          </div>
        </div>
      </div>

      <form className="card bid-requests-filter-card" onSubmit={searchBidRequests}>
        <div className="bid-requests-filter-grid">
          {/* Chassis number search is disabled temporarily; restore when needed.
          <SearchSelect
            label="Chassis Number"
            name="chassisNo"
            value={filters.chassisNo}
            onChange={selectFilter('chassisNo')}
            options={chassisOptions}
            placeholder="Search chassis number"
            onSearch={searchChassis}
            searchLoading={isChassisLoading}
          />
          */}
          <SearchSelect
            label="Client Name"
            name="clientId"
            value={filters.clientId}
            onChange={selectFilter('clientId')}
            options={clientOptions}
            placeholder="All clients"
            maxVisible={40}
          />
          <div className="form-group bid-requests-stock-search">
            <label className="form-label" htmlFor="bid-filter-stock-id">Stock ID</label>
            <div className="input-box has-left-icon">
              <IconSearch className="left-icon" size={16} aria-hidden="true" />
              <input
                id="bid-filter-stock-id"
                name="stockId"
                type="search"
                value={filters.stockId}
                onChange={selectFilter('stockId')}
                placeholder="Search by stock ID"
                autoComplete="off"
              />
            </div>
          </div>
          <DateRangePicker
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onChange={(range) => setFilters((current) => ({ ...current, ...range }))}
          />
          <div className="bid-requests-filter-actions">
            <button className="btn btn-primary" type="submit" disabled={isLoading}>
              <IconSearch size={16} aria-hidden="true" />
              {isLoading ? 'Searching...' : 'Search'}
            </button>
            <button className="btn btn-reset" type="button" onClick={clearFilters}>
              Clear
            </button>
          </div>
        </div>
        {filterLoadError && <p className="bid-requests-remark-message" role="alert">{filterLoadError}</p>}
      </form>

      <section className="table-card bid-requests-card" aria-label="All bid requests">
        <div className="table-card-header">
          <h4 className="card-title">All Bid Requests</h4>
          <div className="header-right">
            <div className="total-records">
              Total Records: <strong>{filteredRequests.length}</strong>
            </div>
            <DropdownSelect
              ariaLabel="Rows per page"
              value={pageSize}
              options={PAGE_SIZE_OPTIONS.map((size) => ({ value: size, label: String(size) }))}
              onChange={changePageSize}
              wrapperClassName="page-size"
              triggerClassName="page-size-trigger"
              menuMinWidth={64}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="purchase-table purchase-table--wrap bid-requests-table">
            <thead>
              <tr>
                <th scope="col">Sr No</th>
                <th scope="col">Stock ID</th>
                {/* <th scope="col">Bidder Name</th> */}
                {/* <th scope="col">Chassis No</th> */}
                <th scope="col">Bidding Date</th>
                <th scope="col">Amount</th>
                {/* <th scope="col">Remark</th> */}
                {/* <th scope="col">Status</th> */}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="empty-purchases" colSpan={5}>Loading bid requests...</td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td className="empty-purchases" colSpan={5}>{loadError}</td>
                </tr>
              ) : visibleRequests.length > 0 ? visibleRequests.map((request, index) => (
                <tr key={request.id}>
                  <td>{firstItemIndex + index + 1}</td>
                  <td>
                    {String(filters.stockId ?? '').trim() === String(request.stockId) ? (
                      <span className="bid-requests-stock-value">{request.stockId}</span>
                    ) : (
                      <button
                        type="button"
                        className="bid-requests-stock-link"
                        aria-label={`View bid requests for stock ${request.stockId}`}
                        disabled={request.stockId === '—' || isLoading}
                        onClick={() => showStockBidRequests(request.stockId)}
                      >
                        {request.stockId}
                      </button>
                    )}
                  </td>
                  {/* <td className="bid-requests-bidder">{request.bidderName}</td> */}
                  {/* <td>
                    <button
                      type="button"
                      className="bid-requests-chassis-link"
                      disabled={request.chassisNo === '—'}
                      onClick={() => showChassisBidRequests(request.chassisNo)}
                    >
                      {request.chassisNo}
                    </button>
                  </td> */}
                  <td>{formatDate(request.biddingDate)}</td>
                  <td className="bid-requests-amount">{formatAmount(request.amount)}</td>
                  {/* <td className="bid-requests-remark">
                    <div className="bid-requests-remark-editor">
                      <input
                        className="bid-requests-remark-input"
                        type="text"
                        aria-label={`Remark for ${request.chassisNo}`}
                        value={remarkDrafts[request.id] ?? request.remark ?? ''}
                        onFocus={() => setEditingRemarkId(request.id)}
                        onChange={(event) => updateRemarkDraft(request.id, event.target.value)}
                      />
                      {editingRemarkId === request.id && (
                        <button
                          className="bid-requests-remark-save"
                          type="button"
                            disabled={
                              savingRemarkId !== null
                              || (remarkDrafts[request.id] ?? request.remark ?? '') === (request.remark ?? '')
                            }
                            onClick={() => saveRemark(request)}
                        >
                            {savingRemarkId === request.id ? 'Saving...' : 'Save'}
                        </button>
                      )}
                    </div>
                    {remarkSaveMessages[request.id] && (
                        <div
                          className="bid-requests-remark-message"
                          role={remarkDrafts[request.id] === undefined ? 'status' : 'alert'}
                        >
                          {remarkSaveMessages[request.id]}
                        </div>
                    )}
                  </td> */}
                  {/* <td>
                    <DropdownSelect
                      ariaLabel={`Status for ${request.chassisNo}`}
                      value={request.statusId}
                      options={statusOptions}
                      disabled={savingStatusId !== null || !request.statusId}
                      onChange={(statusId) => changeStatus(request, statusId)}
                      triggerClassName={`bid-requests-status-select is-${getStatusClassName(request.status)}`}
                      menuMinWidth={148}
                      variant="status"
                    />
                    {statusSaveMessages[request.id] && (
                      <div className="bid-requests-remark-message" role="alert">
                        {statusSaveMessages[request.id]}
                      </div>
                    )}
                  </td> */}
                </tr>
              )) : (
                <tr>
                  <td className="empty-purchases" colSpan={5}>No bid requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="purchase-footer">
          <div className="showing-text">
            Showing {filteredRequests.length === 0 ? 0 : firstItemIndex + 1} to{' '}
            {Math.min(firstItemIndex + pageSize, filteredRequests.length)} of {filteredRequests.length} entries
          </div>
          <div className="pagination">
            <button
              type="button"
              className="page-btn"
              disabled={currentPage <= 1 || filteredRequests.length === 0}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </button>
            {getPageNumbers(currentPage, totalPages).map((pageNumber) => (
              typeof pageNumber === 'string' ? (
                <span key={pageNumber} className="page-gap">…</span>
              ) : (
                <button
                  key={pageNumber}
                  type="button"
                  className={`page-btn${pageNumber === currentPage ? ' active' : ''}`}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              )
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={currentPage >= totalPages || filteredRequests.length === 0}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </footer>
      </section>

    </section>
  )
}

export default BidRequestsPage
