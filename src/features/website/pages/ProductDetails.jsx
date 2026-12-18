import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setProductLike, setProductView } from "../../../redux/authSlice";
import {
    IconAirConditioning,
    IconAirTrafficControl,
    IconBolt,
    IconCar,
    IconCheck,
    IconClipboardCheck,
    IconDeviceAudioTape,
    IconDisc,
    IconEngine,
    IconGasStation,
    IconGauge,
    IconKey,
    IconManualGearbox,
    IconMinus,
    IconPalette,
    IconPlus,
    IconQuote,
    IconShieldCheck,
    IconSteeringWheel,
    IconX,
} from "@tabler/icons-react";
import ProductImageGallery from "../../../components/common/ProductImageGallery";
import ProductLike from "../components/ProductLike";
import {
    addBiddingRequest,
    addProductLike,
    addProductView,
    getProductDetailsByProduct,
    getLatestBidPrice,
    getRussiaProductDetailsById,
} from "../../../api/apiServices";
import blog1 from "../../../assets/images/blog1.jpg";
import kenyaFlag from "../../../assets/images/kenya.png";
import russiaFlag from "../../../assets/images/russia.png";
import "./ProductDetails.css";

const tabs = [
    { id: "about", label: "About the car" },
    { id: "features", label: "Car features" },
    { id: "auction", label: "Auction sheet" },
];

const carFeatures = [
    ["ABS", IconShieldCheck],
    ["AM/FM Radio", IconGauge],
    ["Air Bags", IconAirTrafficControl],
    ["Air Conditioning", IconAirConditioning],
    ["Alloy Rims", IconCar],
    ["CD Player", IconClipboardCheck],
    ["Cassette Player", IconDeviceAudioTape],
    ["Cruise Control", IconGauge],
    ["DVD Player", IconDisc],
    ["Immobilizer Key", IconKey],
    ["Keyless Entry", IconKey],
    ["Power Locks", IconShieldCheck],
    ["Power Mirrors", IconCar],
    ["Power Steering", IconSteeringWheel],
    ["Power Windows", IconBolt],
];

const auctionAccessories = [
    ["Air Conditioner", true],
    ["AntiLock Braking System", true],
    ["Power Steering", true],
    ["Power Windows", true],
    ["CD Player", false],
    ["Leather Seats", true],
    ["Central Locking", true],
    ["Power Door Locks", true],
    ["Brake Assist", true],
    ["Driver Airbag", true],
    ["Passenger Airbag", true],
    ["Crash Sensor", true],
    ["Engine Check Warning", true],
    ["Automatic Headlamps", true],
];

const safetyTips = [
    "Avoid deals that are too good to be true.",
    "Verify the vehicle details before making a decision.",
    "Never share personal or banking information.",
    "Review the auction report and shipping details.",
];

const pageText = {
    en: {
        loading: "Loading product details...",
        tabs: { about: "About the car", features: "Car features", auction: "Auction sheet" },
        facts: ["Chassis No.", "Make", "Body type", "Year", "Mileage", "Engine CC", "Transmission", "Steering", "Fuel type", "Grade", "Drive", "Color", "Model code", "Registration date"],
        features: "Car features",
        equipment: "Vehicle equipment",
        fobPrice: "Vehicle price",
        biddingPrice: "Last Bidding price",
        biddingStatus: "Bidding status",
        loadingBiddingPrice: "Loading...",
        unavailableBiddingPrice: "Unavailable",
        yourBid: "Enter your bid price",
        submitBid: "SUBMIT BID",
        noBids: "No bids yet",
        // feedback: "Customer Feedback",
        feedbackLoading: "Loading customer feedback...",
        feedbackError: "We couldn't load customer feedback. Please try again.",
        noFeedback: "No customer feedback is available right now.",
        buyer: "SATISFIED BUYER",
        safety: "Stay safe",
        bidValidation: (amount) => `Your bid must be ${amount} or more.`,
        firstBidValidation: (amount) => `Your first bid must be ${amount} or more.`,
        bidClosed: "Bidding is closed. New bids are no longer accepted.",
        bidAmountRequired: "Please enter a bid amount.",
        latestBidLoadError: "We couldn't load the latest bid. Please refresh and try again.",
        bidFloorUnavailable: "A bid can't be submitted because the vehicle price is unavailable.",
        bidSubmitError: "We couldn't place your bid just now. Please try again in a moment.",
        bidSubmitted: "Your offer is on its way. We'll keep you updated.",
        bidSubmitting: "Submitting...",
        bidSaveError: "We couldn't save your bid amount. Please try again.",
        bidSuccessTitle: "Bid received — thank you!",
        bidSubmitErrorTitle: "We couldn't place your bid",
        bidValidationTitle: "A quick check on your bid",
        bidUnavailableTitle: "Current bid unavailable",
        bidClosedTitle: "Bidding has closed",
        bidSaveErrorTitle: "We couldn't save that amount",
        dismissFeedback: "Dismiss notification",
        safetyTips,
    },
    ru: {
        loading: "Загрузка информации об автомобиле...",
        tabs: { about: "Об автомобиле", features: "Особенности", auction: "Аукционный лист" },
        facts: ["Номер шасси", "Марка", "Тип кузова", "Год", "Пробег", "Объем двигателя", "Коробка передач", "Руль", "Топливо", "Оценка", "Привод", "Цвет", "Код модели", "Дата регистрации"],
        features: "Особенности автомобиля",
        equipment: "Комплектация",
        fobPrice: "Цена FOB",
        biddingPrice: "Текущая ставка",
        biddingStatus: "Статус торгов",
        loadingBiddingPrice: "Загрузка...",
        unavailableBiddingPrice: "Недоступно",
        yourBid: "Ваша ставка",
        submitBid: "ПОДАТЬ СТАВКУ",
        noBids: "Ставок пока нет",
        feedback: "Отзывы клиентов",
        feedbackLoading: "Загрузка отзывов...",
        feedbackError: "Не удалось загрузить отзывы. Попробуйте еще раз.",
        noFeedback: "Пока нет отзывов клиентов.",
        buyer: "ДОВОЛЬНЫЙ ПОКУПАТЕЛЬ",
        safety: "Безопасная покупка",
        bidValidation: (amount) => `Ваша ставка должна быть ${amount} или больше.`,
        firstBidValidation: (amount) => `Первая ставка должна быть ${amount} или больше.`,
        bidClosed: "Торги закрыты, новые ставки не принимаются.",
        bidAmountRequired: "Введите сумму ставки.",
        latestBidLoadError: "Не удалось загрузить последнюю ставку. Обновите страницу и попробуйте снова.",
        bidFloorUnavailable: "Невозможно подать ставку: цена автомобиля недоступна.",
        bidSubmitError: "Сейчас не удалось разместить вашу ставку. Попробуйте еще раз через минуту.",
        bidSubmitted: "Ваша ставка отправлена. Мы сообщим вам о дальнейших действиях.",
        bidSubmitting: "Отправка...",
        bidSaveError: "Не удалось сохранить сумму ставки. Попробуйте еще раз.",
        bidSuccessTitle: "Ставка принята — спасибо!",
        bidSubmitErrorTitle: "Не удалось разместить ставку",
        bidValidationTitle: "Проверьте сумму ставки",
        bidUnavailableTitle: "Текущая ставка недоступна",
        bidClosedTitle: "Торги завершены",
        bidSaveErrorTitle: "Не удалось сохранить сумму",
        dismissFeedback: "Закрыть уведомление",
        safetyTips: [
            "Остерегайтесь предложений, которые кажутся слишком выгодными.",
            "Проверьте информацию об автомобиле перед покупкой.",
            "Не сообщайте личные и банковские данные.",
            "Изучите аукционный лист и условия доставки.",
        ],
    },
};

const displayValue = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
        return "N/A";
    }
    return value;
};

const BidFeedback = ({ tone, title, message, id, isToast = false, onDismiss, dismissLabel }) => {
    const Icon = tone === "success"
        ? IconCheck
        : tone === "info"
            ? IconShieldCheck
            : IconX;

    return (
        <div
            id={id}
            className={`product-detail-user__feedback-notice is-${tone}${isToast ? " is-toast" : ""}`}
            role={tone === "error" ? "alert" : "status"}
            aria-atomic="true"
        >
            <span className="product-detail-user__feedback-icon" aria-hidden="true">
                <Icon size={18} stroke={2.2} />
            </span>
            <div className="product-detail-user__feedback-copy">
                <strong>{title}</strong>
                <p>{message}</p>
            </div>
            {onDismiss && (
                <button
                    className="product-detail-user__feedback-dismiss"
                    type="button"
                    aria-label={dismissLabel}
                    onClick={onDismiss}
                >
                    <IconX size={16} aria-hidden="true" />
                </button>
            )}
        </div>
    );
};

const parsePrice = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    const amount = Number(String(value).replace(/[^\d.-]/g, ""));
    return Number.isFinite(amount) ? amount : null;
};

const formatPrice = (amount) => (
    amount === null ? "N/A" : `¥${amount.toLocaleString()}`
);

const BID_INCREMENT = 10000;

const formatBidAmount = (amount) => (
    String(amount ?? "").replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
);

const cursorIndexAfterDigits = (formatted, digitCount) => {
    if (digitCount <= 0) return 0;

    let seen = 0;
    for (let index = 0; index < formatted.length; index += 1) {
        const character = formatted[index];
        if (character >= "0" && character <= "9") {
            seen += 1;
            if (seen === digitCount) return index + 1;
        }
    }

    return formatted.length;
};

const getReviewText = (review, fallback) => {
    const text = review?.textReview
        || review?.reviewText
        || review?.feedback
        || review?.comment
        || "";
    if (!text.trim()) return fallback;
    if (/[\u0400-\u04FF]/.test(text)) {
        return "I recommend bizupon to buy cars from, I have been using their services and buying cars from them since very long and they always arrive same neat and clean. I don’t know how they maintain same quality of services all the time.";
    }
    return text;
};

// const featuredReviews = {
//     en: [
//         {
//             id: "kenya-tony",
//             textReview: "I recommend bizupon to buy cars from, I have been using their services and buying cars from them since very long and they always arrive same neat and clean. I don’t know how they maintain same quality of services all the time.",
//             clientName: "TONY (KENYA)",
//             countryname: "KENYA",
//             imageType: "kenya",
//         },
//         {
//             id: "russia-inkin",
//             textReview: "I have been doing business with your company for 8 years, and I am glad to say that you are the best in the industry. I am very satisfied with your services.",
//             clientName: "INKIN ANDREY (RUSSIA)",
//             countryname: "RUSSIA",
//             imageType: "russia",
//         },
//     ],
//     ru: [
//         {
//             id: "kenya-tony",
//             textReview: "Я рекомендую Bizupon для покупки автомобилей, я пользуюсь их услугами и покупаю у них машины уже очень давно. Автомобили всегда приезжают в отличном состоянии и чистыми. Не знаю, как им удается поддерживать такой уровень качества обслуживания.",
//             clientName: "TONY (КЕНИЯ)",
//             countryname: "KENYA",
//             imageType: "kenya",
//         },
//         {
//             id: "russia-inkin",
//             textReview: "Вот уже 8 лет я веду бизнес с вашей компанией, и я рад сказать, что вы лучший в отрасли. Я очень доволен вашими услугами.",
//             clientName: "INKIN ANDREY (RUSSIA)",
//             countryname: "RUSSIA",
//             imageType: "russia",
//         },
//     ],
// };

const getReviewImage = (review) => {
    if (review?.imageType === "kenya") return kenyaFlag;
    if (review?.imageType === "russia") return russiaFlag;
    const country = `${review?.countryName || review?.countryname || ""} ${review?.clientName || ""}`.toUpperCase();
    if (country.includes("KENYA") || country.includes("TONY")) return kenyaFlag;
    if (
        country.includes("RUSSIA")
        || country.includes("RUSSI")
        || country.includes("ANDREY")
        || country.includes("VASILE")
        || country.includes("KOPYLOV")
        || country.includes("INKIN")
        || country.includes("АНДРЕЙ")
    ) return russiaFlag;
    return blog1;
};

const getProductFromResponse = (responseData) => {
    if (responseData?.isSuccess === false) {
        throw new Error("We couldn't load the vehicle details. Please refresh and try again.");
    }

    const result = responseData?.data ?? responseData?.Data ?? responseData;
    const product = Array.isArray(result) ? result[0] : result;
    if (
        !product
        || typeof product !== "object"
        || Array.isArray(product)
        || !(product.productId || product.bizId || product.productName || product.productEnglishName)
    ) {
        throw new Error("The product details response has an invalid format.");
    }

    return {
        ...product,
        productId: product.productId || product.bizId,
        productName: product.productName || product.productEnglishName,
        bodyType:  product.bodyType || product.bodyTypeEnglishName,
        fuel: product.fuel || product.fuelEnglishName,
        totalPrice: product.totalPrice || product.price,
        lstImage: Array.isArray(product.images)
            ? product.images.map((image) => ({
                id: image.id,
                imageUrl: image.largeImage || image.smallImage,
            }))
            : product.lstImage,
    };
};

const DetailFact = ({ label, value, Icon }) => (
    <article className="admin-product-detail__fact">
        <span className="admin-product-detail__fact-icon"><Icon size={20} stroke={1.6} /></span>
        <span className="admin-product-detail__fact-copy">
            <span>{label}</span>
            <strong>{displayValue(value)}</strong>
        </span>
    </article>
);

const ProductDetails = () => {
    const { productId = "" } = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isAuthenticated, status, productViews, productLikes } = useSelector((state) => state.auth);
    const recordedViewRef = useRef("");
    const isRussian = /^\/(?:ru|RU)(?:\/|$)/i.test(pathname);
    const text = isRussian ? pageText.ru : pageText.en;
    const pendingBidKey = `pendingVehicleBid:${productId}`;
    const [product, setProduct] = useState(null);
    const [activeTab, setActiveTab] = useState("about");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [latestBidState, setLatestBidState] = useState({
        productId,
        amount: null,
        statusId: null,
        isFirstBid: false,
        loaded: false,
        error: "",
    });
    // const customerReviews = featuredReviews[isRussian ? "ru" : "en"];
    const [bidDraft, setBidDraft] = useState(() => {
        const savedAmount = sessionStorage.getItem(pendingBidKey) || "";
        return {
            productId,
            amount: savedAmount,
            edited: Boolean(savedAmount),
        };
    });
    const [bidError, setBidError] = useState("");
    const [bidSuccess, setBidSuccess] = useState("");
    const [isSubmittingBid, setIsSubmittingBid] = useState(false);
    const bidInputRef = useRef(null);
    const bidCursorDigitsRef = useRef(null);

    const handleProductLike = async (isLike) => {
        const rawBizId = product?.bizId ?? product?.productId ?? productId;
        const bizid = Number(rawBizId);
        const accessToken = localStorage.getItem("accessToken")?.trim();
        const response = await addProductLike({
            bizid: Number.isFinite(bizid) ? bizid : rawBizId,
            isLike,
        }, accessToken);
        if (response.data?.isSuccess === false) {
            throw new Error("We couldn't save your like. Please try again.");
        }

        if (Number.isFinite(bizid)) {
            dispatch(setProductLike({ stockId: bizid, isLike }));
        }
    };

    useEffect(() => {
        const feedbackMessage = bidError || bidSuccess;
        if (!feedbackMessage) return undefined;
        const timeoutId = window.setTimeout(() => {
            setBidError("");
            setBidSuccess("");
        }, 10000);
        return () => window.clearTimeout(timeoutId);
    }, [bidError, bidSuccess]);

    useLayoutEffect(() => {
        const digitsBeforeCursor = bidCursorDigitsRef.current;
        if (digitsBeforeCursor === null) return;

        const input = bidInputRef.current;
        bidCursorDigitsRef.current = null;
        if (!input || document.activeElement !== input) return;

        const nextCursor = cursorIndexAfterDigits(input.value, digitsBeforeCursor);
        input.setSelectionRange(nextCursor, nextCursor);
    });

    const updateBidDraft = (amount) => {
        setBidDraft({ productId, amount, edited: true });
        try {
            sessionStorage.setItem(pendingBidKey, amount);
        } catch {
            setBidError(text.bidSaveError);
        }
    };

    useEffect(() => {
        const controller = new AbortController();

        const loadProduct = async () => {
            setProduct(null);
            setError("");
            setActiveTab("about");
            setLoading(true);

            try {
                const getProductDetails = isRussian
                    ? getRussiaProductDetailsById
                    : getProductDetailsByProduct;
                const response = await getProductDetails(productId, {
                    signal: controller.signal,
                });
                const productDetails = getProductFromResponse(response.data);
                if (!controller.signal.aborted) {
                    setProduct(productDetails);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError("We couldn't load the vehicle details. Please refresh and try again.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProduct();
        return () => controller.abort();
    }, [isRussian, productId]);

    useEffect(() => {
        if (!isAuthenticated || !product) return undefined;

        const bizId = Number(product.bizId ?? product.productId ?? productId);
        const accessToken = localStorage.getItem("accessToken")?.trim();
        if (!Number.isFinite(bizId) || !accessToken) return undefined;
        if (recordedViewRef.current === String(bizId)) return undefined;

        let active = true;
        recordedViewRef.current = String(bizId);

        const recordView = async () => {
            try {
                const response = await addProductView({ bizId }, accessToken);
                if (active && response.data?.isSuccess === false) {
                    recordedViewRef.current = "";
                } else if (active) {
                    dispatch(setProductView({ stockId: bizId }));
                }
            } catch {
                if (active) recordedViewRef.current = "";
            }
        };

        recordView();
        return () => {
            active = false;
        };
    }, [dispatch, isAuthenticated, product, productId]);

    useEffect(() => {
        const controller = new AbortController();

        getLatestBidPrice(productId, { signal: controller.signal })
            .then((response) => {
                if (response.data?.isSuccess === false) {
                    throw new Error(text.latestBidLoadError);
                }

                const latestBid = response.data?.data;
                const rawAmount = latestBid?.bidPrice;
                const amount = parsePrice(rawAmount);
                if (rawAmount === null || rawAmount === undefined || amount === null) {
                    throw new Error(text.latestBidLoadError);
                }

                setLatestBidState({
                    productId,
                    amount,
                    statusId: latestBid?.statusId ?? null,
                    isFirstBid: false,
                    loaded: true,
                    error: "",
                });
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) {
                    if (requestError.response?.status === 404) {
                        setLatestBidState({
                            productId,
                            amount: null,
                            statusId: null,
                            isFirstBid: true,
                            loaded: true,
                            error: "",
                        });
                        return;
                    }

                    setLatestBidState({
                        productId,
                        amount: null,
                        statusId: null,
                        isFirstBid: false,
                        loaded: true,
                        error: text.latestBidLoadError,
                    });
                }
            });

        return () => controller.abort();
    }, [productId, text.latestBidLoadError]);

    const productName = isRussian
        ? (product?.productName_RuLang || product?.productEnglishName || product?.productName || "Vehicle")
        : (product?.productName || product?.productEnglishName || "Vehicle");

    const facts = product ? [
        { label: text.facts[0], value: product.chassisNo, Icon: IconClipboardCheck },
        { label: text.facts[1], value: product.brandName || product.brandEnglishName || productName, Icon: IconCar },
        { label: text.facts[2], value: product.bodyType, Icon: IconCar },
        { label: text.facts[3], value: isRussian ? (product.mdate_RuLang || product.mdate || product.registrationDate || product.rdate) : (product.mdate || product.registrationDate || product.rdate), Icon: IconClipboardCheck },
        { label: text.facts[4], value: isRussian ? (product.mileage_RuLang || (product.mileage == null ? null : `${Number(product.mileage).toLocaleString()} km`)) : (product.mileage == null ? null : `${Number(product.mileage).toLocaleString()} km`), Icon: IconGauge },
        { label: text.facts[5], value: isRussian ? (product.cC_RuLang || (product.cc == null ? null : `${Number(product.cc).toLocaleString()} cc`)) : (product.cc == null ? null : `${Number(product.cc).toLocaleString()} cc`), Icon: IconEngine },
        { label: text.facts[6], value: product.transmission, Icon: IconManualGearbox },
        { label: text.facts[7], value: product.handle, Icon: IconSteeringWheel },
        { label: text.facts[8], value: isRussian ? (product.fuel_RuLang || product.fuel) : product.fuel, Icon: IconGasStation },
        { label: text.facts[9], value: isRussian ? (product.grade_RuLang || product.grade) : product.grade, Icon: IconClipboardCheck },
        { label: text.facts[10], value: product.drive, Icon: IconCar },
        { label: text.facts[11], value: product.carcolor || product.ccolor, Icon: IconPalette },
        { label: text.facts[12], value: product.modelCode, Icon: IconEngine },
        { label: text.facts[13], value: product.registrationDate || product.rdate, Icon: IconClipboardCheck },
    ] : [];

    const priceValue = product?.totalPrice ?? product?.price;
    const priceAmount = parsePrice(priceValue);
    const hasLatestBidResult = latestBidState.productId === productId && latestBidState.loaded;
    const latestBidAmount = latestBidState.productId === productId
        ? latestBidState.amount
        : null;
    const isFirstBid = latestBidState.productId === productId && latestBidState.isFirstBid;
    const bidFloor = isFirstBid ? priceAmount : latestBidAmount;
    const bidAmount = bidDraft.productId === productId && bidDraft.edited
        ? bidDraft.amount
        : String(bidFloor ?? "");
    const formattedPrice = formatPrice(priceAmount);
    const formattedLatestBid = !hasLatestBidResult
        ? text.loadingBiddingPrice
        : latestBidState.error
            ? text.unavailableBiddingPrice
            : latestBidAmount === null
                ? (priceAmount === null ? text.noBids : formatPrice(priceAmount))
                : formatPrice(latestBidAmount);
    const bidErrorTitle = bidError === text.bidSubmitError
        ? text.bidSubmitErrorTitle
        : bidError === text.latestBidLoadError
            ? text.bidUnavailableTitle
            : bidError === text.bidSaveError
            ? text.bidSaveErrorTitle
            : text.bidValidationTitle;
    const bidStatusId = latestBidState.productId === productId
        ? latestBidState.statusId
        : null;
    const isBiddingClosed = String(bidStatusId ?? "").trim() === "3";
    const biddingStatus = isBiddingClosed ? "Closed" : "On";
    const biddingStatusTone = isBiddingClosed ? "is-inactive" : "is-active";
    const images = Array.isArray(product?.lstImage) ? product.lstImage : [];
    const getBidAmountError = (rawAmount, { whileEditing = false } = {}) => {
        const currentBid = isFirstBid ? priceAmount : latestBidAmount;
        if (currentBid === null) {
            return whileEditing ? "" : text.bidFloorUnavailable;
        }

        if (!String(rawAmount ?? "").trim()) {
            return whileEditing ? "" : text.bidAmountRequired;
        }

        const amount = Number(rawAmount);
        const minimumBid = isFirstBid ? currentBid : currentBid + BID_INCREMENT;
        if (Number.isFinite(amount) && amount >= minimumBid) {
            return "";
        }

        if (
            whileEditing
            && Number.isFinite(amount)
            && String(Math.trunc(Math.abs(amount))).length < String(Math.trunc(minimumBid)).length
        ) {
            return "";
        }

        const message = isFirstBid
            ? text.firstBidValidation(formatPrice(minimumBid))
            : text.bidValidation(formatPrice(minimumBid));
        return message;
    };
    const adjustBidAmount = (increment) => {
        const amount = Number(bidAmount);
        const nextAmount = Math.max(0, (Number.isFinite(amount) ? amount : 0) + increment);
        const nextAmountText = String(nextAmount);
        setBidSuccess("");
        updateBidDraft(nextAmountText);
        setBidError(
            hasLatestBidResult && !latestBidState.error
                ? getBidAmountError(nextAmountText)
                : ""
        );
    };
    const handleBidAmountChange = (event) => {
        const input = event.target;
        const selectionStart = input.selectionStart ?? input.value.length;
        bidCursorDigitsRef.current = input.value
            .slice(0, selectionStart)
            .replace(/\D/g, "")
            .length;

        const nextAmount = input.value.replace(/\D/g, "");
        setBidSuccess("");
        updateBidDraft(nextAmount);
        setBidError(
            hasLatestBidResult && !latestBidState.error
                ? getBidAmountError(nextAmount, { whileEditing: true })
                : ""
        );
    };
    const handleBidSubmit = async (event) => {
        event.preventDefault();
        if (isBiddingClosed) return;
        setBidError("");
        setBidSuccess("");

        if (!bidAmount.trim()) {
            setBidError(text.bidAmountRequired);
            return;
        }

        if (!hasLatestBidResult || latestBidState.error) {
            setBidError(latestBidState.error || text.latestBidLoadError);
            return;
        }

        const bidAmountError = getBidAmountError(bidAmount);
        if (bidAmountError) {
            setBidError(bidAmountError);
            return;
        }

        const amount = Number(bidAmount);
        const accessToken = localStorage.getItem("accessToken")?.trim();
        if (!accessToken) {
            try {
                sessionStorage.setItem(pendingBidKey, bidAmount);
            } catch {
                setBidError(text.bidSaveError);
                return;
            }

            navigate(`/login?returnTo=${encodeURIComponent(pathname)}`, {
                state: { returnTo: pathname },
            });
            return;
        }

        setIsSubmittingBid(true);
        try {
            const response = await addBiddingRequest({
                type: product.type ?? "",
                bidPrice: amount,
                bizId: product.bizId ?? product.productId ?? productId,
            }, accessToken);
            const responseData = response.data;
            if (responseData?.isSuccess !== true) {
                throw new Error(text.bidSubmitError);
            }

            setLatestBidState((current) => ({
                ...current,
                productId,
                amount,
                isFirstBid: false,
                loaded: true,
                error: "",
            }));
            sessionStorage.removeItem(pendingBidKey);
            setBidSuccess(text.bidSubmitted);
        } catch {
            setBidError(text.bidSubmitError);
        } finally {
            setIsSubmittingBid(false);
        }
    };

    const currentBizId = Number(product?.bizId ?? product?.productId ?? productId);
    const matchesCurrentBiz = (item) => Number(item?.stockId) === currentBizId;
    const isProductLiked = productLikes.some(matchesCurrentBiz);
    const isProductViewed = productViews.some(matchesCurrentBiz);

    if (status !== "checking" && !isAuthenticated) {
        return (
            <Navigate
                to={`/login?returnTo=${encodeURIComponent(pathname)}`}
                state={{ returnTo: pathname }}
                replace
            />
        );
    }

    return (
        <div className="admin-product-detail product-detail-user">
            {(bidError || bidSuccess) && (
                <div className="product-detail-user__toast-region">
                    <BidFeedback
                        id={bidError ? "bid-amount-error" : undefined}
                        tone={bidError ? "error" : "success"}
                        title={bidError ? bidErrorTitle : text.bidSuccessTitle}
                        message={bidError || bidSuccess}
                        isToast
                        dismissLabel={text.dismissFeedback}
                        onDismiss={() => {
                            setBidError("");
                            setBidSuccess("");
                        }}
                    />
                </div>
            )}
            {loading && (
                <div className="card admin-product-detail__status" role="status">
                    <span className="admin-product-detail__spinner" />
                    {text.loading}
                </div>
            )}

            {error && <div className="admin-product-detail__error" role="alert">{error}</div>}

            {product && !loading && (
                <>
                <header
                    className="admin-product-detail__heading"
                    data-viewed={isProductViewed ? "true" : "false"}
                >
                    <div>
                        <h1>{displayValue(productName)}</h1>
                    </div>
                    <div className="product-detail-user__heading-actions">
                        <ProductLike
                            key={productId}
                            liked={isProductLiked}
                            onLike={handleProductLike}
                        />
                        <span className="admin-product-detail__id">
                            BIZ ID: <strong>{displayValue(product.productId || productId)}</strong>
                        </span>
                    </div>
                </header>
                <div className="admin-product-detail__layout">
                    <main className="admin-product-detail__main">
                        <ProductImageGallery images={images} productName={productName} />

                        <div className="admin-product-detail__tabs" role="tablist" aria-label="Product information">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    id={`user-product-tab-${tab.id}`}
                                    aria-selected={activeTab === tab.id}
                                    aria-controls={`user-product-panel-${tab.id}`}
                                    className={activeTab === tab.id ? "is-active" : ""}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    {text.tabs[tab.id]}
                                </button>
                            ))}
                        </div>

                        <section
                            className="admin-product-detail__panel"
                            role="tabpanel"
                            id={`user-product-panel-${activeTab}`}
                            aria-labelledby={`user-product-tab-${activeTab}`}
                        >
                            {activeTab === "about" && (
                                <div className="admin-product-detail__facts">
                                    {facts.map((fact) => <DetailFact key={fact.label} {...fact} />)}
                                </div>
                            )}

                            {activeTab === "features" && (
                                <>
                                    <div className="admin-product-detail__panel-heading">
                                        <h2>{text.features}</h2>
                                    </div>
                                    <div className="admin-product-detail__features">
                                        {carFeatures.map(([label, Icon]) => (
                                            <div className="admin-product-detail__feature" key={label}>
                                                <Icon size={19} stroke={1.8} />
                                                <span>{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}

                            {activeTab === "auction" && (
                                <>
                                    <div className="admin-product-detail__panel-heading">
                                        <h2>{text.equipment}</h2>
                                    </div>
                                    <div className="admin-product-detail__accessories">
                                        {auctionAccessories.map(([label, included]) => (
                                            <article className="admin-product-detail__accessory" key={label}>
                                                <span>{label}</span>
                                                {included
                                                    ? <IconCheck size={17} aria-label="Included" />
                                                    : <IconX size={17} aria-label="Not included" />}
                                            </article>
                                        ))}
                                    </div>
                                </>
                            )}
                        </section>
                    </main>

                    <aside className="admin-product-detail__sidebar">
                        <section className="admin-product-detail__shipping product-detail-user__bidding-card">
                            <div className="product-detail-user__price-head">
                                <p className="admin-product-detail__eyebrow">{text.fobPrice}</p>
                                <strong className="admin-product-detail__price">{formattedPrice}</strong>
                            </div>
                            <dl className="product-detail-user__bidding-details">
                                <div>
                                    <dt>{text.biddingPrice}</dt>
                                    <dd className="product-detail-user__current-bid">{formattedLatestBid}</dd>
                                </div>
                                <div>
                                    <dt>{text.biddingStatus}</dt>
                                    <dd>
                                        <span className={`product-detail-user__bidding-status ${biddingStatusTone}`}>
                                            <span className="product-detail-user__bidding-status-dot" aria-hidden="true" />
                                            {biddingStatus}
                                        </span>
                                    </dd>
                                </div>
                            </dl>
                            {latestBidState.productId === productId && latestBidState.error && (
                                <BidFeedback
                                    tone="error"
                                    title={text.bidUnavailableTitle}
                                    message={latestBidState.error}
                                />
                            )}
                            <form
                                className="product-detail-user__bidding-form"
                                onSubmit={handleBidSubmit}
                                noValidate
                            >
                                <label htmlFor="bid-amount">{text.yourBid}</label>
                                {isBiddingClosed && (
                                    <BidFeedback
                                        tone="info"
                                        title={text.bidClosedTitle}
                                        message={text.bidClosed}
                                    />
                                )}
                                <div className="product-detail-user__bid-stepper">
                                    <button
                                        type="button"
                                        aria-label="Decrease bid by 10,000"
                                        onClick={() => adjustBidAmount(-BID_INCREMENT)}
                                        disabled={!hasLatestBidResult || Boolean(latestBidState.error) || isSubmittingBid || isBiddingClosed}
                                    >
                                        <IconMinus size={18} />
                                    </button>
                                    <input
                                        ref={bidInputRef}
                                        id="bid-amount"
                                        name="bidAmount"
                                        type="text"
                                        inputMode="numeric"
                                        value={formatBidAmount(bidAmount)}
                                        onChange={handleBidAmountChange}
                                        disabled={isSubmittingBid || isBiddingClosed}
                                        aria-invalid={Boolean(bidError)}
                                        aria-describedby={bidError ? "bid-amount-error" : undefined}
                                        required
                                    />
                                    <button
                                        type="button"
                                        aria-label="Increase bid by 10,000"
                                        onClick={() => adjustBidAmount(BID_INCREMENT)}
                                        disabled={!hasLatestBidResult || Boolean(latestBidState.error) || isSubmittingBid || isBiddingClosed}
                                    >
                                        <IconPlus size={18} />
                                    </button>
                                </div>
                                <button type="submit" disabled={isSubmittingBid || isBiddingClosed}>
                                    {isSubmittingBid ? text.bidSubmitting : text.submitBid}
                                </button>
                            </form>
                        </section>

                        <section className="admin-product-detail__safety">
                            <div className="admin-product-detail__safety-heading">
                                <span><IconShieldCheck size={20} /></span>
                                <h3>{text.safety}</h3>
                            </div>
                            <ul>
                                {text.safetyTips.map((tip) => (
                                    <li className="admin-product-detail__safety-item" key={tip}>
                                        <IconCheck size={20} />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </aside>
                </div>
                {/* <section className="product-detail-user__feedback" aria-labelledby="customer-feedback-title">
                    <h2 id="customer-feedback-title">{text.feedback}</h2>
                    {customerReviews.length > 0 && (
                        <div className="product-detail-user__feedback-grid">
                            {customerReviews.map((review, index) => (
                                <article
                                    className="product-detail-user__feedback-card"
                                    key={review.id ?? `${review.clientName}-${index}`}
                                >
                                    <blockquote>
                                        <IconQuote size={28} stroke={1.8} />
                                        <p>{isRussian ? (review.textReview || review.reviewText || "") : getReviewText(review, text.noFeedback)}</p>
                                    </blockquote>
                                    <div className="product-detail-user__feedback-author">
                                        <img
                                            src={getReviewImage(review)}
                                            alt={review.countryName || review.countryname ? `${review.countryName || review.countryname} flag` : "Customer"}
                                        />
                                        <div>
                                            <h3>{review.clientName || "Customer"}</h3>
                                            <p>{isRussian ? (review.countryName || text.buyer) : text.buyer}</p>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section> */}
                </>
            )}

        </div>
    );
};

export default ProductDetails;
