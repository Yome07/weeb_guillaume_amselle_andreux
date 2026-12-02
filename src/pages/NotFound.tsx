import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

/**
 *
 * Page 404 - Not Found
 *
 */
function NotFound() {
    const { t } = useLanguage();
    return (
        <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-white font-extrabold text-6xl lg:text-8xl mb-6">404</h1>
            <p className="text-white text-xl mb-8">{t.notFound.message}</p>
            <Link to="/" className="text-purple-light hover:underline">
                {t.notFound.backHome}
            </Link>
        </div>
    );
}

export default NotFound;
