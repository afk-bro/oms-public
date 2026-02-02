'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Star,
  CheckCircle2,
  Send,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  AlertCircle,
  Gift
} from 'lucide-react';
import {
  getSurveySettings,
  getSurveyResponseByToken,
  submitSurveyAnswers,
  getNPSCategory,
  type SurveySettings,
  type SurveyResponse,
  type SurveyAnswer,
} from '@/lib/data/survey-store';
import { getOrganizationBySlug } from '@/lib/data/mock-organizations';

export default function SurveyPage() {
  const params = useParams();
  const slug = params.slug as string;
  const token = params.token as string;

  const [surveySettings, setSurveySettings] = useState<SurveySettings | null>(null);
  const [surveyResponse, setSurveyResponse] = useState<SurveyResponse | null>(null);
  const [org, setOrg] = useState<ReturnType<typeof getOrganizationBySlug>>(null);
  const [answers, setAnswers] = useState<Record<string, string | number | boolean>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const organization = getOrganizationBySlug(slug);
    setOrg(organization);

    if (organization) {
      const settings = getSurveySettings(organization.id);
      setSurveySettings(settings);

      const response = getSurveyResponseByToken(organization.id, token);
      setSurveyResponse(response);

      if (response?.status === 'completed') {
        setIsSubmitted(true);
      }
    }
  }, [slug, token]);

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900">Organization Not Found</h1>
          <p className="text-gray-500 mt-2">This survey link may be invalid.</p>
        </div>
      </div>
    );
  }

  if (!surveySettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!surveyResponse) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900">Survey Not Found</h1>
          <p className="text-gray-500 mt-2">This survey link may have expired or is invalid.</p>
        </div>
      </div>
    );
  }

  const activeQuestions = surveySettings.questions.filter(q => q.isActive).sort((a, b) => a.order - b.order);
  const currentQuestion = activeQuestions[currentStep];
  const totalSteps = activeQuestions.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const handleAnswer = (value: string | number | boolean) => {
    if (currentQuestion) {
      setAnswers(prev => ({
        ...prev,
        [currentQuestion.id]: value,
      }));
    }
  };

  const canProceed = () => {
    if (!currentQuestion) return false;
    if (!currentQuestion.required) return true;
    const answer = answers[currentQuestion.id];
    return answer !== undefined && answer !== '';
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Convert answers to SurveyAnswer format
      const surveyAnswers: SurveyAnswer[] = activeQuestions.map(q => ({
        questionId: q.id,
        questionText: q.question,
        questionType: q.type,
        value: answers[q.id] ?? '',
      }));

      // Submit the answers
      const result = submitSurveyAnswers(org!.id, token, surveyAnswers);

      if (result) {
        setIsSubmitted(true);
        setSurveyResponse(result);
      } else {
        setError('Failed to submit survey. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Already submitted view
  if (isSubmitted) {
    const npsScore = surveyResponse.npsScore;
    const npsCategory = npsScore !== null ? getNPSCategory(npsScore) : null;

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3a2a]">
        {/* Header */}
        <div className="text-center py-8 px-4">
          <h1 className="text-2xl font-bold text-white">{org.config.name}</h1>
        </div>

        {/* Thank You Card */}
        <div className="max-w-lg mx-auto px-4 pb-8">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
            <p className="text-gray-600 mb-6">{surveySettings.thankYouMessage}</p>

            {npsScore !== null && npsCategory && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500 mb-2">Your NPS Score</p>
                <div className="flex items-center justify-center gap-3">
                  <span className="text-3xl font-bold text-gray-900">{npsScore}</span>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${npsCategory.bgColor} ${npsCategory.color}`}>
                    {npsCategory.label}
                  </span>
                </div>
              </div>
            )}

            {surveySettings.incentiveEnabled && surveySettings.incentiveDescription && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center justify-center gap-2 text-amber-700 mb-2">
                  <Gift className="h-5 w-5" />
                  <span className="font-medium">Your Reward</span>
                </div>
                <p className="text-amber-800">{surveySettings.incentiveDescription}</p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                We appreciate you taking the time to share your feedback. Your responses help us improve.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Survey form view
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06251c] to-[#0a3a2a]">
      {/* Header */}
      <div className="text-center py-6 px-4">
        <h1 className="text-xl font-bold text-white">{org.config.name}</h1>
        <p className="text-white/70 text-sm mt-1">Post-Stay Survey</p>
      </div>

      {/* Progress Bar */}
      <div className="max-w-lg mx-auto px-4 mb-6">
        <div className="bg-white/20 rounded-full h-2">
          <div
            className="bg-[#c8a75a] h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-white/70 text-sm text-center mt-2">
          Question {currentStep + 1} of {totalSteps}
        </p>
      </div>

      {/* Question Card */}
      <div className="max-w-lg mx-auto px-4 pb-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Stay Info */}
          <div className="bg-gray-50 border-b border-gray-100 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Your Stay:</span>
              <span className="font-medium text-gray-900">{surveyResponse.resourceName}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-gray-500">Dates:</span>
              <span className="text-gray-700">
                {new Date(surveyResponse.checkInDate).toLocaleDateString()} - {new Date(surveyResponse.checkOutDate).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Question Content */}
          <div className="p-6">
            {currentQuestion && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    {currentQuestion.question}
                    {currentQuestion.required && <span className="text-red-500 ml-1">*</span>}
                  </h2>
                  {currentQuestion.description && (
                    <p className="text-sm text-gray-500">{currentQuestion.description}</p>
                  )}
                </div>

                {/* Rating Question */}
                {currentQuestion.type === 'rating' && (
                  <div className="flex flex-col items-center">
                    <div className="flex gap-2 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleAnswer(star)}
                          className={`p-2 rounded-lg transition-all ${
                            answers[currentQuestion.id] !== undefined && (answers[currentQuestion.id] as number) >= star
                              ? 'text-amber-400'
                              : 'text-gray-300 hover:text-amber-300'
                          }`}
                        >
                          <Star className="h-10 w-10 fill-current" />
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between w-full text-xs text-gray-500">
                      <span>{currentQuestion.minLabel || 'Poor'}</span>
                      <span>{currentQuestion.maxLabel || 'Excellent'}</span>
                    </div>
                  </div>
                )}

                {/* NPS Question */}
                {currentQuestion.type === 'nps' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap justify-center gap-2">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                        const isSelected = answers[currentQuestion.id] === score;
                        let bgColor = 'bg-gray-100 hover:bg-gray-200';
                        if (isSelected) {
                          if (score <= 6) bgColor = 'bg-red-500 text-white';
                          else if (score <= 8) bgColor = 'bg-amber-500 text-white';
                          else bgColor = 'bg-green-500 text-white';
                        }
                        return (
                          <button
                            key={score}
                            onClick={() => handleAnswer(score)}
                            className={`w-10 h-10 rounded-lg font-medium transition-all ${bgColor}`}
                          >
                            {score}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{currentQuestion.minLabel || 'Not at all likely'}</span>
                      <span>{currentQuestion.maxLabel || 'Extremely likely'}</span>
                    </div>
                  </div>
                )}

                {/* Yes/No Question */}
                {currentQuestion.type === 'yes_no' && (
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={() => handleAnswer(true)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-lg border-2 transition-all ${
                        answers[currentQuestion.id] === true
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <ThumbsUp className="h-5 w-5" />
                      Yes
                    </button>
                    <button
                      onClick={() => handleAnswer(false)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-lg border-2 transition-all ${
                        answers[currentQuestion.id] === false
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <ThumbsDown className="h-5 w-5" />
                      No
                    </button>
                  </div>
                )}

                {/* Multiple Choice Question */}
                {currentQuestion.type === 'multiple_choice' && (
                  <div className="space-y-2">
                    {(currentQuestion.options || []).map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer(option)}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          answers[currentQuestion.id] === option
                            ? 'border-[#06251c] bg-[#06251c]/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {/* Text Question */}
                {currentQuestion.type === 'text' && (
                  <div>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <textarea
                        rows={4}
                        value={(answers[currentQuestion.id] as string) || ''}
                        onChange={(e) => handleAnswer(e.target.value)}
                        placeholder="Share your thoughts..."
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#06251c] focus:border-transparent resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="flex items-center gap-1 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
                Previous
              </button>

              {currentStep < totalSteps - 1 ? (
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-1 px-6 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className="flex items-center gap-2 px-6 py-2 bg-[#06251c] text-white rounded-lg hover:bg-[#06251c]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      Submit Survey
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Skip Button for non-required questions */}
        {currentQuestion && !currentQuestion.required && (
          <div className="text-center mt-4">
            <button
              onClick={handleNext}
              className="text-white/70 hover:text-white text-sm"
            >
              Skip this question
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
