'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Lock, AlertCircle, Check, Loader2, Info, Calendar, Tag, Gift, X as XIcon, Plus, Trash2, Users, Heart } from 'lucide-react';
import { OrganizationConfig } from '@/lib/data/mock-organizations';
import { BookingState } from '../BookingWizard';
import { mockResourceTypes } from './Step2ResourceType';
import { mockResources } from './Step3ResourceSelect';
import { mockExtras } from './Step4Extras';
import { validatePromoCode, applyPromoCode, PromoCode } from '@/lib/data/promo-codes-store';
import { detectCardBrand, getCardBrandDisplayName, generateSuggestedSplits } from '@/lib/data/split-payment-store';
import {
  getLoyaltySettings,
  getLoyaltyAccount,
  canRedeemPoints,
  pointsToDollars,
  type LoyaltyProgramSettings,
  type LoyaltyAccount,
} from '@/lib/data/loyalty-program-store';
import {
  getReferralSettings,
  validateReferralCode,
  calculateRefereeDiscount,
  type ReferralProgramSettings,
  type ReferralCode as ReferralCodeType,
} from '@/lib/data/referral-store';
import { Star, Award } from 'lucide-react';

// Gift card type and helper functions
interface GiftCard {
  id: string;
  code: string;
  initialValue: number;
  currentBalance: number;
  currency: string;
  status: 'active' | 'redeemed' | 'expired' | 'disabled';
  createdAt: string;
  expiresAt?: string;
  recipientEmail?: string;
  recipientName?: string;
  redemptions: Array<{
    id: string;
    amount: number;
    bookingId: string;
    bookingConfirmation: string;
    redeemedAt: string;
  }>;
}

function getGiftCardsFromSettings(): GiftCard[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.giftCards || [];
    }
  } catch {
    // Ignore errors
  }
  return [];
}

function isGiftCardsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.giftCardsEnabled ?? false;
    }
  } catch {
    // Ignore errors
  }
  return false;
}

export function updateGiftCardBalance(cardId: string, amount: number, bookingId: string, bookingConfirmation: string): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      const giftCards = parsed.giftCards || [];
      const updatedCards = giftCards.map((card: GiftCard) => {
        if (card.id === cardId) {
          const newBalance = card.currentBalance - amount;
          return {
            ...card,
            currentBalance: newBalance,
            status: newBalance <= 0 ? 'redeemed' : card.status,
            redemptions: [
              ...card.redemptions,
              {
                id: `redemption-${Date.now()}`,
                amount,
                bookingId,
                bookingConfirmation,
                redeemedAt: new Date().toISOString(),
              },
            ],
          };
        }
        return card;
      });
      parsed.giftCards = updatedCards;
      localStorage.setItem('oms_org_settings', JSON.stringify(parsed));
    }
  } catch {
    // Ignore errors
  }
}

// Helper to get deposit settings from localStorage
function getDepositSettings() {
  if (typeof window === 'undefined') {
    return { requireDeposit: true, depositType: 'percent', depositPercent: 50, depositFixedAmount: 100, balanceDueDays: 7 };
  }

  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        requireDeposit: parsed.requireDeposit ?? true,
        depositType: parsed.depositType ?? 'percent',
        depositPercent: parsed.depositPercent ?? 50,
        depositFixedAmount: parsed.depositFixedAmount ?? 100,
        balanceDueDays: parsed.balanceDueDays ?? 7,
      };
    }
  } catch {
    // Ignore errors
  }
  return { requireDeposit: true, depositType: 'percent', depositPercent: 50, depositFixedAmount: 100, balanceDueDays: 7 };
}

// Helper to get split payment settings from localStorage
function getSplitPaymentSettings() {
  if (typeof window === 'undefined') {
    return { enabled: false, maxCards: 4, minAmount: 10, allowCustom: true, showSuggestions: true };
  }

  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        enabled: parsed.splitPaymentsEnabled ?? false,
        maxCards: parsed.splitPaymentsMaxCards ?? 4,
        minAmount: parsed.splitPaymentsMinAmount ?? 10,
        allowCustom: parsed.splitPaymentsAllowCustom ?? true,
        showSuggestions: parsed.splitPaymentsShowSuggestions ?? true,
      };
    }
  } catch {
    // Ignore errors
  }
  return { enabled: false, maxCards: 4, minAmount: 10, allowCustom: true, showSuggestions: true };
}

// Helper to get tipping settings from localStorage
function getTippingSettings() {
  if (typeof window === 'undefined') {
    return { enabled: false, suggestions: [15, 18, 20], allowCustom: true, defaultSelection: 'none', label: 'Add a tip for our staff', showInSummary: true };
  }

  try {
    const stored = localStorage.getItem('oms_org_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        enabled: parsed.tippingEnabled ?? false,
        suggestions: parsed.tipSuggestions ?? [15, 18, 20],
        allowCustom: parsed.allowCustomTip ?? true,
        defaultSelection: parsed.tipDefaultSelection ?? 'none',
        label: parsed.tipLabel ?? 'Add a tip for our staff',
        showInSummary: parsed.showTipInOrderSummary ?? true,
      };
    }
  } catch {
    // Ignore errors
  }
  return { enabled: false, suggestions: [15, 18, 20], allowCustom: true, defaultSelection: 'none', label: 'Add a tip for our staff', showInSummary: true };
}

// Split payment card interface
interface SplitCard {
  id: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardName: string;
  amount: number;
  errors: Record<string, string>;
}

interface Step6PaymentProps {
  config: OrganizationConfig;
  bookingState: BookingState;
  updateBookingState: (updates: Partial<BookingState>) => void;
  errors: Record<string, string>;
  onPaymentComplete: (createAccount?: boolean, accountPassword?: string) => void;
  createAccount?: boolean;
  accountPassword?: string;
}

export function Step6Payment({
  config,
  bookingState,
  errors,
  onPaymentComplete,
  createAccount = false,
  accountPassword = '',
}: Step6PaymentProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [depositSettings, setDepositSettings] = useState(getDepositSettings);

  // Promo code state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: PromoCode;
    discountAmount: number;
  } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  // Gift card state
  const [giftCardInput, setGiftCardInput] = useState('');
  const [appliedGiftCard, setAppliedGiftCard] = useState<{
    card: GiftCard;
    amountToUse: number;
  } | null>(null);
  const [giftCardError, setGiftCardError] = useState('');
  const [isApplyingGiftCard, setIsApplyingGiftCard] = useState(false);
  const [giftCardsEnabled, setGiftCardsEnabled] = useState(false);

  // Loyalty points state
  const [loyaltySettings, setLoyaltySettings] = useState<LoyaltyProgramSettings | null>(null);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccount | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [appliedLoyaltyPoints, setAppliedLoyaltyPoints] = useState<{
    points: number;
    dollarValue: number;
  } | null>(null);
  const [loyaltyError, setLoyaltyError] = useState('');

  // Referral code state
  const [referralSettings, setReferralSettings] = useState<ReferralProgramSettings | null>(null);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [appliedReferralCode, setAppliedReferralCode] = useState<{
    code: ReferralCodeType;
    discountAmount: number;
  } | null>(null);
  const [referralError, setReferralError] = useState('');
  const [isApplyingReferral, setIsApplyingReferral] = useState(false);

  // Split payment state
  const [splitPaymentSettings, setSplitPaymentSettings] = useState(getSplitPaymentSettings);
  const [useSplitPayment, setUseSplitPayment] = useState(false);
  const [splitCards, setSplitCards] = useState<SplitCard[]>([]);

  // Tipping state
  const [tippingSettings, setTippingSettings] = useState(getTippingSettings);
  const [selectedTipPercent, setSelectedTipPercent] = useState<number | null>(null);
  const [customTipAmount, setCustomTipAmount] = useState<number | null>(null);
  const [showCustomTip, setShowCustomTip] = useState(false);

  // Load deposit settings, gift card settings, split payment settings, tipping settings, and loyalty settings on mount
  useEffect(() => {
    setDepositSettings(getDepositSettings());
    setGiftCardsEnabled(isGiftCardsEnabled());
    setSplitPaymentSettings(getSplitPaymentSettings());

    // Load tipping settings and set default
    const tipSettings = getTippingSettings();
    setTippingSettings(tipSettings);
    if (tipSettings.enabled && tipSettings.defaultSelection !== 'none') {
      setSelectedTipPercent(parseInt(tipSettings.defaultSelection));
    }

    // Load loyalty settings and account
    const settings = getLoyaltySettings(config.slug);
    setLoyaltySettings(settings);

    // Check if guest has a loyalty account
    if (bookingState.guestEmail) {
      const account = getLoyaltyAccount(bookingState.guestEmail, config.slug);
      setLoyaltyAccount(account);
    }

    // Load referral settings
    const refSettings = getReferralSettings(config.slug);
    setReferralSettings(refSettings);

    // Check for referral code from URL
    if (refSettings?.enabled && typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const refCode = urlParams.get('ref');
      if (refCode) {
        setReferralCodeInput(refCode);
      }
    }
  }, [config.slug, bookingState.guestEmail]);

  // Get selected resource type
  const selectedType = mockResourceTypes.find((t) => t.id === bookingState.resourceTypeId);

  // Get selected resource (if specific)
  const selectedResource = bookingState.resourceId
    ? mockResources.find((r) => r.id === bookingState.resourceId)
    : null;

  // Calculate number of nights
  const nights =
    bookingState.checkInDate && bookingState.checkOutDate
      ? Math.ceil(
          (new Date(bookingState.checkOutDate).getTime() -
            new Date(bookingState.checkInDate).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 1;

  // Get base price (from selected resource or resource type default)
  const basePrice = selectedResource?.basePrice || selectedType?.basePrice || 0;

  // Calculate stay cost
  const stayCost = basePrice * nights;

  // Calculate extras cost
  const extrasCost = bookingState.extras.reduce((total, item) => {
    const extra = mockExtras.find((e) => e.id === item.id);
    return total + (extra?.price || 0) * item.quantity;
  }, 0);

  // Calculate totals
  const subtotal = stayCost + extrasCost;
  const promoDiscount = appliedPromo?.discountAmount || 0;
  const referralDiscount = appliedReferralCode?.discountAmount || 0;
  const discount = promoDiscount + referralDiscount;
  const discountedSubtotal = subtotal - discount;
  const taxRate = 0.08; // 8% tax
  const taxes = discountedSubtotal * taxRate;

  // Calculate tip amount (based on subtotal before discounts/taxes)
  const tipAmount = customTipAmount !== null
    ? customTipAmount
    : selectedTipPercent !== null
    ? subtotal * (selectedTipPercent / 100)
    : 0;

  const totalBeforeGiftCard = discountedSubtotal + taxes + tipAmount;

  // Apply gift card credit
  const giftCardCredit = appliedGiftCard?.amountToUse || 0;
  const totalAfterGiftCard = Math.max(0, totalBeforeGiftCard - giftCardCredit);

  // Apply loyalty points discount
  const loyaltyPointsDiscount = appliedLoyaltyPoints?.dollarValue || 0;
  const total = Math.max(0, totalAfterGiftCard - loyaltyPointsDiscount);

  // Calculate deposit amount
  const { requireDeposit, depositType, depositPercent, depositFixedAmount, balanceDueDays } = depositSettings;
  let depositAmount = total; // Default to full amount if no deposit
  if (requireDeposit && total > 0) {
    if (depositType === 'percent') {
      depositAmount = total * (depositPercent / 100);
    } else {
      depositAmount = Math.min(depositFixedAmount, total);
    }
  }
  const balanceDue = total - depositAmount;

  // Calculate balance due date
  const getBalanceDueDate = () => {
    if (!bookingState.checkInDate) return null;
    const checkInDate = new Date(bookingState.checkInDate);
    const dueDate = new Date(checkInDate);
    dueDate.setDate(dueDate.getDate() - balanceDueDays);
    return dueDate;
  };
  const balanceDueDate = getBalanceDueDate();

  // Determine what we're charging today
  const amountToCharge = requireDeposit && balanceDue > 0 ? depositAmount : total;

  // Format card number with spaces
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  // Format expiry date
  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  // Validate card details
  const validateCard = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate card number (simple check - in production use Stripe)
    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    if (!cleanCardNumber) {
      newErrors.cardNumber = 'Card number is required';
    } else if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
      newErrors.cardNumber = 'Please enter a valid card number';
    }

    // Validate expiry
    if (!cardExpiry) {
      newErrors.cardExpiry = 'Expiry date is required';
    } else {
      const [month, year] = cardExpiry.split('/');
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
        newErrors.cardExpiry = 'Invalid expiry date';
      } else if (
        parseInt(year) < currentYear ||
        (parseInt(year) === currentYear && parseInt(month) < currentMonth)
      ) {
        newErrors.cardExpiry = 'Card has expired';
      }
    }

    // Validate CVC
    if (!cardCvc) {
      newErrors.cardCvc = 'CVC is required';
    } else if (cardCvc.length < 3 || cardCvc.length > 4) {
      newErrors.cardCvc = 'Invalid CVC';
    }

    // Validate name
    if (!cardName.trim()) {
      newErrors.cardName = 'Name on card is required';
    }

    setCardErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle promo code apply
  const handleApplyPromoCode = async () => {
    if (!promoCodeInput.trim()) {
      setPromoError('Please enter a promo code');
      return;
    }

    setIsApplyingPromo(true);
    setPromoError('');

    // Simulate a brief delay for UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    const result = validatePromoCode(
      promoCodeInput.trim(),
      config.slug,
      subtotal,
      bookingState.resourceTypeId ?? undefined
    );

    setIsApplyingPromo(false);

    if (!result.valid) {
      setPromoError(result.error || 'Invalid promo code');
      return;
    }

    // Apply the promo code
    setAppliedPromo({
      code: result.promoCode!,
      discountAmount: result.discountAmount!,
    });
    setPromoCodeInput('');
  };

  // Handle removing promo code
  const handleRemovePromoCode = () => {
    setAppliedPromo(null);
    setPromoError('');
  };

  // Handle referral code apply
  const handleApplyReferralCode = async () => {
    if (!referralCodeInput.trim()) {
      setReferralError('Please enter a referral code');
      return;
    }

    if (!bookingState.guestEmail) {
      setReferralError('Please enter your email first');
      return;
    }

    setIsApplyingReferral(true);
    setReferralError('');

    // Simulate a brief delay for UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    const result = validateReferralCode(
      referralCodeInput.trim(),
      config.slug,
      bookingState.guestEmail
    );

    setIsApplyingReferral(false);

    if (!result.valid) {
      setReferralError(result.error || 'Invalid referral code');
      return;
    }

    // Calculate the discount
    const discountAmount = calculateRefereeDiscount(config.slug, subtotal);

    // Apply the referral code
    setAppliedReferralCode({
      code: result.referralCode!,
      discountAmount,
    });
    setReferralCodeInput('');
  };

  // Handle removing referral code
  const handleRemoveReferralCode = () => {
    setAppliedReferralCode(null);
    setReferralError('');
  };

  // Handle applying gift card
  const handleApplyGiftCard = async () => {
    if (!giftCardInput.trim()) {
      setGiftCardError('Please enter a gift card code');
      return;
    }

    setIsApplyingGiftCard(true);
    setGiftCardError('');

    // Simulate a brief delay for UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    const giftCards = getGiftCardsFromSettings();
    const card = giftCards.find(c => c.code.toUpperCase() === giftCardInput.trim().toUpperCase());

    setIsApplyingGiftCard(false);

    if (!card) {
      setGiftCardError('Gift card not found');
      return;
    }

    if (card.status !== 'active') {
      setGiftCardError(`Gift card is ${card.status}`);
      return;
    }

    if (card.currentBalance <= 0) {
      setGiftCardError('Gift card has no remaining balance');
      return;
    }

    if (card.expiresAt && new Date(card.expiresAt) < new Date()) {
      setGiftCardError('Gift card has expired');
      return;
    }

    // Calculate how much to apply (max is the remaining total after promo discount)
    const amountToUse = Math.min(card.currentBalance, totalBeforeGiftCard);

    setAppliedGiftCard({
      card,
      amountToUse,
    });
    setGiftCardInput('');
  };

  // Handle removing gift card
  const handleRemoveGiftCard = () => {
    setAppliedGiftCard(null);
    setGiftCardError('');
  };

  // Handle applying loyalty points
  const handleApplyLoyaltyPoints = () => {
    if (!loyaltySettings || !loyaltyAccount) {
      setLoyaltyError('No loyalty account found');
      return;
    }

    if (pointsToRedeem <= 0) {
      setLoyaltyError('Please enter points to redeem');
      return;
    }

    // Validate redemption
    const { canRedeem, reason } = canRedeemPoints(
      bookingState.guestEmail,
      config.slug,
      pointsToRedeem
    );

    if (!canRedeem) {
      setLoyaltyError(reason || 'Cannot redeem points');
      return;
    }

    // Calculate dollar value
    const dollarValue = pointsToDollars(pointsToRedeem, config.slug);

    // Cap at the remaining total after gift card
    const maxDollarValue = Math.min(dollarValue, totalAfterGiftCard);
    const actualPoints = Math.floor(maxDollarValue * loyaltySettings.redemptionRate);

    setAppliedLoyaltyPoints({
      points: actualPoints,
      dollarValue: maxDollarValue,
    });
    setLoyaltyError('');
  };

  // Handle removing loyalty points
  const handleRemoveLoyaltyPoints = () => {
    setAppliedLoyaltyPoints(null);
    setPointsToRedeem(0);
    setLoyaltyError('');
  };

  // Calculate max redeemable points based on settings and available balance
  const getMaxRedeemablePoints = () => {
    if (!loyaltySettings || !loyaltyAccount) return 0;

    let maxPoints = loyaltyAccount.currentPoints;

    // Apply maximum redemption limit if set
    if (loyaltySettings.maximumRedemption) {
      maxPoints = Math.min(maxPoints, loyaltySettings.maximumRedemption);
    }

    // Cap at the amount that would cover the remaining total
    const maxDollarValue = totalAfterGiftCard;
    const maxPointsForTotal = Math.ceil(maxDollarValue * loyaltySettings.redemptionRate);
    maxPoints = Math.min(maxPoints, maxPointsForTotal);

    return maxPoints;
  };

  // Split payment helpers
  const createEmptyCard = (): SplitCard => ({
    id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    cardName: '',
    amount: 0,
    errors: {},
  });

  const handleEnableSplitPayment = () => {
    if (!useSplitPayment) {
      // Initialize with 2 cards when enabling split payment
      const amountPerCard = Math.floor((amountToCharge / 2) * 100) / 100;
      const remainder = Math.round((amountToCharge - amountPerCard) * 100) / 100;
      setSplitCards([
        { ...createEmptyCard(), amount: amountPerCard },
        { ...createEmptyCard(), amount: remainder },
      ]);
      // Clear single card details
      setCardNumber('');
      setCardExpiry('');
      setCardCvc('');
      setCardName('');
      setCardErrors({});
    } else {
      // Disable split payment and clear split cards
      setSplitCards([]);
    }
    setUseSplitPayment(!useSplitPayment);
  };

  const handleAddSplitCard = () => {
    if (splitCards.length >= splitPaymentSettings.maxCards) return;

    // Redistribute amounts equally
    const newCardCount = splitCards.length + 1;
    const amountPerCard = Math.floor((amountToCharge / newCardCount) * 100) / 100;

    const newCards = splitCards.map(card => ({
      ...card,
      amount: amountPerCard,
    }));

    // Add remainder to last new card
    const totalAllocated = amountPerCard * newCardCount;
    const remainder = Math.round((amountToCharge - totalAllocated + amountPerCard) * 100) / 100;

    newCards.push({ ...createEmptyCard(), amount: remainder });
    setSplitCards(newCards);
  };

  const handleRemoveSplitCard = (cardId: string) => {
    if (splitCards.length <= 2) return;

    const removedCard = splitCards.find(c => c.id === cardId);
    const remainingCards = splitCards.filter(c => c.id !== cardId);

    // Redistribute the removed card's amount
    if (removedCard && remainingCards.length > 0) {
      const amountToDistribute = removedCard.amount / remainingCards.length;
      const updatedCards = remainingCards.map(card => ({
        ...card,
        amount: Math.round((card.amount + amountToDistribute) * 100) / 100,
      }));

      // Fix rounding errors on last card
      const totalAllocated = updatedCards.reduce((sum, c) => sum + c.amount, 0);
      const diff = Math.round((amountToCharge - totalAllocated) * 100) / 100;
      if (Math.abs(diff) > 0.001 && updatedCards.length > 0) {
        const lastCard = updatedCards[updatedCards.length - 1];
        if (lastCard) {
          lastCard.amount += diff;
        }
      }

      setSplitCards(updatedCards);
    }
  };

  const handleSplitCardChange = (cardId: string, field: keyof SplitCard, value: string | number) => {
    setSplitCards(cards => cards.map(card => {
      if (card.id !== cardId) return card;

      const updated = { ...card, [field]: value };

      // Clear field error when user types
      if (card.errors[field]) {
        updated.errors = { ...card.errors };
        delete updated.errors[field];
      }

      return updated;
    }));
  };

  const handleSplitAmountChange = (cardId: string, newAmount: number) => {
    const cardIndex = splitCards.findIndex(c => c.id === cardId);
    if (cardIndex < 0) return;

    // Ensure amount is within valid range
    const clampedAmount = Math.max(
      splitPaymentSettings.minAmount,
      Math.min(newAmount, amountToCharge - (splitPaymentSettings.minAmount * (splitCards.length - 1)))
    );

    // Calculate remaining amount to distribute
    const otherCardsTotal = splitCards.reduce((sum, c, i) =>
      i === cardIndex ? sum : sum + c.amount, 0
    );
    const remainingAmount = amountToCharge - clampedAmount;

    // Distribute remaining amount proportionally among other cards
    const updatedCards = splitCards.map((card, i) => {
      if (i === cardIndex) {
        return { ...card, amount: Math.round(clampedAmount * 100) / 100 };
      }

      // Proportional distribution
      const proportion = otherCardsTotal > 0 ? card.amount / otherCardsTotal : 1 / (splitCards.length - 1);
      return { ...card, amount: Math.round(remainingAmount * proportion * 100) / 100 };
    });

    // Fix rounding errors
    const totalAllocated = updatedCards.reduce((sum, c) => sum + c.amount, 0);
    const diff = Math.round((amountToCharge - totalAllocated) * 100) / 100;
    if (Math.abs(diff) > 0.001) {
      const lastOtherCard = updatedCards.findIndex((_, i) => i !== cardIndex);
      if (lastOtherCard >= 0) {
        const cardToUpdate = updatedCards[lastOtherCard];
        if (cardToUpdate) {
          cardToUpdate.amount += diff;
        }
      }
    }

    setSplitCards(updatedCards);
  };

  const applySuggestedSplit = (amounts: number[]) => {
    if (amounts.length !== splitCards.length) return;

    setSplitCards(cards => cards.map((card, i) => ({
      ...card,
      amount: amounts[i] ?? card.amount,
    })));
  };

  const validateSplitCards = (): boolean => {
    let isValid = true;

    const updatedCards = splitCards.map(card => {
      const errors: Record<string, string> = {};

      // Validate card number
      const cleanNumber = card.cardNumber.replace(/\s/g, '');
      if (!cleanNumber) {
        errors.cardNumber = 'Required';
        isValid = false;
      } else if (cleanNumber.length < 13 || cleanNumber.length > 19) {
        errors.cardNumber = 'Invalid';
        isValid = false;
      }

      // Validate expiry
      if (!card.cardExpiry) {
        errors.cardExpiry = 'Required';
        isValid = false;
      } else {
        const [month, year] = card.cardExpiry.split('/');
        const currentYear = new Date().getFullYear() % 100;
        const currentMonth = new Date().getMonth() + 1;
        if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
          errors.cardExpiry = 'Invalid';
          isValid = false;
        } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
          errors.cardExpiry = 'Expired';
          isValid = false;
        }
      }

      // Validate CVC
      if (!card.cardCvc) {
        errors.cardCvc = 'Required';
        isValid = false;
      } else if (card.cardCvc.length < 3) {
        errors.cardCvc = 'Invalid';
        isValid = false;
      }

      // Validate name
      if (!card.cardName.trim()) {
        errors.cardName = 'Required';
        isValid = false;
      }

      // Validate amount
      if (card.amount < splitPaymentSettings.minAmount) {
        errors.amount = `Min $${splitPaymentSettings.minAmount}`;
        isValid = false;
      }

      return { ...card, errors };
    });

    setSplitCards(updatedCards);

    // Also validate total amount
    const totalAllocated = updatedCards.reduce((sum, c) => sum + c.amount, 0);
    if (Math.abs(totalAllocated - amountToCharge) > 0.01) {
      setPaymentError(`Total must equal $${amountToCharge.toFixed(2)}`);
      isValid = false;
    }

    return isValid;
  };

  // Handle payment submission
  const handlePayment = async () => {
    setPaymentError('');

    // Validate based on payment mode
    if (useSplitPayment) {
      if (!validateSplitCards()) {
        return;
      }
    } else {
      if (!validateCard()) {
        return;
      }
    }

    setIsProcessing(true);

    try {
      // Check for test card numbers (Stripe test cards)
      const testCards = [
        '4242424242424242', // Success
        '4000056655665556', // Success (Visa Debit)
        '5555555555554444', // Success (Mastercard)
        '378282246310005',  // Success (Amex)
      ];

      const declineCards = [
        '4000000000000002', // Decline
        '4000000000009995', // Insufficient funds
      ];

      if (useSplitPayment) {
        // Process each split card
        for (let i = 0; i < splitCards.length; i++) {
          const card = splitCards[i];
          if (!card) continue;

          const cleanCardNumber = card.cardNumber.replace(/\s/g, '');

          // Simulate processing delay for each card
          await new Promise((resolve) => setTimeout(resolve, 1000));

          if (declineCards.includes(cleanCardNumber)) {
            throw new Error(`Card ${i + 1} (****${cleanCardNumber.slice(-4)}) was declined. Please try a different card.`);
          }

          // Accept test cards or any card starting with 4 (visa) in demo mode
          if (!testCards.includes(cleanCardNumber) && !cleanCardNumber.startsWith('4')) {
            console.log(`Demo mode: Accepting non-test card ${i + 1}`);
          }
        }
      } else {
        // Single card payment
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const cleanCardNumber = cardNumber.replace(/\s/g, '');

        if (declineCards.includes(cleanCardNumber)) {
          throw new Error('Your card was declined. Please try a different card.');
        }

        // Accept test cards or any card starting with 4 (visa) in demo mode
        if (!testCards.includes(cleanCardNumber) && !cleanCardNumber.startsWith('4')) {
          console.log('Demo mode: Accepting non-test card');
        }
      }

      // If a promo code was applied, increment its usage count
      if (appliedPromo) {
        applyPromoCode(appliedPromo.code.id);
      }

      // Payment successful - trigger callback with account creation params
      onPaymentComplete(createAccount, accountPassword);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Payment</h2>
      <p className="mt-2 text-gray-600">Complete your reservation with secure payment.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Payment Form */}
        <div>
          {/* Demo Mode Notice */}
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <Info className="h-5 w-5 flex-shrink-0 text-amber-600" />
            <div className="text-sm text-amber-800">
              <p className="font-medium">Demo Mode</p>
              <p className="mt-1">
                Use test card <span className="font-mono font-medium">4242 4242 4242 4242</span> with
                any future expiry date and any CVC.
              </p>
            </div>
          </div>

          {/* Promo Code Section */}
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Have a promo code?</span>
            </div>

            {appliedPromo ? (
              <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-600" />
                  <div>
                    <span className="font-medium text-green-800">{appliedPromo.code.code}</span>
                    <span className="ml-2 text-sm text-green-600">
                      -${appliedPromo.discountAmount.toFixed(2)} applied
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePromoCode}
                  className="rounded-full p-1 text-green-600 hover:bg-green-100 transition-colors"
                  aria-label="Remove promo code"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => {
                      setPromoCodeInput(e.target.value.toUpperCase());
                      setPromoError('');
                    }}
                    placeholder="Enter code"
                    className={`block w-full rounded-lg border py-2.5 px-3 text-sm uppercase shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      promoError
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                    }`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyPromoCode();
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyPromoCode}
                  disabled={isApplyingPromo || !promoCodeInput.trim()}
                  className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {isApplyingPromo ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </button>
              </div>
            )}

            {promoError && (
              <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {promoError}
              </p>
            )}

            {/* Demo hint */}
            <p className="mt-2 text-xs text-gray-500">
              Try: <span className="font-mono">WELCOME10</span> for 10% off
            </p>
          </div>

          {/* Referral Code Section */}
          {referralSettings?.enabled && !appliedReferralCode && (
            <div className="mb-6 rounded-xl border border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-700">Have a referral code?</span>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={referralCodeInput}
                    onChange={(e) => {
                      setReferralCodeInput(e.target.value.toUpperCase());
                      setReferralError('');
                    }}
                    placeholder="Enter referral code"
                    className={`block w-full rounded-lg border py-2.5 px-3 text-sm uppercase shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                      referralError
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-purple-300 focus:border-purple-500 focus:ring-purple-500/20'
                    }`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyReferralCode();
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyReferralCode}
                  disabled={isApplyingReferral || !referralCodeInput.trim()}
                  className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isApplyingReferral ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </button>
              </div>

              {referralError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {referralError}
                </p>
              )}

              <p className="mt-2 text-xs text-purple-600">
                Get {referralSettings.refereeReward.type === 'fixed'
                  ? `$${referralSettings.refereeReward.value}`
                  : `${referralSettings.refereeReward.value}%`} off your first booking!
              </p>
            </div>
          )}

          {/* Applied Referral Code */}
          {appliedReferralCode && (
            <div className="mb-6 rounded-xl border border-purple-200 bg-purple-50 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-purple-600" />
                  <div>
                    <span className="font-medium text-purple-800">Referral: {appliedReferralCode.code.code}</span>
                    <span className="ml-2 text-sm text-purple-600">
                      -${appliedReferralCode.discountAmount.toFixed(2)} welcome discount
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveReferralCode}
                  className="rounded-full p-1 text-purple-600 hover:bg-purple-100 transition-colors"
                  aria-label="Remove referral code"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Gift Card Section */}
          {giftCardsEnabled && (
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 mb-3">
                <Gift className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Have a gift card?</span>
              </div>

              {appliedGiftCard ? (
                <div className="flex items-center justify-between rounded-lg border border-purple-200 bg-purple-50 p-3">
                  <div className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-purple-600" />
                    <div>
                      <span className="font-medium text-purple-800">{appliedGiftCard.card.code}</span>
                      <span className="ml-2 text-sm text-purple-600">
                        -${appliedGiftCard.amountToUse.toFixed(2)} applied
                      </span>
                      {appliedGiftCard.card.currentBalance > appliedGiftCard.amountToUse && (
                        <span className="ml-2 text-xs text-purple-500">
                          (${(appliedGiftCard.card.currentBalance - appliedGiftCard.amountToUse).toFixed(2)} remaining)
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveGiftCard}
                    className="rounded-full p-1 text-purple-600 hover:bg-purple-100 transition-colors"
                    aria-label="Remove gift card"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={giftCardInput}
                      onChange={(e) => {
                        setGiftCardInput(e.target.value.toUpperCase());
                        setGiftCardError('');
                      }}
                      placeholder="Enter gift card code"
                      className={`block w-full rounded-lg border py-2.5 px-3 text-sm uppercase shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                        giftCardError
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                          : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                      }`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyGiftCard();
                        }
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyGiftCard}
                    disabled={isApplyingGiftCard || !giftCardInput.trim()}
                    className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    {isApplyingGiftCard ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </button>
                </div>
              )}

              {giftCardError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {giftCardError}
                </p>
              )}
            </div>
          )}

          {/* Loyalty Points Section */}
          {loyaltySettings?.enabled && loyaltyAccount && loyaltyAccount.currentPoints >= loyaltySettings.minimumRedemption && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Award className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium text-amber-800">Loyalty Rewards</span>
                <span className="ml-auto text-sm font-semibold text-amber-700">
                  {loyaltyAccount.currentPoints.toLocaleString()} points available
                </span>
              </div>

              {appliedLoyaltyPoints ? (
                <div className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-100 p-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-amber-600" />
                    <div>
                      <span className="font-medium text-amber-800">
                        {appliedLoyaltyPoints.points.toLocaleString()} points
                      </span>
                      <span className="ml-2 text-sm text-amber-700">
                        = ${appliedLoyaltyPoints.dollarValue.toFixed(2)} discount
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveLoyaltyPoints}
                    className="rounded-full p-1 text-amber-600 hover:bg-amber-200 transition-colors"
                    aria-label="Remove loyalty points"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-amber-700">
                      {loyaltySettings.redemptionRate} points = $1.00
                    </span>
                    <span className="text-xs text-amber-600">•</span>
                    <span className="text-xs text-amber-700">
                      Min: {loyaltySettings.minimumRedemption.toLocaleString()} points
                    </span>
                    {loyaltySettings.maximumRedemption && (
                      <>
                        <span className="text-xs text-amber-600">•</span>
                        <span className="text-xs text-amber-700">
                          Max: {loyaltySettings.maximumRedemption.toLocaleString()} points
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        value={pointsToRedeem || ''}
                        onChange={(e) => {
                          setPointsToRedeem(parseInt(e.target.value) || 0);
                          setLoyaltyError('');
                        }}
                        placeholder="Enter points to redeem"
                        min={loyaltySettings.minimumRedemption}
                        max={getMaxRedeemablePoints()}
                        className={`block w-full rounded-lg border py-2.5 px-3 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                          loyaltyError
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-amber-300 focus:border-amber-500 focus:ring-amber-500/20'
                        }`}
                      />
                      {pointsToRedeem > 0 && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-amber-600">
                          = ${pointsToDollars(pointsToRedeem, config.slug).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyLoyaltyPoints}
                      disabled={pointsToRedeem < loyaltySettings.minimumRedemption}
                      className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-amber-600 hover:bg-amber-700"
                    >
                      Apply
                    </button>
                  </div>

                  {/* Quick redeem buttons */}
                  <div className="flex flex-wrap gap-2">
                    {[500, 1000, 2500, 5000].filter(pts =>
                      pts <= loyaltyAccount.currentPoints &&
                      pts >= loyaltySettings.minimumRedemption &&
                      (!loyaltySettings.maximumRedemption || pts <= loyaltySettings.maximumRedemption)
                    ).slice(0, 4).map(pts => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => setPointsToRedeem(pts)}
                        className="text-xs px-2 py-1 rounded-full border border-amber-300 bg-white text-amber-700 hover:bg-amber-50 transition-colors"
                      >
                        {pts.toLocaleString()} pts (${pointsToDollars(pts, config.slug).toFixed(2)})
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPointsToRedeem(getMaxRedeemablePoints())}
                      className="text-xs px-2 py-1 rounded-full border border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors font-medium"
                    >
                      Use Max ({getMaxRedeemablePoints().toLocaleString()} pts)
                    </button>
                  </div>
                </div>
              )}

              {loyaltyError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {loyaltyError}
                </p>
              )}
            </div>
          )}

          {/* Tipping Section */}
          {tippingSettings.enabled && (
            <div className="mb-6 rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Heart className="h-4 w-4 text-pink-500" />
                <span className="text-sm font-medium text-pink-800">{tippingSettings.label}</span>
              </div>

              {/* Tip Percentage Buttons */}
              <div className="flex flex-wrap gap-2 mb-3">
                {tippingSettings.suggestions.map((percent: number) => (
                  <button
                    key={percent}
                    type="button"
                    onClick={() => {
                      if (selectedTipPercent === percent && customTipAmount === null) {
                        setSelectedTipPercent(null);
                      } else {
                        setSelectedTipPercent(percent);
                        setCustomTipAmount(null);
                        setShowCustomTip(false);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                      selectedTipPercent === percent && customTipAmount === null
                        ? 'border-pink-500 bg-pink-100 text-pink-700 font-medium'
                        : 'border-pink-200 bg-white text-gray-600 hover:border-pink-300'
                    }`}
                  >
                    {percent}%
                    <span className="ml-1 text-xs text-gray-500">
                      (${(subtotal * percent / 100).toFixed(2)})
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTipPercent(null);
                    setCustomTipAmount(null);
                  }}
                  className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                    selectedTipPercent === null && customTipAmount === null
                      ? 'border-pink-500 bg-pink-100 text-pink-700 font-medium'
                      : 'border-pink-200 bg-white text-gray-600 hover:border-pink-300'
                  }`}
                >
                  No Tip
                </button>
              </div>

              {/* Custom Tip Option */}
              {tippingSettings.allowCustom && (
                <div>
                  {!showCustomTip ? (
                    <button
                      type="button"
                      onClick={() => setShowCustomTip(true)}
                      className="text-sm text-pink-600 hover:text-pink-700 font-medium"
                    >
                      + Enter custom amount
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 max-w-[150px]">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={customTipAmount ?? ''}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setCustomTipAmount(isNaN(val) ? null : val);
                            setSelectedTipPercent(null);
                          }}
                          placeholder="0.00"
                          className="w-full pl-7 pr-3 py-2 rounded-lg border border-pink-300 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:outline-none text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCustomTip(false);
                          setCustomTipAmount(null);
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tip Amount Display */}
              {tipAmount > 0 && (
                <div className="mt-3 pt-3 border-t border-pink-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-pink-700">Tip amount:</span>
                    <span className="font-semibold text-pink-800">${tipAmount.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment Error */}
          {(paymentError || errors.payment) && (
            <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              {paymentError || errors.payment}
            </div>
          )}

          {/* Split Payment Toggle */}
          {splitPaymentSettings.enabled && amountToCharge >= splitPaymentSettings.minAmount * 2 && (
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-indigo-500" />
                  <div>
                    <div className="font-medium text-gray-900">Split Payment</div>
                    <div className="text-sm text-gray-500">
                      Divide payment across multiple cards
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleEnableSplitPayment}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    useSplitPayment ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                  style={useSplitPayment ? { backgroundColor: config.primaryColor } : {}}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      useSplitPayment ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Split Payment Cards */}
          {useSplitPayment && (
            <div className="mb-6 space-y-4">
              {/* Suggested Splits */}
              {splitPaymentSettings.showSuggestions && splitCards.length === 2 && (
                <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-3">
                  <div className="text-xs font-medium text-indigo-700 mb-2">Quick Splits:</div>
                  <div className="flex flex-wrap gap-2">
                    {generateSuggestedSplits(amountToCharge, splitCards.length).map((suggestion, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applySuggestedSplit(suggestion.amounts)}
                        className="text-xs px-3 py-1.5 rounded-full border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-100 transition-colors"
                      >
                        {suggestion.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Card Forms */}
              {splitCards.map((card, index) => {
                const cardBrand = detectCardBrand(card.cardNumber);
                return (
                  <div key={card.id} className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5 text-gray-400" />
                        <span className="font-medium text-gray-900">Card {index + 1}</span>
                        {cardBrand !== 'unknown' && (
                          <span className="text-xs text-gray-500">
                            ({getCardBrandDisplayName(cardBrand)})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {/* Amount Input */}
                        {splitPaymentSettings.allowCustom ? (
                          <div className="relative">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                            <input
                              type="number"
                              value={card.amount}
                              onChange={(e) => handleSplitAmountChange(card.id, parseFloat(e.target.value) || 0)}
                              min={splitPaymentSettings.minAmount}
                              step="0.01"
                              className={`w-24 rounded-lg border pl-6 pr-2 py-1.5 text-sm font-medium text-right ${
                                card.errors.amount ? 'border-red-300' : 'border-gray-300'
                              }`}
                            />
                            {card.errors.amount && (
                              <span className="absolute -bottom-4 left-0 text-xs text-red-500">{card.errors.amount}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm font-semibold text-gray-900">${card.amount.toFixed(2)}</span>
                        )}

                        {/* Remove Button */}
                        {splitCards.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSplitCard(card.id)}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                            aria-label="Remove card"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Card Number */}
                    <div className="mb-3">
                      <div className="relative">
                        <input
                          type="text"
                          value={card.cardNumber}
                          onChange={(e) => handleSplitCardChange(card.id, 'cardNumber', formatCardNumber(e.target.value))}
                          placeholder="4242 4242 4242 4242"
                          maxLength={19}
                          className={`block w-full rounded-lg border py-2.5 px-3 font-mono text-sm ${
                            card.errors.cardNumber ? 'border-red-300' : 'border-gray-300'
                          }`}
                        />
                      </div>
                      {card.errors.cardNumber && (
                        <p className="mt-1 text-xs text-red-500">{card.errors.cardNumber}</p>
                      )}
                    </div>

                    {/* Expiry, CVC, Name */}
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <input
                          type="text"
                          value={card.cardExpiry}
                          onChange={(e) => handleSplitCardChange(card.id, 'cardExpiry', formatExpiry(e.target.value))}
                          placeholder="MM/YY"
                          maxLength={5}
                          className={`block w-full rounded-lg border py-2 px-3 font-mono text-sm ${
                            card.errors.cardExpiry ? 'border-red-300' : 'border-gray-300'
                          }`}
                        />
                        {card.errors.cardExpiry && (
                          <p className="mt-0.5 text-xs text-red-500">{card.errors.cardExpiry}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          value={card.cardCvc}
                          onChange={(e) => {
                            const v = e.target.value.replace(/[^0-9]/g, '').substring(0, 4);
                            handleSplitCardChange(card.id, 'cardCvc', v);
                          }}
                          placeholder="CVC"
                          maxLength={4}
                          className={`block w-full rounded-lg border py-2 px-3 font-mono text-sm ${
                            card.errors.cardCvc ? 'border-red-300' : 'border-gray-300'
                          }`}
                        />
                        {card.errors.cardCvc && (
                          <p className="mt-0.5 text-xs text-red-500">{card.errors.cardCvc}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          value={card.cardName}
                          onChange={(e) => handleSplitCardChange(card.id, 'cardName', e.target.value)}
                          placeholder="Name on Card"
                          className={`block w-full rounded-lg border py-2 px-3 text-sm ${
                            card.errors.cardName ? 'border-red-300' : 'border-gray-300'
                          }`}
                        />
                        {card.errors.cardName && (
                          <p className="mt-0.5 text-xs text-red-500">{card.errors.cardName}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Add Card Button */}
              {splitCards.length < splitPaymentSettings.maxCards && (
                <button
                  type="button"
                  onClick={handleAddSplitCard}
                  className="w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-3 text-sm font-medium text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add Another Card
                </button>
              )}

              {/* Split Summary */}
              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total to charge:</span>
                  <span className="font-semibold text-gray-900">${amountToCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">Allocated:</span>
                  <span className={`font-medium ${
                    Math.abs(splitCards.reduce((sum, c) => sum + c.amount, 0) - amountToCharge) < 0.01
                      ? 'text-green-600'
                      : 'text-amber-600'
                  }`}>
                    ${splitCards.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Pay Button for Split */}
              <button
                type="button"
                onClick={handlePayment}
                disabled={isProcessing}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:shadow-xl focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-70"
                style={{
                  backgroundColor: config.primaryColor,
                  '--tw-ring-color': `${config.primaryColor}30`,
                } as React.CSSProperties}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing {splitCards.length} cards...
                  </>
                ) : (
                  <>
                    <Lock className="h-5 w-5" />
                    Pay ${amountToCharge.toFixed(2)} with {splitCards.length} Cards
                  </>
                )}
              </button>

              {/* Security Note */}
              <p className="text-center text-xs text-gray-500">
                Each card is charged separately. Refunds are processed proportionally.
              </p>
            </div>
          )}

          {/* Single Card Form */}
          {!useSplitPayment && (
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-2 mb-6">
              <Lock className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">Secure payment</span>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-gray-400">Powered by</span>
                <span className="font-semibold text-gray-600">Stripe</span>
              </div>
            </div>

            {/* Card Number */}
            <div className="mb-4">
              <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700">
                Card Number
              </label>
              <div className="relative mt-1">
                <CreditCard className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  id="cardNumber"
                  value={cardNumber}
                  onChange={(e) => {
                    setCardNumber(formatCardNumber(e.target.value));
                    setCardErrors((prev) => ({ ...prev, cardNumber: '' }));
                  }}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  className={`block w-full rounded-lg border py-3 pl-12 pr-4 font-mono shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                    cardErrors.cardNumber
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                  }`}
                  aria-invalid={cardErrors.cardNumber ? 'true' : 'false'}
                />
              </div>
              {cardErrors.cardNumber && (
                <p className="mt-1 text-sm text-red-600">{cardErrors.cardNumber}</p>
              )}
            </div>

            {/* Expiry and CVC */}
            <div className="mb-4 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cardExpiry" className="block text-sm font-medium text-gray-700">
                  Expiry Date
                </label>
                <input
                  type="text"
                  id="cardExpiry"
                  value={cardExpiry}
                  onChange={(e) => {
                    setCardExpiry(formatExpiry(e.target.value));
                    setCardErrors((prev) => ({ ...prev, cardExpiry: '' }));
                  }}
                  placeholder="MM/YY"
                  maxLength={5}
                  className={`mt-1 block w-full rounded-lg border py-3 px-4 font-mono shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                    cardErrors.cardExpiry
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                  }`}
                  aria-invalid={cardErrors.cardExpiry ? 'true' : 'false'}
                />
                {cardErrors.cardExpiry && (
                  <p className="mt-1 text-sm text-red-600">{cardErrors.cardExpiry}</p>
                )}
              </div>
              <div>
                <label htmlFor="cardCvc" className="block text-sm font-medium text-gray-700">
                  CVC
                </label>
                <input
                  type="text"
                  id="cardCvc"
                  value={cardCvc}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, '');
                    setCardCvc(v.substring(0, 4));
                    setCardErrors((prev) => ({ ...prev, cardCvc: '' }));
                  }}
                  placeholder="123"
                  maxLength={4}
                  className={`mt-1 block w-full rounded-lg border py-3 px-4 font-mono shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                    cardErrors.cardCvc
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                  }`}
                  aria-invalid={cardErrors.cardCvc ? 'true' : 'false'}
                />
                {cardErrors.cardCvc && (
                  <p className="mt-1 text-sm text-red-600">{cardErrors.cardCvc}</p>
                )}
              </div>
            </div>

            {/* Name on Card */}
            <div className="mb-6">
              <label htmlFor="cardName" className="block text-sm font-medium text-gray-700">
                Name on Card
              </label>
              <input
                type="text"
                id="cardName"
                value={cardName}
                onChange={(e) => {
                  setCardName(e.target.value);
                  setCardErrors((prev) => ({ ...prev, cardName: '' }));
                }}
                placeholder="John Smith"
                className={`mt-1 block w-full rounded-lg border py-3 px-4 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
                  cardErrors.cardName
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-gray-300 focus:border-[var(--org-primary)] focus:ring-[var(--org-primary)]/20'
                }`}
                aria-invalid={cardErrors.cardName ? 'true' : 'false'}
              />
              {cardErrors.cardName && (
                <p className="mt-1 text-sm text-red-600">{cardErrors.cardName}</p>
              )}
            </div>

            {/* Pay Button */}
            <button
              type="button"
              onClick={handlePayment}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-semibold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:shadow-xl focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-70"
              style={{
                backgroundColor: config.primaryColor,
                '--tw-ring-color': `${config.primaryColor}30`,
              } as React.CSSProperties}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="h-5 w-5" />
                  {requireDeposit && balanceDue > 0
                    ? `Pay Deposit $${amountToCharge.toFixed(2)}`
                    : `Pay $${total.toFixed(2)}`}
                </>
              )}
            </button>

            {/* Balance Due Notice */}
            {requireDeposit && balanceDue > 0.01 && (
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <Calendar className="h-5 w-5 flex-shrink-0 text-blue-600" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Remaining Balance</p>
                  <p className="mt-1">
                    ${balanceDue.toFixed(2)} will be due{' '}
                    {balanceDueDays === 0
                      ? 'at check-in'
                      : balanceDueDate
                      ? `by ${balanceDueDate.toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}`
                      : `${balanceDueDays} days before check-in`}
                  </p>
                </div>
              </div>
            )}

            {/* Security Note */}
            <p className="mt-4 text-center text-xs text-gray-500">
              Your payment information is encrypted and secure. We never store your full card
              details.
            </p>
          </div>
          )}
        </div>

        {/* Order Summary */}
        <div>
          <div className="sticky top-24 rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h3 className="font-semibold text-gray-900">Order Summary</h3>

            {/* Resource Info */}
            <div className="mt-4 pb-4 border-b border-gray-200">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{selectedType?.name}</span>
                <span className="font-medium text-gray-900">
                  {selectedResource?.name || 'Any Available'}
                </span>
              </div>
              <div className="mt-1 text-sm text-gray-500">
                {new Date(bookingState.checkInDate).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                -{' '}
                {new Date(bookingState.checkOutDate).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
              <div className="mt-1 text-sm text-gray-500">
                {bookingState.adults} adult{bookingState.adults !== 1 ? 's' : ''}
                {bookingState.children > 0 &&
                  `, ${bookingState.children} child${bookingState.children !== 1 ? 'ren' : ''}`}
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  ${basePrice.toFixed(2)} x {nights} night{nights !== 1 ? 's' : ''}
                </span>
                <span className="text-gray-900">${stayCost.toFixed(2)}</span>
              </div>

              {/* Extras */}
              {bookingState.extras.length > 0 && (
                <>
                  <div className="pt-2 border-t border-gray-200">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Extras
                    </span>
                  </div>
                  {bookingState.extras.map((item) => {
                    const extra = mockExtras.find((e) => e.id === item.id);
                    if (!extra) return null;
                    return (
                      <div key={item.id} className="flex justify-between">
                        <span className="text-gray-600">
                          {extra.name} x {item.quantity}
                        </span>
                        <span className="text-gray-900">
                          ${(extra.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </>
              )}

              {/* Subtotal */}
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">${subtotal.toFixed(2)}</span>
              </div>

              {/* Promo Discount */}
              {appliedPromo && (
                <div className="flex justify-between items-center">
                  <span className="text-green-600 flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {appliedPromo.code.code}
                    {appliedPromo.code.discountType === 'percentage' && (
                      <span className="text-xs">({appliedPromo.code.discountValue}% off)</span>
                    )}
                  </span>
                  <span className="text-green-600 font-medium">
                    -${appliedPromo.discountAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Referral Discount */}
              {appliedReferralCode && (
                <div className="flex justify-between items-center">
                  <span className="text-purple-600 flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Referral Discount
                  </span>
                  <span className="text-purple-600 font-medium">
                    -${appliedReferralCode.discountAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Taxes */}
              <div className="flex justify-between">
                <span className="text-gray-600">Taxes & fees (8%)</span>
                <span className="text-gray-900">${taxes.toFixed(2)}</span>
              </div>

              {/* Tip */}
              {tipAmount > 0 && tippingSettings.showInSummary && (
                <div className="flex justify-between items-center">
                  <span className="text-pink-600 flex items-center gap-1">
                    <Heart className="h-3 w-3" />
                    Tip
                    {selectedTipPercent !== null && customTipAmount === null && (
                      <span className="text-xs">({selectedTipPercent}%)</span>
                    )}
                  </span>
                  <span className="text-pink-600 font-medium">
                    ${tipAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Gift Card Credit */}
              {appliedGiftCard && (
                <div className="flex justify-between items-center">
                  <span className="text-purple-600 flex items-center gap-1">
                    <Gift className="h-3 w-3" />
                    Gift Card
                  </span>
                  <span className="text-purple-600 font-medium">
                    -${appliedGiftCard.amountToUse.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Loyalty Points Discount */}
              {appliedLoyaltyPoints && (
                <div className="flex justify-between items-center">
                  <span className="text-amber-600 flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    Loyalty Points ({appliedLoyaltyPoints.points.toLocaleString()})
                  </span>
                  <span className="text-amber-600 font-medium">
                    -${appliedLoyaltyPoints.dollarValue.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between border-t border-gray-200 pt-3">
                <span className="font-semibold text-gray-900">Total</span>
                <span
                  key={`total-${total.toFixed(2)}`}
                  className="text-xl font-bold animate-pulse-once"
                  style={{ color: config.primaryColor }}
                >
                  ${total.toFixed(2)}
                </span>
              </div>

              {/* Deposit Breakdown */}
              {requireDeposit && balanceDue > 0.01 && (
                <div className="mt-4 pt-3 border-t border-gray-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Deposit (Due Today)</span>
                    <span className="font-semibold text-green-700">${depositAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Balance Due{' '}
                      {balanceDueDays === 0
                        ? '(at check-in)'
                        : balanceDueDate
                        ? `(by ${balanceDueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`
                        : ''}
                    </span>
                    <span className="text-gray-900">${balanceDue.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Guest Info Summary */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900">Guest Information</h4>
              <div className="mt-2 space-y-1 text-sm text-gray-600">
                <p>
                  {bookingState.guestFirstName} {bookingState.guestLastName}
                </p>
                <p>{bookingState.guestEmail}</p>
                <p>{bookingState.guestPhone}</p>
              </div>
            </div>

            {/* Confirmation will be sent notice */}
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-white p-3 border border-gray-200">
              <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">
                A confirmation email will be sent to{' '}
                <span className="font-medium">{bookingState.guestEmail}</span> after payment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
