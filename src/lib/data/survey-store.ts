// Survey Data Store
// Manages post-stay surveys, NPS tracking, and guest feedback

export type QuestionType = 'rating' | 'nps' | 'text' | 'multiple_choice' | 'yes_no';

export interface SurveyQuestion {
  id: string;
  type: QuestionType;
  question: string;
  description?: string;
  required: boolean;
  options?: string[]; // For multiple choice
  minLabel?: string; // For rating/NPS
  maxLabel?: string;
  order: number;
  isActive: boolean;
}

export interface SurveySettings {
  enabled: boolean;
  sendDelay: number; // Hours after checkout to send survey
  reminderEnabled: boolean;
  reminderDelay: number; // Hours after initial send to send reminder
  maxReminders: number;
  emailSubject: string;
  emailIntro: string;
  thankYouMessage: string;
  incentiveEnabled: boolean;
  incentiveType: 'discount' | 'points' | 'none';
  incentiveValue: number;
  incentiveDescription: string;
  questions: SurveyQuestion[];
}

export interface SurveyResponse {
  id: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestEmail: string;
  guestName: string;
  resourceName: string;
  checkInDate: string;
  checkOutDate: string;
  sentAt: string;
  completedAt: string | null;
  reminderSentAt: string | null;
  status: 'pending' | 'completed' | 'expired' | 'opted_out';
  answers: SurveyAnswer[];
  npsScore: number | null;
  overallRating: number | null;
  comments: string | null;
  token: string;
}

export interface SurveyAnswer {
  questionId: string;
  questionText: string;
  questionType: QuestionType;
  value: string | number | boolean;
}

export interface NPSData {
  period: string;
  score: number;
  promoters: number;
  passives: number;
  detractors: number;
  totalResponses: number;
}

// Default survey questions
const defaultQuestions: SurveyQuestion[] = [
  {
    id: 'nps',
    type: 'nps',
    question: 'How likely are you to recommend us to a friend or family member?',
    description: 'On a scale of 0-10, where 0 is "not at all likely" and 10 is "extremely likely"',
    required: true,
    minLabel: 'Not at all likely',
    maxLabel: 'Extremely likely',
    order: 1,
    isActive: true,
  },
  {
    id: 'overall_rating',
    type: 'rating',
    question: 'How would you rate your overall experience?',
    description: 'Rate from 1 to 5 stars',
    required: true,
    minLabel: 'Poor',
    maxLabel: 'Excellent',
    order: 2,
    isActive: true,
  },
  {
    id: 'cleanliness',
    type: 'rating',
    question: 'How would you rate the cleanliness of your accommodation?',
    required: true,
    minLabel: 'Poor',
    maxLabel: 'Excellent',
    order: 3,
    isActive: true,
  },
  {
    id: 'checkin_experience',
    type: 'rating',
    question: 'How would you rate the check-in process?',
    required: true,
    minLabel: 'Difficult',
    maxLabel: 'Seamless',
    order: 4,
    isActive: true,
  },
  {
    id: 'staff_friendliness',
    type: 'rating',
    question: 'How friendly and helpful was our staff?',
    required: true,
    minLabel: 'Unhelpful',
    maxLabel: 'Very helpful',
    order: 5,
    isActive: true,
  },
  {
    id: 'value_for_money',
    type: 'rating',
    question: 'How would you rate the value for money?',
    required: true,
    minLabel: 'Poor value',
    maxLabel: 'Excellent value',
    order: 6,
    isActive: true,
  },
  {
    id: 'would_return',
    type: 'yes_no',
    question: 'Would you stay with us again?',
    required: true,
    order: 7,
    isActive: true,
  },
  {
    id: 'favorite_part',
    type: 'multiple_choice',
    question: 'What was your favorite part of your stay?',
    options: ['Location', 'Amenities', 'Staff', 'Cleanliness', 'Value', 'Atmosphere', 'Other'],
    required: false,
    order: 8,
    isActive: true,
  },
  {
    id: 'improvements',
    type: 'text',
    question: 'What could we improve for your next visit?',
    description: 'Your feedback helps us serve you better',
    required: false,
    order: 9,
    isActive: true,
  },
  {
    id: 'additional_comments',
    type: 'text',
    question: 'Any additional comments or feedback?',
    required: false,
    order: 10,
    isActive: true,
  },
];

// Default settings
const defaultSettings: SurveySettings = {
  enabled: true,
  sendDelay: 24, // 1 day after checkout
  reminderEnabled: true,
  reminderDelay: 72, // 3 days after initial
  maxReminders: 1,
  emailSubject: 'How was your stay at {{organizationName}}?',
  emailIntro: 'Thank you for staying with us! We\'d love to hear about your experience. Your feedback helps us improve and ensures future guests have a great stay.',
  thankYouMessage: 'Thank you for your feedback! We truly appreciate you taking the time to share your experience with us.',
  incentiveEnabled: false,
  incentiveType: 'none',
  incentiveValue: 0,
  incentiveDescription: '',
  questions: defaultQuestions,
};

// Storage keys
const SETTINGS_KEY = 'oms_survey_settings';
const RESPONSES_KEY = 'oms_survey_responses';

// Settings functions
export function getSurveySettings(organizationId: string): SurveySettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(`${SETTINGS_KEY}_${organizationId}`);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return defaultSettings;
    }
  }
  return defaultSettings;
}

export function updateSurveySettings(organizationId: string, settings: SurveySettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${SETTINGS_KEY}_${organizationId}`, JSON.stringify(settings));
}

// Response functions
export function getSurveyResponses(organizationId: string): SurveyResponse[] {
  if (typeof window === 'undefined') return generateDemoResponses(organizationId);

  const stored = localStorage.getItem(`${RESPONSES_KEY}_${organizationId}`);
  if (stored) {
    try {
      const responses = JSON.parse(stored);
      if (responses.length > 0) return responses;
    } catch {
      // Fall through to demo data
    }
  }

  // Return demo data if no stored responses
  const demoResponses = generateDemoResponses(organizationId);
  localStorage.setItem(`${RESPONSES_KEY}_${organizationId}`, JSON.stringify(demoResponses));
  return demoResponses;
}

export function saveSurveyResponse(organizationId: string, response: SurveyResponse): void {
  if (typeof window === 'undefined') return;

  const responses = getSurveyResponses(organizationId);
  const existingIndex = responses.findIndex(r => r.id === response.id);

  if (existingIndex >= 0) {
    responses[existingIndex] = response;
  } else {
    responses.push(response);
  }

  localStorage.setItem(`${RESPONSES_KEY}_${organizationId}`, JSON.stringify(responses));
}

export function getSurveyResponseByToken(organizationId: string, token: string): SurveyResponse | null {
  const responses = getSurveyResponses(organizationId);
  return responses.find(r => r.token === token) || null;
}

export function submitSurveyAnswers(
  organizationId: string,
  token: string,
  answers: SurveyAnswer[]
): SurveyResponse | null {
  const response = getSurveyResponseByToken(organizationId, token);
  if (!response) return null;

  response.answers = answers;
  response.completedAt = new Date().toISOString();
  response.status = 'completed';

  // Extract NPS score
  const npsAnswer = answers.find(a => a.questionId === 'nps');
  if (npsAnswer && typeof npsAnswer.value === 'number') {
    response.npsScore = npsAnswer.value;
  }

  // Extract overall rating
  const ratingAnswer = answers.find(a => a.questionId === 'overall_rating');
  if (ratingAnswer && typeof ratingAnswer.value === 'number') {
    response.overallRating = ratingAnswer.value;
  }

  // Extract comments
  const commentsAnswer = answers.find(a => a.questionId === 'additional_comments');
  if (commentsAnswer && typeof commentsAnswer.value === 'string') {
    response.comments = commentsAnswer.value;
  }

  saveSurveyResponse(organizationId, response);
  return response;
}

// NPS calculation functions
export function calculateNPS(responses: SurveyResponse[]): number {
  const completedResponses = responses.filter(r => r.status === 'completed' && r.npsScore !== null);
  if (completedResponses.length === 0) return 0;

  const promoters = completedResponses.filter(r => r.npsScore! >= 9).length;
  const detractors = completedResponses.filter(r => r.npsScore! <= 6).length;

  return Math.round(((promoters - detractors) / completedResponses.length) * 100);
}

export function getNPSBreakdown(responses: SurveyResponse[]): { promoters: number; passives: number; detractors: number; total: number } {
  const completedResponses = responses.filter(r => r.status === 'completed' && r.npsScore !== null);

  return {
    promoters: completedResponses.filter(r => r.npsScore! >= 9).length,
    passives: completedResponses.filter(r => r.npsScore! >= 7 && r.npsScore! <= 8).length,
    detractors: completedResponses.filter(r => r.npsScore! <= 6).length,
    total: completedResponses.length,
  };
}

export function getNPSTrend(responses: SurveyResponse[], months: number = 6): NPSData[] {
  const now = new Date();
  const result: NPSData[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    const periodResponses = responses.filter(r => {
      if (!r.completedAt) return false;
      const completedDate = new Date(r.completedAt);
      return completedDate >= startDate && completedDate <= endDate;
    });

    const breakdown = getNPSBreakdown(periodResponses);

    result.push({
      period: startDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      score: calculateNPS(periodResponses),
      promoters: breakdown.promoters,
      passives: breakdown.passives,
      detractors: breakdown.detractors,
      totalResponses: breakdown.total,
    });
  }

  return result;
}

export function getAverageRating(responses: SurveyResponse[]): number {
  const completedResponses = responses.filter(r => r.status === 'completed' && r.overallRating !== null);
  if (completedResponses.length === 0) return 0;

  const sum = completedResponses.reduce((acc, r) => acc + (r.overallRating || 0), 0);
  return Math.round((sum / completedResponses.length) * 10) / 10;
}

export function getResponseRate(responses: SurveyResponse[]): number {
  if (responses.length === 0) return 0;
  const completed = responses.filter(r => r.status === 'completed').length;
  return Math.round((completed / responses.length) * 100);
}

export function getRecentResponses(responses: SurveyResponse[], limit: number = 5): SurveyResponse[] {
  return responses
    .filter(r => r.status === 'completed')
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
    .slice(0, limit);
}

// Generate demo responses for initial state
function generateDemoResponses(organizationId: string): SurveyResponse[] {
  const guestNames = [
    'John Smith', 'Emily Davis', 'Michael Brown', 'Sarah Johnson', 'David Wilson',
    'Jennifer Martinez', 'Robert Taylor', 'Lisa Anderson', 'William Thomas', 'Maria Garcia',
    'James Lee', 'Patricia White', 'Christopher Harris', 'Nancy Clark', 'Daniel Lewis'
  ];

  const resources = ['Site A1', 'Site A2', 'Site B1', 'Cabin 1', 'Cabin 2', 'RV Site 1', 'RV Site 2'];

  const responses: SurveyResponse[] = [];
  const now = new Date();

  // Generate 15 responses over the past 3 months
  for (let i = 0; i < 15; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    const checkoutDate = new Date(now);
    checkoutDate.setDate(checkoutDate.getDate() - daysAgo - 1);

    const checkInDate = new Date(checkoutDate);
    checkInDate.setDate(checkInDate.getDate() - (2 + Math.floor(Math.random() * 5)));

    const sentDate = new Date(checkoutDate);
    sentDate.setDate(sentDate.getDate() + 1);

    const isCompleted = Math.random() > 0.3; // 70% completion rate
    const completedDate = isCompleted ? new Date(sentDate.getTime() + Math.random() * 48 * 60 * 60 * 1000) : null;

    const npsScore = isCompleted ? Math.floor(Math.random() * 5) + 6 : null; // 6-10 range, mostly promoters
    const overallRating = isCompleted ? Math.floor(Math.random() * 2) + 4 : null; // 4-5 range

    const guestName = guestNames[i] ?? 'Guest';
    const email = guestName.toLowerCase().replace(' ', '.') + '@email.com';

    const answers: SurveyAnswer[] = isCompleted ? [
      { questionId: 'nps', questionText: 'How likely are you to recommend us?', questionType: 'nps', value: npsScore! },
      { questionId: 'overall_rating', questionText: 'Overall experience', questionType: 'rating', value: overallRating! },
      { questionId: 'cleanliness', questionText: 'Cleanliness', questionType: 'rating', value: 4 + Math.floor(Math.random() * 2) },
      { questionId: 'checkin_experience', questionText: 'Check-in process', questionType: 'rating', value: 4 + Math.floor(Math.random() * 2) },
      { questionId: 'staff_friendliness', questionText: 'Staff friendliness', questionType: 'rating', value: 4 + Math.floor(Math.random() * 2) },
      { questionId: 'would_return', questionText: 'Would stay again', questionType: 'yes_no', value: true },
    ] : [];

    const comments = isCompleted && Math.random() > 0.5
      ? ['Great stay! Will be back!', 'Lovely place, very peaceful.', 'Staff was incredibly helpful.', 'Beautiful location.', 'Perfect getaway!'][Math.floor(Math.random() * 5)]
      : null;

    responses.push({
      id: `survey-${i + 1}`,
      organizationId,
      bookingId: `booking-${i + 100}`,
      confirmationNumber: `BK-2025-${String(i + 500).padStart(3, '0')}`,
      guestEmail: email,
      guestName,
      resourceName: resources[Math.floor(Math.random() * resources.length)] ?? 'Unknown',
      checkInDate: checkInDate.toISOString().split('T')[0] ?? '',
      checkOutDate: checkoutDate.toISOString().split('T')[0] ?? '',
      sentAt: sentDate.toISOString(),
      completedAt: completedDate?.toISOString() ?? null,
      reminderSentAt: !isCompleted && Math.random() > 0.5 ? new Date(sentDate.getTime() + 72 * 60 * 60 * 1000).toISOString() : null,
      status: isCompleted ? 'completed' : (Math.random() > 0.7 ? 'expired' : 'pending'),
      answers,
      npsScore,
      overallRating,
      comments: comments ?? null,
      token: `token-${organizationId}-${i + 1}-${Math.random().toString(36).substring(7)}`,
    });
  }

  return responses;
}

// Generate survey token for a booking
export function generateSurveyToken(): string {
  return `survey-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

// Create a pending survey for a completed booking
export function createPendingSurvey(
  organizationId: string,
  bookingId: string,
  confirmationNumber: string,
  guestEmail: string,
  guestName: string,
  resourceName: string,
  checkInDate: string,
  checkOutDate: string
): SurveyResponse {
  const now = new Date();
  const settings = getSurveySettings(organizationId);
  const sendAt = new Date(now.getTime() + settings.sendDelay * 60 * 60 * 1000);

  const response: SurveyResponse = {
    id: `survey-${Date.now()}`,
    organizationId,
    bookingId,
    confirmationNumber,
    guestEmail,
    guestName,
    resourceName,
    checkInDate,
    checkOutDate,
    sentAt: sendAt.toISOString(),
    completedAt: null,
    reminderSentAt: null,
    status: 'pending',
    answers: [],
    npsScore: null,
    overallRating: null,
    comments: null,
    token: generateSurveyToken(),
  };

  saveSurveyResponse(organizationId, response);
  return response;
}

// Get NPS label and color
export function getNPSCategory(score: number): { label: string; color: string; bgColor: string } {
  if (score >= 9) return { label: 'Promoter', color: 'text-green-700', bgColor: 'bg-green-100' };
  if (score >= 7) return { label: 'Passive', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
  return { label: 'Detractor', color: 'text-red-700', bgColor: 'bg-red-100' };
}

// Get status color
export function getSurveyStatusColor(status: SurveyResponse['status']): { bg: string; text: string } {
  switch (status) {
    case 'completed': return { bg: 'bg-green-100', text: 'text-green-700' };
    case 'pending': return { bg: 'bg-yellow-100', text: 'text-yellow-700' };
    case 'expired': return { bg: 'bg-gray-100', text: 'text-gray-700' };
    case 'opted_out': return { bg: 'bg-red-100', text: 'text-red-700' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-700' };
  }
}
