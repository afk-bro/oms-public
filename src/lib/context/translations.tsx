'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

// Default translations for the booking wizard
export const defaultTranslations: Record<string, Record<string, string>> = {
  en: {
    bookNow: 'Book Now',
    selectDates: 'Select Dates',
    checkIn: 'Check-In',
    checkOut: 'Check-Out',
    guests: 'Guests',
    adults: 'Adults',
    children: 'Children',
    selectResource: 'Select Resource',
    availableResources: 'Available Resources',
    noAvailability: 'No availability for selected dates',
    perNight: 'per night',
    total: 'Total',
    continue: 'Continue',
    back: 'Back',
    guestDetails: 'Guest Details',
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    phone: 'Phone',
    address: 'Address',
    specialRequests: 'Special Requests',
    payment: 'Payment',
    payNow: 'Pay Now',
    confirmBooking: 'Confirm Booking',
    bookingConfirmed: 'Booking Confirmed!',
    confirmationNumber: 'Confirmation Number',
    thankYou: 'Thank you for your reservation',
    viewBooking: 'View Booking',
    addToCalendar: 'Add to Calendar',
    selectResourceType: 'Select Resource Type',
    resourceTypeDescription: 'Choose the type of accommodation for your stay',
    dates: 'Dates',
    resource: 'Resource',
    select: 'Select',
    extras: 'Extras',
    details: 'Details',
    confirm: 'Confirm',
    optional: 'Optional',
    required: 'Required',
    nights: 'nights',
    night: 'night',
    capacity: 'Capacity',
    features: 'Features',
    selectedExtras: 'Selected Extras',
    noExtras: 'No extras selected',
    subtotal: 'Subtotal',
    tax: 'Tax',
    deposit: 'Deposit',
    balanceDue: 'Balance Due',
    cardNumber: 'Card Number',
    expiryDate: 'Expiry Date',
    cvc: 'CVC',
    processing: 'Processing...',
    paymentSuccessful: 'Payment Successful',
    paymentFailed: 'Payment Failed',
    tryAgain: 'Try Again',
    bookingDetails: 'Booking Details',
    guestInformation: 'Guest Information',
    checkInTime: 'Check-in Time',
    checkOutTime: 'Check-out Time',
    importantInformation: 'Important Information',
    createAccount: 'Create Account',
    createAccountDesc: 'Save your booking and manage reservations',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    groupBooking: 'Group Booking',
    selectMultiple: 'Select Multiple Resources',
    resourcesSelected: 'resources selected',
  },
  es: {
    bookNow: 'Reservar Ahora',
    selectDates: 'Seleccionar Fechas',
    checkIn: 'Llegada',
    checkOut: 'Salida',
    guests: 'Huéspedes',
    adults: 'Adultos',
    children: 'Niños',
    selectResource: 'Seleccionar Recurso',
    availableResources: 'Recursos Disponibles',
    noAvailability: 'No hay disponibilidad para las fechas seleccionadas',
    perNight: 'por noche',
    total: 'Total',
    continue: 'Continuar',
    back: 'Atrás',
    guestDetails: 'Datos del Huésped',
    firstName: 'Nombre',
    lastName: 'Apellido',
    email: 'Correo Electrónico',
    phone: 'Teléfono',
    address: 'Dirección',
    specialRequests: 'Solicitudes Especiales',
    payment: 'Pago',
    payNow: 'Pagar Ahora',
    confirmBooking: 'Confirmar Reserva',
    bookingConfirmed: '¡Reserva Confirmada!',
    confirmationNumber: 'Número de Confirmación',
    thankYou: 'Gracias por su reserva',
    viewBooking: 'Ver Reserva',
    addToCalendar: 'Agregar al Calendario',
    selectResourceType: 'Seleccionar Tipo de Recurso',
    resourceTypeDescription: 'Elija el tipo de alojamiento para su estancia',
    dates: 'Fechas',
    resource: 'Recurso',
    select: 'Seleccionar',
    extras: 'Extras',
    details: 'Detalles',
    confirm: 'Confirmar',
    optional: 'Opcional',
    required: 'Requerido',
    nights: 'noches',
    night: 'noche',
    capacity: 'Capacidad',
    features: 'Características',
    selectedExtras: 'Extras Seleccionados',
    noExtras: 'Sin extras seleccionados',
    subtotal: 'Subtotal',
    tax: 'Impuesto',
    deposit: 'Depósito',
    balanceDue: 'Saldo Pendiente',
    cardNumber: 'Número de Tarjeta',
    expiryDate: 'Fecha de Vencimiento',
    cvc: 'CVC',
    processing: 'Procesando...',
    paymentSuccessful: 'Pago Exitoso',
    paymentFailed: 'Pago Fallido',
    tryAgain: 'Intentar de Nuevo',
    bookingDetails: 'Detalles de la Reserva',
    guestInformation: 'Información del Huésped',
    checkInTime: 'Hora de Llegada',
    checkOutTime: 'Hora de Salida',
    importantInformation: 'Información Importante',
    createAccount: 'Crear Cuenta',
    createAccountDesc: 'Guarde su reserva y gestione sus reservaciones',
    password: 'Contraseña',
    confirmPassword: 'Confirmar Contraseña',
    groupBooking: 'Reserva de Grupo',
    selectMultiple: 'Seleccionar Múltiples Recursos',
    resourcesSelected: 'recursos seleccionados',
  },
  fr: {
    bookNow: 'Réserver Maintenant',
    selectDates: 'Sélectionner les Dates',
    checkIn: 'Arrivée',
    checkOut: 'Départ',
    guests: 'Invités',
    adults: 'Adultes',
    children: 'Enfants',
    selectResource: 'Sélectionner Ressource',
    availableResources: 'Ressources Disponibles',
    noAvailability: 'Aucune disponibilité pour les dates sélectionnées',
    perNight: 'par nuit',
    total: 'Total',
    continue: 'Continuer',
    back: 'Retour',
    guestDetails: 'Détails du Client',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone',
    address: 'Adresse',
    specialRequests: 'Demandes Spéciales',
    payment: 'Paiement',
    payNow: 'Payer Maintenant',
    confirmBooking: 'Confirmer Réservation',
    bookingConfirmed: 'Réservation Confirmée!',
    confirmationNumber: 'Numéro de Confirmation',
    thankYou: 'Merci pour votre réservation',
    viewBooking: 'Voir Réservation',
    addToCalendar: 'Ajouter au Calendrier',
    selectResourceType: 'Sélectionner Type de Ressource',
    resourceTypeDescription: 'Choisissez le type d\'hébergement pour votre séjour',
    dates: 'Dates',
    resource: 'Ressource',
    select: 'Sélectionner',
    extras: 'Extras',
    details: 'Détails',
    confirm: 'Confirmer',
    optional: 'Optionnel',
    required: 'Requis',
    nights: 'nuits',
    night: 'nuit',
    capacity: 'Capacité',
    features: 'Caractéristiques',
    selectedExtras: 'Extras Sélectionnés',
    noExtras: 'Aucun extra sélectionné',
    subtotal: 'Sous-total',
    tax: 'Taxe',
    deposit: 'Dépôt',
    balanceDue: 'Solde Dû',
    cardNumber: 'Numéro de Carte',
    expiryDate: 'Date d\'Expiration',
    cvc: 'CVC',
    processing: 'Traitement...',
    paymentSuccessful: 'Paiement Réussi',
    paymentFailed: 'Paiement Échoué',
    tryAgain: 'Réessayer',
    bookingDetails: 'Détails de la Réservation',
    guestInformation: 'Informations Client',
    checkInTime: 'Heure d\'Arrivée',
    checkOutTime: 'Heure de Départ',
    importantInformation: 'Informations Importantes',
    createAccount: 'Créer un Compte',
    createAccountDesc: 'Enregistrez votre réservation et gérez vos réservations',
    password: 'Mot de Passe',
    confirmPassword: 'Confirmer le Mot de Passe',
    groupBooking: 'Réservation de Groupe',
    selectMultiple: 'Sélectionner Plusieurs Ressources',
    resourcesSelected: 'ressources sélectionnées',
  },
};

// Available languages with flags
export const availableLanguages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
];

interface TranslationsContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
  availableLanguages: typeof availableLanguages;
  enabledLanguages: string[];
}

const TranslationsContext = createContext<TranslationsContextType | null>(null);

const LANGUAGE_STORAGE_KEY = 'oms_booking_language';

// Detect browser language
function detectBrowserLanguage(enabledLanguages: string[]): string {
  if (typeof window === 'undefined') return 'en';

  const browserLang = navigator.language.split('-')[0] || 'en';
  if (enabledLanguages.includes(browserLang)) {
    return browserLang;
  }
  return 'en';
}

// Get saved language from localStorage
function getSavedLanguage(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(LANGUAGE_STORAGE_KEY);
}

// Save language to localStorage
function saveLanguage(lang: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
}

interface TranslationsProviderProps {
  children: ReactNode;
  enabledLanguages?: string[];
  defaultLanguage?: string;
  autoDetect?: boolean;
  customTranslations?: Record<string, Record<string, string>>;
}

export function TranslationsProvider({
  children,
  enabledLanguages = ['en', 'es', 'fr'],
  defaultLanguage = 'en',
  autoDetect = true,
  customTranslations = {},
}: TranslationsProviderProps) {
  const [language, setLanguageState] = useState<string>(() => {
    // First check localStorage
    const saved = getSavedLanguage();
    if (saved && enabledLanguages.includes(saved)) {
      return saved;
    }
    // Then try browser detection if enabled
    if (autoDetect) {
      return detectBrowserLanguage(enabledLanguages);
    }
    return defaultLanguage;
  });

  // Merge custom translations with defaults
  const translations = { ...defaultTranslations };
  Object.keys(customTranslations).forEach(lang => {
    translations[lang] = { ...translations[lang], ...customTranslations[lang] };
  });

  const setLanguage = useCallback((lang: string) => {
    if (enabledLanguages.includes(lang)) {
      setLanguageState(lang);
      saveLanguage(lang);
    }
  }, [enabledLanguages]);

  // Re-detect language on mount (client-side)
  useEffect(() => {
    const saved = getSavedLanguage();
    if (saved && enabledLanguages.includes(saved)) {
      setLanguageState(saved);
    } else if (autoDetect) {
      const detected = detectBrowserLanguage(enabledLanguages);
      setLanguageState(detected);
    }
  }, [autoDetect, enabledLanguages]);

  // Translation function
  const t = useCallback((key: string): string => {
    const langTranslations = translations[language] || translations['en'] || {};
    const englishTranslations = translations['en'] || {};
    return langTranslations[key] || englishTranslations[key] || key;
  }, [language, translations]);

  const filteredLanguages = availableLanguages.filter(
    lang => enabledLanguages.includes(lang.code)
  );

  return (
    <TranslationsContext.Provider
      value={{
        language,
        setLanguage,
        t,
        availableLanguages: filteredLanguages,
        enabledLanguages,
      }}
    >
      {children}
    </TranslationsContext.Provider>
  );
}

export function useTranslations() {
  const context = useContext(TranslationsContext);
  if (!context) {
    throw new Error('useTranslations must be used within a TranslationsProvider');
  }
  return context;
}

// Hook that provides a fallback if context is not available
export function useTranslationsOptional() {
  const context = useContext(TranslationsContext);

  // Return a default implementation if context is not available
  if (!context) {
    const enTranslations = defaultTranslations['en'] || {};
    return {
      language: 'en',
      setLanguage: () => {},
      t: (key: string) => enTranslations[key] || key,
      availableLanguages: availableLanguages.filter(l => ['en', 'es', 'fr'].includes(l.code)),
      enabledLanguages: ['en', 'es', 'fr'],
    };
  }

  return context;
}
