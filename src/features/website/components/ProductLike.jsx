import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IconHeart } from "@tabler/icons-react";

const isUserLoggedIn = () => Boolean(localStorage.getItem("accessToken")?.trim());

const likeText = {
    en: {
        like: "Like",
        liked: "Liked",
        unlike: "Remove like",
        loginMessage: "Please log in to like this vehicle.",
        login: "Login",
        dismiss: "Not now",
        likeError: "We couldn't save your like. Please try again.",
    },
    ru: {
        like: "Нравится",
        liked: "В избранном",
        unlike: "Убрать из избранного",
        loginMessage: "Войдите, чтобы добавить автомобиль в избранное.",
        login: "Войти",
        dismiss: "Не сейчас",
        likeError: "Не удалось сохранить отметку. Попробуйте еще раз.",
    },
};

const ProductLike = ({ liked = false, onLike }) => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const labels = /^\/(?:ru|RU)(?:\/|$)/i.test(pathname) ? likeText.ru : likeText.en;
    const [loginPrompt, setLoginPrompt] = useState(false);
    const [likeError, setLikeError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const handleLikeClick = async () => {
        if (isSaving) return;

        if (!isUserLoggedIn()) {
            setLikeError("");
            setLoginPrompt(true);
            return;
        }

        const nextLiked = !liked;
        setLoginPrompt(false);
        setLikeError("");
        setIsSaving(true);
        try {
            await onLike(nextLiked);
        } catch {
            setLikeError(labels.likeError);
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogin = () => {
        navigate(`/login?returnTo=${encodeURIComponent(pathname)}`, {
            state: { returnTo: pathname },
        });
    };

    return (
        <>
            <button
                type="button"
                className={`product-detail-user__like${liked ? " is-liked" : ""}`}
                aria-pressed={liked}
                aria-label={liked ? labels.unlike : labels.like}
                disabled={isSaving}
                onClick={handleLikeClick}
            >
                <IconHeart size={18} stroke={1.8} fill={liked ? "currentColor" : "none"} />
                <span>{liked ? labels.liked : labels.like}</span>
            </button>
            {likeError && !loginPrompt && (
                <div className="product-detail-user__like-login" role="alert">
                    <p>{likeError}</p>
                </div>
            )}
            {loginPrompt && (
                <div className="product-detail-user__like-login" role="status">
                    <p>{labels.loginMessage}</p>
                    <div className="product-detail-user__like-login-actions">
                        <button type="button" onClick={handleLogin}>
                            {labels.login}
                        </button>
                        <button type="button" onClick={() => setLoginPrompt(false)}>
                            {labels.dismiss}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ProductLike;
