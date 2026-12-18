import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { IconRotate2, IconSearch } from '@tabler/icons-react'
import { SearchSelect } from '../../../components/inputs/SearchSelect'

const engineOptions = [800, 1000, 1200, 1500, 1800, 2000, 3000, 4000, 5000]
  .map((cc) => ({ value: cc, label: `${cc} cc or less` }))
const steeringOptions = [
  { value: 1, label: 'RHD' },
  { value: 2, label: 'LHD' },
  { value: 3, label: 'NTD' },
]
const pageSizeOptions = [10, 20, 50, 100].map((size) => ({
  value: size,
  label: `${size} per page`,
}))

const readDraft = (params) => ({
  maker: params.get('makers') || '',
  model: params.get('model') || '',
  cc: params.get('cc') || '',
  yearFrom: params.get('yearFrom') || '',
  yearTo: params.get('yearTo') || '',
  body: params.get('body') || '',
  fuel: params.get('fuel') || '',
  minPrice: params.get('minPrice') || '',
  maxPrice: params.get('maxPrice') || '',
  minKms: params.get('minKms') || '',
  maxKms: params.get('maxKms') || '',
  transmission: params.get('transmission') || '',
  steering: params.get('steering') || '',
  pageSize: params.get('pageSize') || '10',
})

function ProductSearchFilters() {
  const { makers, model, bodyTypes, fuelTypes, transmissions } = useSelector((state) => state.filters)
  const [searchParams, setSearchParams] = useSearchParams()
  const [draft, setDraft] = useState(() => readDraft(searchParams))
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)

  const modelOptions = (model || [])
    .filter((item) => !draft.maker || String(item.makerId) === String(draft.maker))
    .map((item) => ({ value: item.id, label: item.name }))
  const updateDraft = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const submitSearch = (event) => {
    event.preventDefault()
    const params = new URLSearchParams(searchParams)
    const values = {
      makers: draft.maker ? [draft.maker] : [],
      model: draft.model ? [draft.model] : [],
      cc: draft.cc ? [draft.cc] : [],
      yearFrom: draft.yearFrom ? [draft.yearFrom] : [],
      yearTo: draft.yearTo ? [draft.yearTo] : [],
      body: draft.body ? [draft.body] : [],
      fuel: draft.fuel ? [draft.fuel] : [],
      minPrice: draft.minPrice ? [draft.minPrice] : [],
      maxPrice: draft.maxPrice ? [draft.maxPrice] : [],
      minKms: draft.minKms ? [draft.minKms] : [],
      maxKms: draft.maxKms ? [draft.maxKms] : [],
      transmission: draft.transmission ? [draft.transmission] : [],
      steering: draft.steering ? [draft.steering] : [],
      pageSize: [draft.pageSize || '10'],
    }

    Object.entries(values).forEach(([key, entries]) => {
      params.delete(key)
      entries.forEach((value) => params.append(key, value))
    })
    setSearchParams(params)
  }

  const inputField = (name, placeholder, type = 'number') => (
    <input
      type={type}
      min={type === 'number' ? '0' : undefined}
      aria-label={placeholder}
      placeholder={placeholder}
      value={draft[name]}
      onChange={(event) => updateDraft(name, event.target.value)}
    />
  )

  return (
    <section className="product-search-panel" aria-labelledby="product-search-title">
      <h1 id="product-search-title">Find Your Dream Car</h1>
      <form className="product-search-form" onSubmit={submitSearch}>
        <div className="product-search-grid">
          <SearchSelect
            label="Car Maker"
            name="maker"
            value={draft.maker}
            options={makers}
            placeholder="Car Maker"
            onChange={(event) => {
              const nextMaker = event.target.value
              updateDraft('maker', nextMaker)
              if (draft.model && !model.some(
                (item) => String(item.id) === String(draft.model)
                  && String(item.makerId) === String(nextMaker),
              )) {
                updateDraft('model', '')
              }
            }}
          />
          <SearchSelect
            label="Car Model"
            name="model"
            value={draft.model}
            options={modelOptions}
            placeholder="Car Model"
            onChange={(event) => updateDraft('model', event.target.value)}
          />
          {/* <SearchSelect
            label="Engine capacity"
            name="cc"
            value={draft.cc}
            options={engineOptions}
            placeholder="CC"
            onChange={(event) => updateDraft('cc', event.target.value)}
          /> */}
          <div className="product-search-range">
            {inputField('yearFrom', 'Year From')}
            {inputField('yearTo', 'Year To')}
          </div>

          {isAdvancedOpen && (
            <>
              <SearchSelect
                label="Body Type"
                name="body"
                value={draft.body}
                options={bodyTypes}
                placeholder="Body Type"
                onChange={(event) => updateDraft('body', event.target.value)}
              />
              <SearchSelect
                label="Fuel Type"
                name="fuel"
                value={draft.fuel}
                options={(fuelTypes || []).map((item) => ({ value: item.name, label: item.name }))}
                placeholder="Fuel Type"
                onChange={(event) => updateDraft('fuel', event.target.value)}
              />
              <div className="product-search-range">
                {inputField('minPrice', 'Min Price')}
                {inputField('maxPrice', 'Max Price')}
              </div>
              <div className="product-search-range">
                {inputField('minKms', 'Mileage From')}
                {inputField('maxKms', 'Mileage To')}
              </div>
              {/* <SearchSelect
                label="Transmission"
                name="transmission"
                value={draft.transmission}
                options={transmissions}
                placeholder="Transmission"
                onChange={(event) => updateDraft('transmission', event.target.value)}
              /> */}
              {/* <SearchSelect
                label="Steering"
                name="steering"
                value={draft.steering}
                options={steeringOptions}
                placeholder="Steering"
                onChange={(event) => updateDraft('steering', event.target.value)}
              /> */}
              <SearchSelect
                label="Show on page"
                name="pageSize"
                value={draft.pageSize}
                options={pageSizeOptions}
                // placeholder="Show on page"
                onChange={(event) => updateDraft('pageSize', event.target.value)}
              />
            </>
          )}
          <div className="product-search-actions">
            <button type="submit" className="product-search-submit">
              Search Car <IconSearch size={17} stroke={2.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="product-search-clear"
              aria-label="Clear search filters"
              onClick={() => {
                setDraft(readDraft(new URLSearchParams()))
                if (searchParams.size) setSearchParams({})
              }}
            >
              <IconRotate2 size={15} stroke={2} aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      </form>
      <button
        type="button"
        className="product-search-advanced"
        aria-expanded={isAdvancedOpen}
        onClick={() => setIsAdvancedOpen((open) => !open)}
      >
        <span aria-hidden="true">{isAdvancedOpen ? '−' : '+'}</span>
        {isAdvancedOpen ? 'Hide advanced search' : 'Advanced search'}
      </button>
    </section>
  )
}

export default ProductSearchFilters
