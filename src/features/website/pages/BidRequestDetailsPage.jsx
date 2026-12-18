import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { IconArrowLeft, IconHome } from '@tabler/icons-react'
import { getBiddingDetails, isAuthenticationError } from '../../../api/apiServices'
import { logoutUser } from '../../../redux/authSlice'

const getStatusLabel = (status) => (
  String(status).toLowerCase() === 'win or mature' ? 'Matured' : status
)

const normalizeKey = (key) => key.toLowerCase().replace(/[^a-z0-9]/g, '')

const getProperty = (item, aliases) => {
  if (!item || typeof item !== 'object') return undefined
  const aliasSet = new Set(aliases.map(normalizeKey))
  const entry = Object.entries(item).find(([key, value]) => (
    aliasSet.has(normalizeKey(key)) && value !== null && value !== undefined
  ))
  return entry?.[1]
}

const readBidRequestList = (response) => {
  const data = response?.data?.data ?? response?.data?.Data ?? response?.data
  if (Array.isArray(data)) return data

  if (data && typeof data === 'object') {
    const list = Object.entries(data).find(([key, value]) => (
      Array.isArray(value)
      && ['bidding', 'bidrequest', 'item', 'result', 'list']
        .some((term) => normalizeKey(key).includes(term))
    ))
    if (list) return list[1]
  }

  throw new Error("We couldn't load this bid request because its details are unavailable.")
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

const normalizeBidRequest = (item) => {
  const status = getProperty(item, ['statusName', 'status'])
  return {
    id: String(getProperty(item, ['biddingId', 'bidId', 'id']) ?? ''),
    bidderName: getProperty(item, ['clientName', 'bidderName'])
      || (getProperty(item, ['clientId']) !== undefined
        ? `Client ${getProperty(item, ['clientId'])}`
        : '—'),
    chassisNo: getProperty(item, ['chassisNo', 'chassisNumber']) || '—',
    biddingDate: getProperty(item, ['biddingDate', 'date']) || '',
    amount: getProperty(item, ['bidPrice', 'amount']) ?? 0,
    remark: getProperty(item, ['remark']) || '',
    status: String(status || 'Pending').trim(),
  }
}

const BidRequestDetailsPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const [request, setRequest] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const loadBidRequest = async () => {
      setIsLoading(true)
      setLoadError('')
      try {
        const response = await getBiddingDetails({ signal: controller.signal })
        if (controller.signal.aborted) return
        const responseData = response.data
        if (responseData?.isSuccess === false) {
          const error = new Error("We couldn't load this bid request. Please try again.")
          error.statusCode = responseData.statusCode
          throw error
        }
        const items = readBidRequestList(response)
        setRequest(items
          .map(normalizeBidRequest)
          .find((item) => item.id === id) || null)
      } catch (error) {
        if (controller.signal.aborted) return
        if (isAuthenticationError(error)) {
          dispatch(logoutUser())
        } else if (error.code !== 'ERR_CANCELED') {
          setLoadError("We couldn't load this bid request. Please refresh and try again.")
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadBidRequest()
    return () => controller.abort()
  }, [dispatch, id])

  return (
    <section className="dashboard-body bid-request-details-page" aria-labelledby="bid-request-details-title">
      <div className="breadcrumbTitle">
        <div className="LeftSection">
          <div className="breadcrumbBlock">
            <Link to="/product-list" aria-label="Stock list">
              <IconHome size={13} />
            </Link>
            <span>/</span>
            <Link to="/admin/bid-requests">View Bid Requests</Link>
            <span>/</span>
            <span>Details</span>
          </div>
          <div className="sectionTitle">
            <h3 id="bid-request-details-title">Bid Request Details</h3>
          </div>
        </div>
      </div>

      {isLoading ? (
        <section className="card bid-request-details-card">
          <h4>Loading bid request...</h4>
        </section>
      ) : loadError ? (
        <section className="card bid-request-details-card">
          <h4>{loadError}</h4>
        </section>
      ) : request ? (
        <section className="card bid-request-details-card" aria-label={`Bid request ${request.id}`}>
          <div className="bid-request-details-heading">
            <div>
              <span>Request ID</span>
              <h4>{request.id}</h4>
            </div>
            <span className={`bid-requests-status is-${request.status.toLowerCase()}`}>
              <span aria-hidden="true" />
              {getStatusLabel(request.status)}
            </span>
          </div>

          <dl className="bid-request-details-grid">
            <div>
              <dt>Bidder Name</dt>
              <dd>{request.bidderName}</dd>
            </div>
            <div>
              <dt>Chassis No</dt>
              <dd>{request.chassisNo}</dd>
            </div>
            <div>
              <dt>Bidding Date</dt>
              <dd>{formatDate(request.biddingDate)}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{formatAmount(request.amount)}</dd>
            </div>
            <div className="bid-request-details-remark">
              <dt>Remark</dt>
              <dd>{request.remark || '—'}</dd>
            </div>
          </dl>

          <Link className="btn btn-reset bid-request-details-back" to="/admin/bid-requests">
            <IconArrowLeft size={16} aria-hidden="true" />
            Back to Bid Requests
          </Link>
        </section>
      ) : (
        <section className="card bid-request-details-card">
          <h4>Bid request not found</h4>
          <Link className="btn btn-reset bid-request-details-back" to="/admin/bid-requests">
            <IconArrowLeft size={16} aria-hidden="true" />
            Back to Bid Requests
          </Link>
        </section>
      )}
    </section>
  )
}

export default BidRequestDetailsPage
