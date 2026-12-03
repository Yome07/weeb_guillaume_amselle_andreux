import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useLanguage } from '../context/LanguageContext';
import { Link } from 'react-router-dom';
import { useLoginForm } from '../hooks/useLoginForm';
import type { FormEvent } from 'react';


/**
 * Page de connexion (Login)
 * Contient un formulaire avec email et password
 */
function Login() {
  const { t } = useLanguage(); // Hook pour accéder aux traductions

  // Logique du formulaire extraite dans un hook personnalisé
  const {
    email,
    password,
    error,
    isLoading,
    requiresTwoFactor,
    twoFactorCode,
    setEmail,
    setPassword,
    setTwoFactorCode,
    handleSubmit: submitForm,
    handleVerifyTwoFactor: verifyTwoFactorForm,
    cancelTwoFactor,
  } = useLoginForm();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => submitForm(event, t);

  const handleVerifyTwoFactor = (event: FormEvent<HTMLFormElement>) =>
      verifyTwoFactorForm(event, t);

  return (
    <>
      {/* Container du formulaire */}
      <div className="mx-auto flex flex-col items-center gap-8 w-full max-w-3xs">

        {/* Titre principal */}
        <h2 className="text-white font-extrabold text-4xl text-center">
          {requiresTwoFactor
              ? t.login.twoFactor.title
              : t.login.title}
        </h2>

        {requiresTwoFactor ? (
            <form
                onSubmit={handleVerifyTwoFactor}
                className="w-full flex flex-col gap-8"
            >
              <p className="text-white text-center">
                {t.login.twoFactor.description}
              </p>

              <Input
                  label={t.login.twoFactor.codeLabel}
                  type="text"
                  id="twoFactorCode"
                  value={twoFactorCode}
                  onChange={(event) => setTwoFactorCode(event.target.value)}
              />

              {error && (
                  <p role="alert" className="text-red-400 text-sm text-center">
                    {error}
                  </p>
              )}

              <Button
                  type="submit"
                  className="w-3/5 mx-auto"
                  disabled={isLoading}
              >
                {isLoading
                    ? t.login.twoFactor.verifying
                    : t.login.twoFactor.submit}
              </Button>

              <button
                  type="button"
                  onClick={cancelTwoFactor}
                  disabled={isLoading}
                  className="text-white underline text-sm hover:text-purple-light disabled:opacity-50"
              >
                {t.login.twoFactor.cancel}
              </button>
            </form>
        ) : (
          <>
            {/* Formulaire de connexion */}
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-8">

              {/* Champ Email */}
              <Input
                label={t.login.form.email}
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {/* Champ Password */}
              <Input
                label={t.login.form.password}
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {/* Affichage des erreurs API */}
              {error && (
                  <p role="alert" className="text-red-400 text-sm text-center">{error}</p>
              )}

              {/* Bouton de soumission */}
              <Button type="submit" className="w-3/5 mx-auto" disabled={isLoading}>
                {isLoading ? t.login.loading : t.login.form.submit}
              </Button>
            </form>

            {/* Lien mot de passe oublié */}
            <Link
              to={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ''}`}
              className="text-white font-inter font-semibold text-sm text-center hover:text-purple-light transition"
            >
              {t.login.form.forgotPassword}
            </Link>

            {/* Texte inscription */}
            <p className="text-gray-light font-poppins font-medium text-xs leading-5 text-center max-w-3/5">
              {t.login.form.noAccount}{' '}<Link to="/register" className='text-white underline'>{t.login.form.createAccount}</Link>
            </p>
          </>
        )}
      </div>
    </>
  );
}

export default Login;

