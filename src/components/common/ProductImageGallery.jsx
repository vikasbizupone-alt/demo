import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconCar, IconChevronLeft, IconChevronRight, IconX } from '@tabler/icons-react'
import { ImageBaseURL } from '../../api/apiLayout'

const getImageSource = (image, size = 'small') => {
  if (typeof image === 'string') {
    const imageName = image.trim()
    if (!imageName) return ''
    if (/^https?:\/\//i.test(imageName)) {
      return /^https?:\/\/[^/]*bizupon\.com/i.test(imageName)
        ? imageName.replace(/\/car\/(?:small|large)(?=\/)/i, `/car/${size}`)
        : imageName
    }
    const normalizedName = imageName
      .replace(/^\/+/, '')
      .replace(/^car\/(?:small|large)\//i, '')
      .replace(/^(?:small|large)\//i, '')
    const imagePath = normalizedName.split('/').map(encodeURIComponent).join('/')
    return `${ImageBaseURL}/car/${size}/${imagePath}`
  }

  if (!image || typeof image !== 'object') return ''
  const imageField = Object.entries(image).find(([key]) =>
    ['imageurl', 'imagepath', 'imgpath', 'imagefilename', 'imagename', 'image', 'filename', 'name', 'url', 'path']
      .includes(key.toLowerCase().replace(/[^a-z]/g, ''))
  )

  return imageField ? getImageSource(imageField[1], size) : ''
}

const ProductImageGallery = ({ images = [], productName = 'Vehicle' }) => {
  const [selectedImage, setSelectedImage] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)
  const imageList = Array.isArray(images) ? images : []
  const currentImage = imageList[selectedImage]
  const currentSource = getImageSource(currentImage, 'large')

  useEffect(() => {
    if (!previewOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewOpen(false)
      if (event.key === 'ArrowLeft' && imageList.length > 1) {
        setSelectedImage((index) => (index + imageList.length - 1) % imageList.length)
      }
      if (event.key === 'ArrowRight' && imageList.length > 1) {
        setSelectedImage((index) => (index + 1) % imageList.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [previewOpen, imageList.length])

  const selectImage = (index) => setSelectedImage(index)
  const showPrevious = () =>
    setSelectedImage((index) => (index + imageList.length - 1) % imageList.length)
  const showNext = () => setSelectedImage((index) => (index + 1) % imageList.length)
// console.log('ImageBaseURL', ImageBaseURL)
  return (
    <section className="product-image-gallery" aria-label={`${productName} photos`}>
      <div className="product-image-gallery__main">
        {currentSource ? (
          <button
            type="button"
            className="product-image-gallery__preview-trigger"
            aria-label={`Preview ${productName} image ${selectedImage + 1}`}
            onClick={() => setPreviewOpen(true)}
          >
            <img src={currentSource} alt={`${productName} view ${selectedImage + 1}`} />
            <span>Click image to preview</span>
          </button>
        ) : (
          <div className="product-image-gallery__empty">
            <IconCar size={48} stroke={1.4} />
            <span>No vehicle images available</span>
          </div>
        )}
        {imageList.length > 1 && (
          <>
            <button
              type="button"
              className="product-image-gallery__nav product-image-gallery__nav--previous"
              aria-label="Previous image"
              onClick={showPrevious}
            >
              <IconChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="product-image-gallery__nav product-image-gallery__nav--next"
              aria-label="Next image"
              onClick={showNext}
            >
              <IconChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {imageList.length > 1 && (
        <div className="product-image-gallery__thumbnails">
          {imageList.map((image, index) => {
            const source = getImageSource(image, 'small')
            if (!source) return null

            const key = image?.id || image?.imageId || image?.name || source
            return (
              <button
                type="button"
                key={`${key}-${index}`}
                className={index === selectedImage ? 'is-selected' : ''}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={index === selectedImage}
                onClick={() => selectImage(index)}
              >
                <img src={source} alt="" />
              </button>
            )
          })}
        </div>
      )}

      {previewOpen && currentSource && createPortal(
        <div
          className="product-image-gallery__lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image preview`}
          onClick={() => setPreviewOpen(false)}
        >
          <button
            type="button"
            className="product-image-gallery__close"
            aria-label="Close image preview"
            onClick={() => setPreviewOpen(false)}
          >
            <IconX size={25} />
          </button>
          {imageList.length > 1 && (
            <button
              type="button"
              className="product-image-gallery__lightbox-nav product-image-gallery__lightbox-nav--previous"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation()
                showPrevious()
              }}
            >
              <IconChevronLeft size={28} />
            </button>
          )}
          <img
            className="product-image-gallery__lightbox-image"
            src={getImageSource(currentImage, 'large')}
            alt={`${productName} preview ${selectedImage + 1}`}
            onClick={(event) => event.stopPropagation()}
          />
          {imageList.length > 1 && (
            <button
              type="button"
              className="product-image-gallery__lightbox-nav product-image-gallery__lightbox-nav--next"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation()
                showNext()
              }}
            >
              <IconChevronRight size={28} />
            </button>
          )}
          <span className="product-image-gallery__counter">
            {selectedImage + 1} / {imageList.length}
          </span>
        </div>,
        document.body
      )}
    </section>
  )
}

export default ProductImageGallery
