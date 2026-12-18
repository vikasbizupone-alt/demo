import { useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import logo from '../../assets/logo.svg'

const ScreenLoader = ({ label = 'Please wait' }) => {
  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.classList.add('screen-loader-open')
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.classList.remove('screen-loader-open')
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return createPortal(
    <div className="screen-loader" role="status" aria-live="polite" aria-busy="true">
      <div className="screen-loader__mark">
        <div className="pre loader" aria-hidden="true">
          <span className="circle" />
        </div>
        <div className="loaderLogo">
          <img src={logo} alt="" />
        </div>
      </div>
      <p className="screen-loader__label">{label}</p>
    </div>,
    document.body,
  )
}

export default ScreenLoader
