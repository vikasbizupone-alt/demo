import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { IconChevronDown } from '@tabler/icons-react'

const normalizeOption = (option) => {
  if (typeof option === 'string') return { value: option, label: option }

  return {
    value: option.value ?? option.id,
    label: String(option.label ?? option.name ?? ''),
  }
}

export const SearchSelect = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = '',
  disabled = false,
  onSearch,
  searchLoading = false,
  maxVisible = 40,
}) => {
  const listId = useId()
  const rootRef = useRef(null)
  const searchRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDebouncing, setIsDebouncing] = useState(false)
  const [selectedSnapshot, setSelectedSnapshot] = useState(null)
  const currentValue = value ?? ''
  const remoteSearch = typeof onSearch === 'function'
  const normalizedOptions = useMemo(
    () => (Array.isArray(options) ? options : []).map(normalizeOption)
      .filter((option) => option.value !== undefined && option.label),
    [options],
  )
  const selectedOption = currentValue === ''
    ? undefined
    : normalizedOptions.find((option) => String(option.value) === String(currentValue))
      || (String(selectedSnapshot?.value) === String(currentValue) ? selectedSnapshot : undefined)
  const keyword = query.trim().toLowerCase()
  const matchingOptions = useMemo(() => (
    remoteSearch
      ? normalizedOptions
      : normalizedOptions.filter((option) => option.label.toLowerCase().includes(keyword))
  ), [keyword, normalizedOptions, remoteSearch])
  const visibleOptions = matchingOptions.slice(0, maxVisible)
  const choices = [
    ...(placeholder && (!keyword || placeholder.toLowerCase().includes(keyword))
      ? [{ value: '', label: placeholder }]
      : []),
    ...visibleOptions,
  ]

  useEffect(() => {
    if (!isOpen || !remoteSearch) return undefined

    const searchTerm = query.trim()
    if (searchTerm.length < 2) {
      onSearch('')
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setIsDebouncing(false)
      onSearch(searchTerm)
    }, 300)
    return () => window.clearTimeout(timeoutId)
  }, [isOpen, onSearch, query, remoteSearch])

  useEffect(() => {
    if (!isOpen) return undefined

    searchRef.current?.focus()
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  const chooseOption = (option) => {
    setSelectedSnapshot(option.value === '' ? null : option)
    onChange({ target: { name, value: option.value } })
    setIsOpen(false)
  }

  const toggleOpen = () => {
    if (disabled) return
    if (!isOpen) {
      setQuery('')
      setActiveIndex(0)
      setIsDebouncing(false)
    }
    setIsOpen((current) => !current)
  }

  return (
    <div className="form-group" ref={rootRef}>
      {label && <label className="form-label">{label}</label>}
      <div className={`input-box search-select${isOpen ? ' is-open' : ''}`}>
        <button
          type="button"
          className={`custom-select search-select-toggle${selectedOption ? '' : ' is-placeholder'}`}
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listId}
          disabled={disabled}
          onClick={toggleOpen}
        >
          {selectedOption?.label || placeholder}
        </button>
        <IconChevronDown className="select-arrow" size={14} aria-hidden="true" />
        {isOpen && (
          <div className="search-select-menu">
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder={`Search ${label?.toLowerCase() || 'options'}`}
              aria-label={`Search ${label?.toLowerCase() || 'options'}`}
              aria-activedescendant={choices[activeIndex] ? `${listId}-option-${activeIndex}` : undefined}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
                setIsDebouncing(remoteSearch && event.target.value.trim().length >= 2)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActiveIndex((index) => Math.max(
                    0,
                    Math.min(
                      choices.length - 1,
                      index + (event.key === 'ArrowDown' ? 1 : -1),
                    ),
                  ))
                } else if (event.key === 'Enter' && choices[activeIndex] && !isDebouncing && !searchLoading) {
                  event.preventDefault()
                  chooseOption(choices[activeIndex])
                }
              }}
            />
            <ul className="search-select-list" id={listId} role="listbox">
              {searchLoading || isDebouncing ? (
                <li className="search-select-empty" role="status">Searching...</li>
              ) : remoteSearch && keyword.length === 1 ? (
                <li className="search-select-empty">Type at least 2 characters to search</li>
              ) : choices.length > 0 ? choices.map((option, index) => (
                <li key={`${option.value}-${index}`}>
                  <button
                    id={`${listId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={String(option.value) === String(currentValue)}
                    className={String(option.value) === String(currentValue) || activeIndex === index ? 'is-active' : ''}
                    onClick={() => chooseOption(option)}
                  >
                    {option.label}
                  </button>
                </li>
              )) : (
                <li className="search-select-empty" role="status">
                  {remoteSearch && keyword.length < 2 ? 'Type at least 2 characters to search' : 'No results'}
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
