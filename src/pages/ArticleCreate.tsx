import { useArticleForm } from '../hooks/useArticleForm';
//import { FormEvent } from 'react';
import ArticleForm from "../components/ui/ArticleForm.tsx";
import { useLanguage } from '../context/LanguageContext';

/**
 * Page de création d'un article (authentifié uniquement)
 * Formulaire avec validation : titre et contenu requis
 */
function ArticleCreate() {
    const { t } = useLanguage();
    const {
        title,
        content,
        errors,
        apiError,
        isLoading,
        setTitle,
        setContent,
        handleSubmit,
    } = useArticleForm(t);

    return (
        <>
            {/* Titre */}
            <div className="text-center mb-8 lg:mb-12 max-w-4xl mx-auto">
                <h1 className="text-white font-extrabold text-4xl mb-6 lg:text-6xl">
                    {t.articleCreate.title}
                </h1>
                <p className="text-white lg:text-lg">
                    {t.articleCreate.description}
                </p>
            </div>

            {/* Formulaire */}
            <div className="w-full max-w-sm lg:max-w-2xl p-8 lg:p-12 border-2 border-purple-light rounded-3xl bg-purple-dark mx-auto">
                <ArticleForm
                    title={title}
                    content={content}
                    errors={errors}
                    apiError={apiError}
                    isLoading={isLoading}
                    submitLabel={t.articleCreate.publish}
                    labels={t.articleForm}
                    onTitleChange={setTitle}
                    onContentChange={setContent}
                    onSubmit={handleSubmit}
                />
            </div>
        </>
    );
}

export default ArticleCreate;
