import { useEffect, useState } from 'react'
import { IconHeart } from '@tabler/icons-react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { addProductLike } from '../../../api/apiServices'
import { setProductLike } from '../../../redux/authSlice'

const CardLike = ({ bizId }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { isAuthenticated, status, productLikes } = useSelector((state) => state.auth)
  const [loginPrompt, setLoginPrompt] = useState(false)
  const [likeError, setLikeError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const stockId = Number(bizId)
  const liked = productLikes.some((item) => Number(item?.stockId) === stockId)

  const handleLikeClick = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (isSaving || status === 'checking') return

    if (!isAuthenticated) {
      setLikeError('')
      setLoginPrompt(true)
      return
    }

    const nextLiked = !liked
    setLoginPrompt(false)
    setLikeError('')
    setIsSaving(true)
    try {
      const accessToken = localStorage.getItem('accessToken')?.trim()
      const response = await addProductLike({
        bizid: Number.isFinite(stockId) ? stockId : bizId,
        isLike: nextLiked,
      }, accessToken)
      if (response.data?.isSuccess === false) {
        throw new Error('like failed')
      }
      if (Number.isFinite(stockId)) {
        dispatch(setProductLike({ stockId, isLike: nextLiked }))
      }
    } catch {
      setLikeError("We couldn't save your like. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogin = (event) => {
    event.preventDefault()
    event.stopPropagation()
    const returnTo = `${pathname}${search}`
    navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, {
      state: { returnTo },
    })
  }

  const closePrompt = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setLoginPrompt(false)
    setLikeError('')
  }

  useEffect(() => {
    if (!loginPrompt && !likeError) return undefined
    const close = () => {
      setLoginPrompt(false)
      setLikeError('')
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [loginPrompt, likeError])

  return (
    <>
      <button
        type="button"
        className={`product-card__like${liked ? ' is-liked' : ''}`}
        aria-pressed={liked}
        aria-label={liked ? 'Remove like' : 'Like'}
        disabled={isSaving}
        onClick={handleLikeClick}
      >
        <IconHeart size={18} stroke={1.8} fill={liked ? 'currentColor' : 'none'} />
      </button>
      {(loginPrompt || likeError) && (
        <div
          className="product-card__like-login"
          role={likeError ? 'alert' : 'status'}
        >
          <p>{likeError || 'Please log in to like this vehicle.'}</p>
          <div className="product-card__like-login-actions">
            {loginPrompt && (
              <button type="button" onClick={handleLogin}>Login</button>
            )}
            <button type="button" onClick={closePrompt}>
              {loginPrompt ? 'Not now' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default CardLike
