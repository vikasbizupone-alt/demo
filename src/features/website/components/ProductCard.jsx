import {
  IconArrowRight,
  IconCalendar,
  IconEngine,
  IconGasStation,
  IconGauge,
  IconManualGearbox,
  IconSteeringWheel,
} from '@tabler/icons-react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import CardLike from './CardLike'

const ProductCard = ({ vehicle, image, view = 'grid', detailPath }) => {
  const { specs } = vehicle
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)
  const productLink = detailPath || `/product/${encodeURIComponent(vehicle.id)}`
  const cardLink = isAuthenticated
    ? productLink
    : {
        pathname: '/login',
        search: `?returnTo=${encodeURIComponent(productLink)}`,
      }
  const cardLinkState = isAuthenticated ? undefined : { returnTo: productLink }
  const idLabel = 'BIZ ID'
  const priceLabel = vehicle.priceText || `${vehicle.currency}${Number(vehicle.price || 0).toLocaleString()}`
  const ariaLabel = `View ${vehicle.title} details`

  if (view === 'list') {
    const chipRows = [
      [
        { Icon: IconGauge, label: specs.mileage },
        { Icon: IconCalendar, label: specs.year },
        { Icon: IconGasStation, label: specs.fuelType },
      ],
      [
        { Icon: IconEngine, label: `${specs.engineCc.toLocaleString()} cc` },
        { Icon: IconManualGearbox, label: specs.transmission },
        { Icon: IconSteeringWheel, label: specs.steering },
      ],
    ]

    return (
      <div className="product-card-link">
        <article className="product-row">
          <div className="product-row__media">
            <Link className="product-row__image" to={cardLink} state={cardLinkState} aria-label={ariaLabel}>
              <img
                src={image}
                alt={vehicle.title}
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />
              <span className="product-badge">{vehicle.maker}</span>
            </Link>
            <CardLike bizId={vehicle.bizId} />
          </div>

          <div className="product-row__main">
            <div className="product-row__head">
              <h3 className="product-row__title">{vehicle.title}</h3>
              <span className="product-row__bizid">{idLabel}: {vehicle.bizId}</span>
            </div>

            {chipRows.map((row, rowIndex) => (
              <div className="product-row__chips" key={`chip-row-${rowIndex}`}>
                {row.map(({ Icon, label }, chipIndex) => (
                  <span key={`chip-${rowIndex}-${chipIndex}-${String(label)}`}>
                    <Icon size={14} stroke={1.75} />
                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div className="product-row__price">
            <div className="product-price">
              <span className="product-price__label">Price</span>
              <span className="product-price__value">{priceLabel}</span>
            </div>
            <Link className="product-view-btn" to={cardLink} state={cardLinkState} aria-label={ariaLabel}>
              View
              <IconArrowRight size={14} stroke={2.25} />
            </Link>
          </div>
        </article>
      </div>
    )
  }

  return (
    <div className="product-card-link">
      <article className="product-card">
        <div className="product-card__media">
          <Link className="cardImg" to={cardLink} state={cardLinkState} aria-label={ariaLabel}>
            <img
              src={image}
              alt={vehicle.title}
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
            />
            <span className="product-badge">{vehicle.maker}</span>
          </Link>
          <CardLike bizId={vehicle.bizId} />
        </div>

        <div className="cardBody">
          <div className="cardHead">
            <p className="card-title">{vehicle.title}</p>
            <span className="bizid">{idLabel}: {vehicle.bizId}</span>
          </div>

          <div className="cardInfo">
            <div>
              <IconGauge size={15} stroke={1.75} />
              <p>{specs.mileage}</p>
            </div>

            <div>
              <IconGasStation size={15} stroke={1.75} />
              <p>{specs.fuelType}</p>
            </div>

            <div>
              <IconCalendar size={15} stroke={1.75} />
              <p>{specs.year}</p>
            </div>
          </div>

          <div className="cardBottom">
            <div className="product-price">
              <span className="product-price__label">Price</span>
              <span className="product-price__value">{priceLabel}</span>
            </div>
            <Link className="product-view-btn" to={cardLink} state={cardLinkState} aria-label={ariaLabel}>
              View
              <IconArrowRight size={14} stroke={2.25} />
            </Link>
          </div>
        </div>
      </article>
    </div>
  )
}

export default ProductCard
