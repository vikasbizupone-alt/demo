import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { IconArrowsSort, IconCheck, IconFilter, IconLayoutGrid, IconList, IconX } from '@tabler/icons-react'
import ProductCard from './ProductCard'
import ProductFilters from './ProductFilters'
import ProductSearchFilters from './ProductSearchFilters'
import { getProductList } from '../../../api/apiServices'
import { useInView } from "react-intersection-observer";
import { appendProducts,resetProducts, setError, setHasMore, setLoading, setNextPageLoading, setPage, setTotalProducts } from '../../../redux/productSlice'
import { ImageBaseURL } from '../../../api/apiLayout'


// API `flag` may be a full URL or just a file name
const getProductImage = (flag) => {
    const value = String(flag ?? '').trim()
    if (!value) return ''
    if (/^https?:\/\//i.test(value)) return value
    const path = value
        .replace(/^\/+/, '')
        .replace(/^car\/small\//i, '')
        .split('/')
        .map(encodeURIComponent)
        .join('/')
    return `${ImageBaseURL}/car/small/${path}`
}

const toVehicle = (product) => ({
    id: product.stockId,
    bizId: product.stockId,
    maker: product.brandName || product.brandEnglishName,
    title: product.productName || product.productEnglishName,
    price: Number(String(product.price ?? 0).replace(/[^\d.-]/g, '')) || 0,
    currency: '¥',
    specs: {
        mileage: product.mileage ? `${Number(product.mileage).toLocaleString()} km` : '—',
        year: product.registrationDate || '—',
        fuelType: product.fuel || product.fuelEnglishName || '—',
        engineCc: Number(product.cc) || 0,
        transmission: product.transmission,
        steering: product.handle,
    },
})

const sortOptions = [
    { value: '', label: 'Default' },
    { value: 'asc', label: 'Price Low → High' },
    { value: 'desc', label: 'Price High → Low' },
]

const ProductList = () => {
    const filterLoading = useSelector((state) => state?.filters?.loading);

  const [view, setView] = useState("grid-view");
  const [sortType, setSortType] = useState("");
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [stockSearchDraft, setStockSearchDraft] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const isPopupOpen = isFilterOpen || isSortOpen;
  // Keep the sticky sidebar just below the sticky site header
  const sectionRef = useRef(null);
  useEffect(() => {
    const header = document.querySelector('.header');
    if (!header) return;
    const updateHeaderHeight = () => {
      sectionRef.current?.style.setProperty(
        '--site-header-height',
        `${Math.round(header.getBoundingClientRect().height)}px`
      );
    };
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const activeFilterCount = ['makers', 'model', 'fuel', 'body', 'transmission']
    .reduce((count, key) => count + searchParams.getAll(key).length, 0)
    + ['cc', 'yearFrom', 'minKms', 'minPrice', 'steering']
      .filter((key) => searchParams.get(key)).length;

  // Lock page scroll, close on Esc, and close when screen grows to desktop size
  useEffect(() => {
    if (!isPopupOpen) return;
    const closeAll = () => {
      setIsFilterOpen(false);
      setIsSortOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeAll();
    };
    const mediaQuery = window.matchMedia('(min-width: 992px)');
    const onMediaChange = (event) => {
      if (event.matches) closeAll();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    mediaQuery.addEventListener('change', onMediaChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      mediaQuery.removeEventListener('change', onMediaChange);
    };
  }, [isPopupOpen]);

  const filterContent = filterLoading ? (
    <div className="filters filters--loading">
      <div className="filter-spinner" />
    </div>
  ) : (
    <ProductFilters />
  );

  const { ref, inView } = useInView({
    // threshold: 0,
    rootMargin: "200px 0px",
    //   triggerOnce: false,
  });
  const dispatch = useDispatch();

  const {
    products,
    page,
    limit,
    loading,
    nextPageLoading,
    hasMore,
    error,
    totalProducts,
  } = useSelector(state => state.products);
  //  FETCH PRODUCT list

  // Latest request id: ignores stale responses when filters/sort/search change mid-flight
  const requestIdRef = useRef(0);
  const loadedCountRef = useRef(products.length);
  loadedCountRef.current = products.length;

  const fetchProducts = useCallback(async (pageNo, reset = false) => {
    const requestId = ++requestIdRef.current;
    dispatch(pageNo === 1 ? setLoading(true) : setNextPageLoading(true));
    dispatch(setError(null));
    try {
      const response = await getProductList({
        // API pages are 1-based (PageIndex=0 returns every record)
        PageIndex: pageNo,
        PageSize: Number(searchParams.get("pageSize")) || limit,
        // CurrencyCode: "",
        // CurrencyValue: "",
        BrandId: searchParams.getAll("makers").join(","),
        ProductId: searchParams.getAll("model").join(","),
        FuelType: searchParams.getAll("fuel").join(","),
        BodyTypeId: searchParams.getAll("body").join(","),
        TransmissionId: searchParams.getAll("transmission").join(","),
        Stearing: searchParams.get("steering") || "",
        CC: searchParams.get("cc") || "",
        Mileagefrom: searchParams.get("minKms") || "",
        MileageTo: searchParams.get("maxKms") || "",
        MinPrice: searchParams.get("minPrice") || "",
        MaxPrice: searchParams.get("maxPrice") || "",
        YearFrom: searchParams.get("yearFrom") || "",
        YearTo: searchParams.get("yearTo") || "",
        PriceSortBy: sortType || "",
        StockId: search || 0,
      });
      if (requestId !== requestIdRef.current) return;
      const data = response.data?.data;
      const productList = data?.lstProduct || [];
      const totalRecords = Number(data?.totalRecords) || 0;
      const loadedCount = (reset ? 0 : loadedCountRef.current) + productList.length;
      if (reset) dispatch(resetProducts());
      dispatch(appendProducts(productList));
      dispatch(setTotalProducts(totalRecords));
      dispatch(setPage(pageNo));
      loadedCountRef.current = loadedCount;
      dispatch(setHasMore(loadedCount < totalRecords));
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (reset) dispatch(resetProducts());
      dispatch(setHasMore(false));
      if (err.response?.status !== 404) {
        dispatch(setError("We couldn't load vehicles. Please try again."));
      }
    } finally {
      if (requestId === requestIdRef.current) {
        dispatch(setLoading(false));
        dispatch(setNextPageLoading(false));
      }
    }
  }, [dispatch, limit, search, searchParams, sortType]);

  useEffect(() => {
    fetchProducts(1, true)
  }, [fetchProducts, search, searchParams, sortType])
  useEffect(() => {
    if (!inView || !hasMore || loading || nextPageLoading || products.length === 0) return;
    if (products.length >= totalProducts) return;
    fetchProducts(page + 1);
  }, [fetchProducts, inView, hasMore, loading, nextPageLoading, page, products.length, totalProducts])

    return (
        <section className="product-list" ref={sectionRef}>
            <div className="container">
                <ProductSearchFilters key={searchParams.toString()} />
                <div className="product-layout">
                    <div className="product-layout__filters">{filterContent}</div>

                    <div className="product-layout__main">
                        <div className="product-toolbar">
                            <form
                                className="product-stock-search-form"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    setSearch(stockSearchDraft.trim())
                                }}
                            >
                                <input
                                    type="search"
                                    className="product-stock-search"
                                    placeholder="Stock ID"
                                    aria-label="Search by Stock ID"
                                    value={stockSearchDraft}
                                    onChange={(event) => setStockSearchDraft(event.target.value)}
                                />
                                <button type="submit" className="product-stock-search-submit">
                                    Search
                                </button>
                            </form>

                            <div className="product-toolbar__actions">
                                <button
                                    type="button"
                                    className="filter-trigger"
                                    aria-label="Open filters"
                                    aria-haspopup="dialog"
                                    onClick={() => setIsFilterOpen(true)}
                                >
                                    <IconFilter size={18} />
                                    {activeFilterCount > 0 && (
                                        <span className="filter-trigger__badge">{activeFilterCount}</span>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    className="sort-trigger"
                                    aria-label="Sort by"
                                    title="Sort by"
                                    aria-haspopup="dialog"
                                    onClick={() => setIsSortOpen(true)}
                                >
                                    <IconArrowsSort size={18} />
                                    {sortType && <span className="filter-trigger__badge">1</span>}
                                </button>

                                <div
                                    className={`view-toggle ${view === 'list' ? 'view-toggle--list' : 'view-toggle--grid'}`}
                                    role="group"
                                    aria-label="Product view"
                                >
                                    <button
                                        type="button"
                                        className={`view-toggle__list${view === 'list' ? ' is-active' : ''}`}
                                        aria-pressed={view === 'list'}
                                        aria-label="List view"
                                        title="List view"
                                        onClick={() => setView('list')}
                                    >
                                        <IconList size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        className={`view-toggle__grid${view === 'grid' ? ' is-active' : ''}`}
                                        aria-pressed={view === 'grid'}
                                        aria-label="Grid view"
                                        title="Grid view"
                                        onClick={() => setView('grid')}
                                    >
                                        <IconLayoutGrid size={18} />
                                    </button>
                                </div>

                                <label className="product-sort" htmlFor="sort-by-price">
                                    <select
                                        id="sort-by-price"
                                        value={sortType}
                                        onChange={(event) => setSortType(event.target.value)}
                                    >
                                        <option value="">Sort by</option>
                                        {sortOptions.slice(1).map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </div>

                        <div className="product-layout__body">
                        {error && <div className="product-error">{error}</div>}

                        {loading && products.length === 0 ? (
                            <div className="product-loading" role="status">
                                <div className="product-spinner" />
                                <p>Loading cars...</p>
                            </div>
                        ) : (
                            <>
                                {loading && products.length > 0 && (
                                    <div className="product-refreshing" role="status">
                                        <span className="product-refreshing__spinner" />
                                        Updating cars...
                                    </div>
                                )}
                                <div className={view === 'list' ? 'product-rows' : 'product-grid'}>
                                    {products.length === 0 ? (
                                        <div className="product-empty">
                                            <h4>No Cars Found</h4>
                                            <p>Try changing filters</p>
                                        </div>
                                    ) : (
                                        products.map((product, index) => (
                                            <ProductCard
                                                key={`${String(product.stockId ?? product.id ?? 'product')}-${index}`}
                                                vehicle={toVehicle(product)}
                                                image={getProductImage(product.flag)}
                                                view={view}
                                            />
                                        ))
                                    )}
                                </div>
                                <div ref={ref} />
                                {nextPageLoading && (
                                    <div className="product-loading product-loading--more" role="status">
                                        <div className="product-spinner" />
                                        <p>Loading more cars...</p>
                                    </div>
                                )}
                            </>
                        )}
                        </div>
                    </div>
                </div>
            </div>

            {isFilterOpen && (
                <div
                    className="filter-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filters"
                    onClick={() => setIsFilterOpen(false)}
                >
                    <div className="filter-modal__content" onClick={(event) => event.stopPropagation()}>
                        <div className="filter-modal__header">
                            <h4>Filters</h4>
                            <button
                                type="button"
                                className="filter-modal__close"
                                aria-label="Close filters"
                                onClick={() => setIsFilterOpen(false)}
                            >
                                <IconX size={20} />
                            </button>
                        </div>
                        <div className="filter-modal__body">{filterContent}</div>
                        <div className="filter-modal__footer">
                            <button
                                type="button"
                                className="filter-modal__apply"
                                onClick={() => setIsFilterOpen(false)}
                            >
                                Show {totalProducts} Results
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isSortOpen && (
                <div
                    className="filter-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Sort by"
                    onClick={() => setIsSortOpen(false)}
                >
                    <div className="filter-modal__content" onClick={(event) => event.stopPropagation()}>
                        <div className="filter-modal__header">
                            <h4>Sort by</h4>
                            <button
                                type="button"
                                className="filter-modal__close"
                                aria-label="Close sort"
                                onClick={() => setIsSortOpen(false)}
                            >
                                <IconX size={20} />
                            </button>
                        </div>
                        <div className="filter-modal__body sort-options">
                            {sortOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`sort-option${sortType === option.value ? ' is-active' : ''}`}
                                    onClick={() => {
                                        setSortType(option.value)
                                        setIsSortOpen(false)
                                    }}
                                >
                                    <span>{option.label}</span>
                                    {sortType === option.value && <IconCheck size={18} />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}

export default ProductList
