import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ImageBaseURL } from '../../../api/apiLayout'

function ProductFilters() {
  const { makers, model, bodyTypes } = useSelector((state) => state.filters)
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedBrands = searchParams.getAll('makers')
  const selectedModels = searchParams.getAll('model')
  const selectedBodyTypes = searchParams.getAll('body')
  const updateParams = (key, values) => {
    const params = new URLSearchParams(searchParams)
    params.delete(key)
    values.forEach((value) => params.append(key, value))
    setSearchParams(params)
  }

  const updateMultipleParams = (changes) => {
    const params = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, values]) => {
      params.delete(key)
      values.forEach((value) => params.append(key, value))
    })
    setSearchParams(params)
  }

  const toggleBrand = (makerId) => {
    const id = String(makerId)
    const isSelected = selectedBrands.includes(id)

    if (isSelected) {
      updateParams('makers', [])
      return
    }

    updateMultipleParams({
      makers: [id],
      model: selectedModels.filter((modelId) =>
        (model || []).some(
          (item) => String(item.id) === String(modelId) && String(item.makerId) === id,
        ),
      ),
    })
  }

  // Body type is single-select (radio); clicking the selected one again clears it
  const toggleBodyType = (bodyTypeId) => {
    const id = String(bodyTypeId)
    updateParams('body', selectedBodyTypes.includes(id) ? [] : [id])
  }

  const hasFilters =
    selectedBrands.length > 0 ||
    selectedModels.length > 0 ||
    selectedBodyTypes.length > 0

  const clearFilters = () => {
    setSearchParams({})
  }

  return (
    <div className="filters">
      <section className="filter-section">
        <div className="filter-title">
          <h4>Search By Maker</h4>
          {hasFilters && (
            <button type="button" className="clear-all-filters" onClick={clearFilters}>
              Clear All
            </button>
          )}
        </div>

        <div className="accordion">
          {(makers || []).map((brand, brandIndex) => {
            return (
              <button
                type="button"
                className="brand-option"
                aria-pressed={selectedBrands.includes(String(brand.id))}
                key={`brand-${String(brand.id ?? brand.name)}-${brandIndex}`}
                onClick={() => toggleBrand(brand.id)}
              >
                <span className="brand-row">
                  <span className="brand-label">
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      onError={(event) => {
                        event.target.src = `${ImageBaseURL}/Makerimage/Honda.webp`
                      }}
                    />
                    <span className="brand-name">{brand.name}</span>
                  </span>
                  <span className="brand-count">({brand.totalProducts})</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="filter-section">
        <h4 className="filter-title">Body Type</h4>
        <div className="accordion option-list">
          {(bodyTypes || [])
            .filter((bodyType) => bodyType.name?.trim())
            .map((bodyType, bodyIndex) => (
              <label
                className="check body-option"
                key={`body-${String(bodyType.id ?? bodyType.name)}-${bodyIndex}`}
              >
                <input
                  type="radio"
                  name="body"
                  checked={selectedBodyTypes.includes(String(bodyType.id))}
                  onChange={() => toggleBodyType(bodyType.id)}
                  onClick={() => {
                    if (selectedBodyTypes.includes(String(bodyType.id))) {
                      toggleBodyType(bodyType.id)
                    }
                  }}
                />
                <span className="model-row">
                  <span className="model-name">{bodyType.name}</span>
                  <span className="model-count">({bodyType.totalProducts})</span>
                </span>
              </label>
            ))}
        </div>
      </section>

    </div>
  )
}

export default ProductFilters
