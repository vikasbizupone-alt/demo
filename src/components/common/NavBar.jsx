import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useLocation } from 'react-router-dom'
import { IconChevronDown, IconLogout, IconMail, IconMenu2, IconPhone, IconTruckDelivery, IconUser, /* IconUserScan, */ IconX } from '@tabler/icons-react'
import logo from '../../assets/logo.svg'
import { contact } from '../../constants/contact'
import { navItems } from '../../constants/nav'
import { logoutAccount } from '../../api/apiServices'
import { logoutUser } from '../../redux/authSlice'
import { getUserDisplayName } from '../../utils/auth'
import ScreenLoader from './ScreenLoader'

const linkClass = ({ isActive }) => (isActive ? 'is-active' : undefined)
const isPlaceholderPath = (path) => path === '#' || path === '/#'
const overflowItems = navItems.slice(-3)
const russianLabels = {
  Home: 'Главная',
  'About Us': 'О компании',
  ' Stock List': 'Список автомобилей',
  'How to Buy': 'Как купить',
  Auction: 'Аукцион',
  Services: 'Услуги',
  Blogs: 'Блог',
  Video: 'Видео',
  'Bizupon Stock': 'Автомобили Bizupon',
  'By Stock': 'Автомобили в наличии',
  'By Auction': 'На аукционе',
  'Bizupon Auction': 'Аукцион Bizupon',
  'Auction Schedule': 'Расписание аукционов',
  'Auction Guide': 'Руководство по аукциону',
  'Auction Service': 'Аукционные услуги',
  'Auction Houses': 'Аукционные дома',
}

const NavBar = () => {
  const { pathname } = useLocation()
  const isRussian = pathname.toLowerCase().startsWith('/ru/')
  const getLabel = (label) => (isRussian ? russianLabels[label] || label : label)
  const getRussianPath = (path) => {
    if (!isRussian) return path
    if (path === '/about-us') return '/ru/about-us'
    if (path === '/services') return '/ru/services'
    return path
  }
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [expanded, setExpanded] = useState('')
  const dispatch = useDispatch()
  const { user, isAuthenticated, status } = useSelector((state) => state.auth)
  const auth = { isAuthenticated, status, fullName: getUserDisplayName(user) }

  const closeMenu = () => {
    setOpen(false)
    setExpanded('')
  }

  useEffect(() => {
    if (document.body.classList.contains('screen-loader-open')) return undefined
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      if (!document.body.classList.contains('screen-loader-open')) {
        document.body.style.overflow = ''
      }
    }
  }, [open, loggingOut])

  const handleLogout = async () => {
    const accessToken = localStorage.getItem('accessToken')
    closeMenu()
    setLoggingOut(true)
    try {
      await logoutAccount(accessToken)
    } catch {
    } finally {
      dispatch(logoutUser())
      setLoggingOut(false)
    }
  }

  return (
    <div className="header-inner header-nav-bar">
      {loggingOut && <ScreenLoader label="Signing out" />}
      <button
        type="button"
        className={`nav-backdrop${open ? ' is-open' : ''}`}
        aria-label={isRussian ? 'Закрыть меню' : 'Close menu'}
        onClick={closeMenu}
      />
      <div className="header-block">
        <NavLink to="/" className="header-logo-link" onClick={closeMenu}>
          <img src={logo} alt="Bizupon" />
        </NavLink>

        <nav className={`header-nav${open ? ' is-open' : ''}`}>
          <button type="button" className="nav-close" aria-label={isRussian ? 'Закрыть меню' : 'Close menu'} onClick={closeMenu}>
            <IconX size={22} />
          </button>
          <ul className="main-menu">
            {navItems.map((item) => (
              <li
                key={item.label}
                className={[
                  item.mega ? 'has-children has-mega' : item.links ? 'has-children' : '',
                  overflowItems.some((extra) => extra.label === item.label) ? 'is-collapsed' : '',
                  expanded === item.path ? 'is-expanded' : '',
                ].filter(Boolean).join(' ') || undefined}
              >
                {isPlaceholderPath(item.path) ? (
                  <a href={item.path} onClick={closeMenu}>
                    {getLabel(item.label)}
                  </a>
                ) : (
                  <NavLink to={getRussianPath(item.path)} end className={linkClass} onClick={closeMenu}>
                    {getLabel(item.label)}
                  </NavLink>
                )}
                {(item.mega || item.links) && (
                  <button
                    type="button"
                    className="menu-arrow"
                    aria-expanded={expanded === item.path}
                    aria-label={`${expanded === item.path ? (isRussian ? 'Свернуть' : 'Collapse') : (isRussian ? 'Развернуть' : 'Expand')} ${getLabel(item.label)}`}
                    onClick={() => setExpanded((current) => (current === item.path ? '' : item.path))}
                  >
                    <IconChevronDown size={18} stroke={1.8} />
                  </button>
                )}

                {item.mega && (
                  <div className="mega-menu">
                    <div className="mega-menu-inner">
                      <div className="mega-menu-columns">
                        {item.mega.map((column) => (
                          <div className="mega-menu-column" key={column.title}>
                            <h6 className="mega-menu-title">{column.title}</h6>
                            <ul className="sub-menu">
                              {column.links.map((link) => (
                                <li key={`${link.path}-${link.label}`}>
                                  <NavLink to={link.path} className={linkClass} onClick={closeMenu}>
                                    {getLabel(link.label)}
                                  </NavLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {item.links && (
                  <ul className="sub-menu">
                    {item.links.map((link) => (
                      <li key={`${link.path}-${link.label}`}>
                        <NavLink
                          to={getRussianPath(link.path)}
                          className={(props) => `${linkClass(props) || ''}${link.smallText ? ' small-text' : ''}`}
                          onClick={closeMenu}
                        >
                          {getLabel(link.label)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="nav-contacts">
            <a className="nav-contact" href={contact.phoneHref}>
              <IconPhone size={16} stroke={1.8} /> {contact.phone}
            </a>
            <a className="nav-contact" href={contact.emailHref}>
              <IconMail size={16} stroke={1.8} /> {contact.email}
            </a>
          </div>
          <div className="nav-actions">
            <NavLink to="/logistics" className="app-btn app-btn--outline app-btn--sm app-btn--pill" onClick={closeMenu}>
              <IconTruckDelivery size={16} stroke={1.8} /> {isRussian ? 'Логистика' : 'Logistics'}
            </NavLink>
            {auth.status === 'checking' ? null : auth.isAuthenticated ? (
              <>
                <span className="nav-user" title={auth.fullName}>
                  <IconUser size={16} stroke={1.8} aria-hidden="true" />
                  <span className="nav-user-name">{auth.fullName}</span>
                </span>
                <button type="button" className="app-btn app-btn--fill app-btn--sm app-btn--pill" onClick={handleLogout}>
                  <IconLogout size={16} stroke={1.8} /> {isRussian ? 'Выйти' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                {/* Register tab hidden for now — uncomment when registration is needed
                <NavLink to="/register" className="app-btn app-btn--outline app-btn--sm app-btn--pill" onClick={closeMenu}>
                  <IconUserScan size={16} stroke={1.8} /> {isRussian ? 'Регистрация' : 'Register'}
                </NavLink>
                */}
                <NavLink to="/login" className="app-btn app-btn--fill app-btn--sm app-btn--pill" onClick={closeMenu}>
                  <IconUser size={16} stroke={1.8} /> {isRussian ? 'Войти' : 'Login'}
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <nav className={`header-drawer${open ? ' is-open' : ''}`} aria-label={isRussian ? 'Дополнительно' : 'More'}>
          <button type="button" className="nav-close" aria-label={isRussian ? 'Закрыть меню' : 'Close menu'} onClick={closeMenu}>
            <IconX size={22} />
          </button>
          <ul className="main-menu">
            {overflowItems.map((item) => (
              <li key={item.label}>
                <NavLink to={getRussianPath(item.path)} className={linkClass} onClick={closeMenu}>
                  {getLabel(item.label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-right">
          <a href="/#" className="app-btn app-btn--outline app-btn--sm app-btn--pill">
            <IconTruckDelivery size={16} stroke={1.8} /> {isRussian ? 'Логистика' : 'Logistics'}
          </a>
          {auth.status === 'checking' ? null : auth.isAuthenticated ? (
            <>
              <span className="nav-user" title={auth.fullName}>
                <IconUser size={16} stroke={1.8} aria-hidden="true" />
                <span className="nav-user-name">{auth.fullName}</span>
              </span>
              <button type="button" className="app-btn app-btn--fill app-btn--sm app-btn--pill" onClick={handleLogout}>
                <IconLogout size={16} stroke={1.8} /> {isRussian ? 'Выйти' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              {/* Register tab hidden for now — uncomment when registration is needed
              <NavLink to="/register" className="app-btn app-btn--outline app-btn--sm app-btn--pill">
                <IconUserScan size={16} stroke={1.8} /> {isRussian ? 'Регистрация' : 'Register'}
              </NavLink>
              */}
              <NavLink to="/login" className="app-btn app-btn--fill app-btn--sm app-btn--pill">
                <IconUser size={16} stroke={1.8} /> {isRussian ? 'Войти' : 'Login'}
              </NavLink>
            </>
          )}
          <button type="button" className={`menu-toggle${open ? ' is-hidden' : ''}`} aria-label={isRussian ? 'Открыть меню' : 'Open menu'} onClick={() => setOpen(true)}>
            <IconMenu2 size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default NavBar
