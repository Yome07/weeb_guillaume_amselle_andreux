import { QRCodeSVG } from 'qrcode.react';

import type { AuthUser } from '../../context/AuthContext';
import type { Translations } from '../../context/LanguageContext';
import type { UseTwoFactorSettingsReturn } from '../../hooks/useTwoFactorSettings';

interface TwoFactorSecuritySectionProps {
    user: AuthUser | null;
    settings: UseTwoFactorSettingsReturn;
    t: Translations['dashboard']['security'];
}

export function TwoFactorSecuritySection({
     user,
     settings,
     t,
    }: TwoFactorSecuritySectionProps) {
    const {
        setupData,
        code,
        setCode,
        isLoading,
        error,
        message,
        handleStartSetup,
        handleConfirmSetup,
        handleDisable,
        cancelSetup,
    } = settings;

    return (
        <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark">
            <h2 className="text-white font-bold text-lg mb-4">
                {t.title}
            </h2>

            <p className="text-white mb-4">
                {user?.is_two_factor_enabled
                    ? t.enabled
                    : t.disabled}
            </p>

            {message && (
                <p className="text-green-400 text-sm mb-4" role="status">
                    {message}
                </p>
            )}

            {error && (
                <p className="text-red-400 text-sm mb-4" role="alert">
                    {error}
                </p>
            )}

            {user?.is_two_factor_enabled ? (
                // Formulaire de désactivation
                <form
                    onSubmit={handleDisable}
                    noValidate
                    className="space-y-4"
                >
                    <div>
                        <label
                            htmlFor="two-factor-disable-code"
                            className="block text-gray-400 text-sm mb-1"
                        >
                            {t.codeLabel}
                        </label>

                        <input
                            id="two-factor-disable-code"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                            aria-invalid={Boolean(error)}
                            className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-600"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
                    >
                        {isLoading
                            ? t.disabling
                            : t.confirmDisable}
                    </button>
                </form>
            ) : setupData ? (
                // QR code, secret et formulaire de confirmation
                <div className="space-y-4">
                    <p className="text-white">
                        {t.setupInstructions}
                    </p>

                    <div className="inline-block rounded-xl bg-white p-4">
                        <QRCodeSVG
                            value={setupData.provisioning_uri}
                            size={260}
                            title={t.qrTitle}
                        />
                    </div>

                    <p className="text-white">
                        {t.manualKey}
                    </p>

                    <code className="block break-all text-white">
                        {setupData.secret}
                    </code>

                    <form
                        onSubmit={handleConfirmSetup}
                        noValidate
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="two-factor-setup-code"
                                className="block text-gray-400 text-sm mb-1"
                            >
                                {t.codeLabel}
                            </label>

                            <input
                                id="two-factor-setup-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                value={code}
                                onChange={(event) => setCode(event.target.value)}
                                aria-invalid={Boolean(error)}
                                className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-600"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-50"
                        >
                            {isLoading
                                ? t.confirming
                                : t.confirmEnable}
                        </button>

                        <button
                            type="button"
                            onClick={cancelSetup}
                            disabled={isLoading}
                            className="ml-3 text-white underline disabled:opacity-50"
                        >
                            {t.cancel}
                        </button>
                    </form>
                </div>
            ) : (
                // Bouton pour démarrer la configuration
                <button
                    type="button"
                    onClick={handleStartSetup}
                    disabled={isLoading}
                    className="px-6 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-50"
                >
                    {isLoading
                        ? t.settingUp
                        : t.enable}
                </button>
            )}
        </div>
    );
}
