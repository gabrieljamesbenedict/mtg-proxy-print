import { useState, useCallback } from "react";
import type { PrintSettings } from "../model/PrintSettings";
import { defaultPrintSettings, printSettingsDefaults } from "../model/PrintSettings";

const STORAGE_KEY = "mtg-proxy-print-settings";

const savePrintSettings = (settings: PrintSettings): void => {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
        console.warn("Failed to save print settings to sessionStorage:", error);
    }
};

const loadPrintSettings = (): PrintSettings | null => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as PrintSettings;
    } catch (error) {
        console.warn("Failed to load print settings from sessionStorage:", error);
        return null;
    }
};

const clampSettings = (settings: PrintSettings): PrintSettings => {
    return {
        ...settings,
        cardSizePercent: Math.min(
            Math.max(settings.cardSizePercent, printSettingsDefaults.minCardSizePercent),
            printSettingsDefaults.maxCardSizePercent
        ),
        gapSpacing: Math.min(
            Math.max(settings.gapSpacing, printSettingsDefaults.minGapSpacing),
            printSettingsDefaults.maxGapSpacing
        ),
        bleedWidth: Math.min(
            Math.max(settings.bleedWidth, printSettingsDefaults.minBleedWidth),
            printSettingsDefaults.maxBleedWidth
        ),
        guideWidth: Math.min(
            Math.max(settings.guideWidth, printSettingsDefaults.minGuideWidth),
            printSettingsDefaults.maxGuideWidth
        ),
    };
};

export const usePrintSettings = (initialSettings?: PrintSettings) => {
    const [settings, setSettings] = useState<PrintSettings>(() => {
        const saved = loadPrintSettings();
        return saved ?? initialSettings ?? defaultPrintSettings();
    });

    const updateSettings = useCallback(
        (next: Partial<PrintSettings> | ((prev: PrintSettings) => PrintSettings)): void => {
            const resolved =
                typeof next === "function" ? next(settings) : { ...settings, ...next };
            const clamped = clampSettings(resolved);
            savePrintSettings(clamped);
            setSettings(clamped);
        },
        [settings]
    );

    const resetSettings = useCallback((): void => {
        const defaults = defaultPrintSettings();
        savePrintSettings(defaults);
        setSettings(defaults);
    }, []);

    return { settings, updateSettings, resetSettings };
};
