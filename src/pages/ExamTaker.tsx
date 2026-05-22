import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  ShieldAlert,
  Loader2,
  XCircle,
  Lightbulb,
  Check
} from "lucide-react";
import axios from "axios";
import { useAuthStore } from "../lib/store";
import { cn } from "../lib/utils";

interface Question {
  id: string;
  question_text: string;
  points: number;
  explanation: string;
  options: { id: string; option_text: string; is_correct?: number }[];
}

interface Exam {
  id: string;
  title: string;
  duration: number;
  subject_name?: string;
  questions: Question[];
  random_questions?: number;
  negative_marking?: number;
}

export default function ExamTaker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [violationCount, setViolationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewData, setReviewData] = useState<any>(null);
  const [isFetchingReview, setIsFetchingReview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCancelled, setIsCancelled] = useState(false);

  // Anti-cheat: Track tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !submitted && !showSuccess && !isCancelled) {
        setViolationCount(prev => {
          const next = prev + 1;
          if (next >= 2) {
            handleCancelExam();
          }
          return next;
        });
      }
    };

    const handleBlur = () => {
      if (!submitted && !showSuccess && !isCancelled) {
        setViolationCount(prev => {
          const next = prev + 1;
          if (next >= 2) {
             handleCancelExam();
          }
          return next;
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [submitted, showSuccess, isCancelled]);

  const handleCancelExam = async () => {
    if (isCancelled || submitted) return;
    setIsCancelled(true);
    try {
      await axios.post(`/api/submissions/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
      });
    } catch (err) {
      console.error("Failed to mark exam as cancelled", err);
    }
  };

  // Fetch Exam Data
  useEffect(() => {
    const fetchExam = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axios.get(`/api/exams/${id}`, {
          headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
        });
        
        if (!data) {
          setError("Quiz not found.");
          return;
        }

        // Only enforce status/time for students
        const user = useAuthStore.getState().user;
        if (user?.role === 'student') {
          if (data.status !== 'published') {
            setError("This quiz is not yet published.");
            return;
          }
  
          const now = new Date();
          const start = new Date(data.start_time);
          const end = new Date(data.end_time);
  
          if (now < start) {
            setError(`This quiz starts on ${new Date(data.start_time).toLocaleString()}`);
            return;
          }
  
          if (now > end) {
            setError("This quiz session has ended.");
            return;
          }
        }

        setExam(data);
        setTimeLeft((data.duration || 30) * 60);
      } catch (err: any) {
        console.error("Failed to fetch exam", err);
        setError(err.response?.data?.error || "Failed to load quiz. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchExam();
  }, [id, navigate]);

  // Timer logic
  useEffect(() => {
    if (!exam || submitted || showSuccess) return;
    
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, exam, submitted, showSuccess]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (submitted || showSuccess) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinalSubmit = async () => {
    if (submitted || isSubmitting) return;
    
    const confirmSubmit = window.confirm("Are you sure you want to submit your quiz?");
    if (!confirmSubmit && timeLeft > 0) return;

    setIsSubmitting(true);
    try {
      await axios.post(`/api/submissions/${id}/submit`, { answers }, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
      });
      setSubmitted(true);
      setShowSuccess(true);
    } catch (error) {
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startReview = async () => {
    setIsFetchingReview(true);
    try {
      const { data } = await axios.get(`/api/submissions/${id}/result`, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` }
      });
      setReviewData(data);
      setReviewMode(true);
      setCurrentQuestionIndex(0);
    } catch (error) {
      alert("Review data is not yet available.");
    } finally {
      setIsFetchingReview(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px]">Preparing Quiz Session...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Quiz Access Error</h1>
          <p className="text-slate-500 font-medium mb-10 leading-relaxed">
            {error}
          </p>
          <button 
            onClick={() => navigate("/dashboard")}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (isCancelled) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-white border border-slate-200 rounded-[3rem] p-12 shadow-sm"
        >
          <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <ShieldAlert className="w-12 h-12 text-red-500" />
          </div>
          <div className="space-y-3 mb-10">
            <h2 className="text-3xl font-bold text-slate-900">Exam Cancelled</h2>
            <p className="text-slate-500 font-medium">
              This exam has been terminated due to a violation of the secure session policy (tab switching or loss of window focus).
            </p>
          </div>
          <button 
            onClick={() => navigate("/dashboard")}
            className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-slate-200 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  if (!exam || !exam.questions || exam.questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm">
           <AlertCircle className="w-12 h-12 text-slate-200 mx-auto mb-6" />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px] mb-8">This quiz has no questions or content is invalid</p>
           <button 
            onClick={() => navigate("/dashboard")}
            className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-slate-200 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }
  if (showSuccess && !reviewMode) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-white border border-slate-200 rounded-[3rem] p-12 shadow-sm"
        >
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
          </div>
          <div className="space-y-3 mb-10">
            <h2 className="text-3xl font-bold text-slate-900">Quiz Submitted!</h2>
            <p className="text-slate-500 font-medium">
              Well done! Your answers have been successfully recorded. You can now review your results or return to the dashboard.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button 
              onClick={startReview}
              disabled={isFetchingReview}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {isFetchingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
              Review My Answers
            </button>
            <button 
              onClick={() => navigate("/dashboard")}
              className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-slate-200 transition-all"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (reviewMode && reviewData) {
    const currentQ = reviewData.questions[currentQuestionIndex];
    
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
              Review Mode
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              {exam?.title}
            </h1>
          </div>
          <button 
            onClick={() => navigate("/dashboard")}
            className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold uppercase tracking-wider text-[11px] hover:bg-slate-200 transition-all"
          >
            End Review
          </button>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
             <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-widest text-[10px]">
              <span>Question {currentQuestionIndex + 1} of {reviewData.questions.length}</span>
              <div>
                {currentQ.selected_option_id === currentQ.options.find((o: any) => o.is_correct)?.id ? (
                   <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded">CORRECT (+{currentQ.points})</span>
                ) : (
                   <span className="text-red-500 bg-red-50 px-2 py-1 rounded">INCCORECT</span>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div 
                key={currentQuestionIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <h2 className="text-2xl font-bold text-slate-900 leading-tight">
                  {currentQ.question_text}
                </h2>
                
                <div className="grid grid-cols-1 gap-4">
                  {currentQ.options.map((option: any, i: number) => {
                    const isSelected = currentQ.selected_option_id === option.id;
                    const isCorrect = option.is_correct === 1;

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex items-center justify-between p-5 rounded-2xl border-2 transition-all",
                          isCorrect ? "bg-emerald-50 border-emerald-500 text-emerald-700" : 
                          isSelected ? "bg-red-50 border-red-500 text-red-700" :
                          "bg-white border-slate-100 text-slate-500"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm border",
                            isCorrect ? "bg-emerald-500 text-white border-emerald-400" :
                            isSelected ? "bg-red-500 text-white border-red-400" :
                            "bg-slate-50 border-slate-200"
                          )}>
                            {String.fromCharCode(65 + i)}
                          </div>
                          <span className="text-lg font-semibold">{option.option_text}</span>
                        </div>
                        <div>
                          {isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                          {isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {currentQ.explanation && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-6 rounded-2xl bg-blue-50 border border-blue-100 flex gap-4"
                  >
                    <Lightbulb className="w-6 h-6 text-blue-600 shrink-0" />
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">Teacher's Explanation</h4>
                      <p className="text-slate-600 text-sm font-medium leading-relaxed">
                        {currentQ.explanation}
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between pt-8 border-t border-slate-200">
              <button 
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 font-bold text-slate-500 flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30 text-xs uppercase tracking-wider"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </button>

              <button 
                disabled={currentQuestionIndex === reviewData.questions.length - 1}
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="px-6 py-3 bg-blue-600 text-white font-bold uppercase tracking-wider text-xs rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-30"
              >
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4">
             <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm sticky top-28">
              <h3 className="font-bold text-slate-400 uppercase tracking-widest text-[10px] mb-6">Quiz Overview</h3>
              <div className="grid grid-cols-4 gap-3">
                {reviewData.questions.map((q: any, i: number) => {
                  const isCorrect = q.selected_option_id === q.options.find((o: any) => o.is_correct)?.id;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(i)}
                      className={cn(
                        "w-full aspect-square rounded-xl flex items-center justify-center font-bold text-xs transition-all border-2",
                        currentQuestionIndex === i ? "border-blue-600 scale-110 shadow-sm z-10" : "border-transparent",
                        isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      )}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Final Score</p>
                  <p className="text-3xl font-bold text-blue-600">{reviewData.score} / {reviewData.total_marks}</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!exam) return null;

  const currentQuestion = exam.questions[currentQuestionIndex];
  const progress = ((Object.keys(answers).length) / exam.questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Exam Header */}
      <header className="min-h-[5rem] py-4 bg-white border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8 sticky top-0 z-50 gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-hidden">
          <div className="px-3 py-1 bg-blue-600 text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm shrink-0">
            Secure
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
              {exam.title}
            </h1>
            {exam.subject_name && <span className="text-[9px] sm:text-[10px] font-bold text-blue-600 uppercase tracking-wider block sm:inline">{exam.subject_name}</span>}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto border-t sm:border-0 pt-3 sm:pt-0">
           {violationCount > 0 && (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-600 border border-red-100 rounded-lg text-[9px] font-bold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Log:</span> {violationCount}
            </div>
          )}

          <div className={cn(
            "flex items-center gap-2 px-3 sm:px-5 py-2 rounded-xl border font-bold shadow-inner transition-all",
            timeLeft < 60 ? "bg-red-50 border-red-200 text-red-600 animate-pulse" : "bg-white border-slate-200 text-slate-700"
          )}>
            <Clock className={cn("w-3.5 h-3.5 sm:w-4 h-4", timeLeft < 60 ? "text-red-500" : "text-blue-500")} />
            <span className="text-lg sm:text-xl font-mono tracking-tighter">{formatTime(timeLeft)}</span>
          </div>

          <button 
            onClick={handleFinalSubmit}
            className="px-4 sm:px-6 py-2 sm:py-2.5 bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider text-[10px] sm:text-xs hover:bg-blue-700 transition-all shadow-md active:scale-95 whitespace-nowrap"
          >
            Submit
          </button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-200">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-blue-600" 
        />
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
        {/* Left Side: Question area */}
        <div className="lg:col-span-8 flex flex-col min-h-[50vh]">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-widest text-[9px] sm:text-[10px] mb-6 sm:mb-8">
            <span>Question {currentQuestionIndex + 1} of {exam.questions.length}</span>
            <span className="px-2 py-0.5 sm:py-1 bg-slate-100 rounded text-slate-600">{currentQuestion.points} Points</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex-1 space-y-6 sm:space-y-10"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                {currentQuestion.question_text}
              </h2>
              
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {currentQuestion.options.map((option, i) => (
                  <button
                    key={option.id}
                    onClick={() => handleSelectOption(currentQuestion.id, option.id)}
                    className={cn(
                      "flex items-center justify-between p-4 sm:p-6 rounded-2xl border-2 transition-all text-left group",
                      answers[currentQuestion.id] === option.id 
                        ? "bg-blue-50 border-blue-500 text-blue-700 shadow-sm" 
                        : "bg-white border-slate-100 text-slate-600 hover:border-blue-200"
                    )}
                  >
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className={cn(
                        "w-9 h-9 sm:w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base sm:text-lg border transition-all",
                        answers[currentQuestion.id] === option.id 
                          ? "bg-blue-600 text-white border-blue-500" 
                          : "bg-slate-50 border-slate-200"
                      )}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">{option.option_text}</span>
                    </div>
                    {answers[currentQuestion.id] === option.id && (
                      <Check className="w-5 h-5 sm:w-6 h-6 text-blue-600 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Nav Controls */}
          <div className="flex items-center justify-between mt-auto pt-8 sm:pt-10 border-t border-slate-200 pb-8 sm:pb-0 gap-4">
            <button 
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className="px-4 sm:px-6 py-3 rounded-xl bg-white border border-slate-200 font-bold text-slate-500 flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30 uppercase tracking-widest text-[10px] sm:text-xs"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 h-5" /> Prev
            </button>

            <button 
              onClick={() => currentQuestionIndex < exam.questions.length - 1 ? setCurrentQuestionIndex(prev => prev + 1) : handleFinalSubmit()}
              className="px-6 sm:px-8 py-3 bg-blue-600 text-white font-bold uppercase tracking-widest text-[10px] sm:text-xs rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md active:scale-95"
            >
              {currentQuestionIndex < exam.questions.length - 1 ? (
                <>Next <ChevronRight className="w-4 h-4 sm:w-5 h-5" /></>
              ) : (
                <>Finish</>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Navigation Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm sticky top-28">
            <h3 className="font-bold text-slate-400 uppercase tracking-widest text-[9px] sm:text-[10px] mb-6">Question Palette</h3>
            
            <div className="grid grid-cols-5 sm:grid-cols-4 gap-2 sm:gap-3">
              {exam.questions.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(i)}
                  className={cn(
                    "w-full aspect-square rounded-lg sm:rounded-xl flex items-center justify-center font-bold text-xs transition-all border-2",
                    currentQuestionIndex === i 
                      ? "bg-blue-600 border-blue-600 text-white scale-110 shadow-md z-10" 
                      : answers[q.id] 
                        ? "bg-blue-50 border-blue-200 text-blue-600" 
                        : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-300"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <span className="text-slate-400">Answered</span>
                <span className="text-slate-900">{Object.keys(answers).length} / {exam.questions.length}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 sm:gap-4">
            <ShieldAlert className="w-5 h-5 sm:w-6 h-6 text-red-500 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Secure Monitoring Active</h4>
              <p className="text-[9px] sm:text-[10px] text-red-600 font-medium leading-relaxed italic">
                Tab switching or loss of focus will terminate your session.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
