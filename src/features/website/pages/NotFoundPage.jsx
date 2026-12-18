import { Link, useLocation } from 'react-router-dom'

const NotFoundPage = () => {
  const { pathname } = useLocation()

  return (
    <div className="not-found">
      <svg
        className="not-found__cat"
        viewBox="0 0 160 150"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className="not-found__cat-tail"
          d="M116 124 C150 124 158 92 140 78"
          fill="none"
          stroke="#313131"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <ellipse cx="80" cy="120" rx="40" ry="28" fill="#313131" />
        <ellipse cx="64" cy="142" rx="12" ry="7" fill="#3d3d3d" />
        <ellipse cx="96" cy="142" rx="12" ry="7" fill="#3d3d3d" />
        <path d="M46 46 L50 12 L76 34 Z" fill="#313131" />
        <path d="M114 46 L110 12 L84 34 Z" fill="#313131" />
        <path d="M54 38 L56 24 L68 33 Z" fill="#5a5a5a" />
        <path d="M106 38 L104 24 L92 33 Z" fill="#5a5a5a" />
        <ellipse cx="80" cy="62" rx="38" ry="32" fill="#313131" />
        <g className="not-found__cat-eye">
          <ellipse cx="65" cy="60" rx="8" ry="9" fill="#3ed919" />
          <ellipse cx="65" cy="60" rx="2.5" ry="7" fill="#111" />
        </g>
        <g className="not-found__cat-eye">
          <ellipse cx="95" cy="60" rx="8" ry="9" fill="#3ed919" />
          <ellipse cx="95" cy="60" rx="2.5" ry="7" fill="#111" />
        </g>
        <path d="M76 71 L84 71 L80 76 Z" fill="#ff8fa3" />
        <path
          d="M80 76 Q74 83 68 79 M80 76 Q86 83 92 79"
          fill="none"
          stroke="#9a9a9a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M58 73 L30 69 M58 78 L30 80 M102 73 L130 69 M102 78 L130 80"
          fill="none"
          stroke="#c4c4c4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <p className="not-found__code" aria-hidden="true">404</p>
      <h1 className="not-found__title">Page not found</h1>
      <p className="not-found__text">
        We couldn&apos;t find <span className="not-found__path">{pathname}</span>.
        It may have been moved, or the address may be incorrect.
      </p>
      <div className="not-found__actions">
        <Link to="/" className="app-btn app-btn--fill app-btn--pill not-found__btn">
          Go to home
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
