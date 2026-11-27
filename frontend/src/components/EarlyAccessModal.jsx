import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  X, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Lock 
} from 'lucide-react';

export default function EarlyAccessModal({ isOpen, mode, onClose, onContinue }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [wearable, setWearable] = useState('Apple HealthKit / Apple Watch');
  const [goal, setGoal] = useState('Optimize autonomic recovery & sleep');
  const [isSuccess, setIsSuccess] = useState(false);
  const [step, setStep] = useState(1);

  const close = () => {
    setStep(1);
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setStep(1);
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSuccess(true);
  };

  const handleReset = () => {
    setIsSuccess(false);
    setName('');
    setEmail('');
    setStep(1);
    onClose();
    onContinue?.();
  };

  const totalSteps = mode === 'signin' ? 1 : 2;

  return (
    <AnimatePresence initial={false}>
    {isOpen && <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="early-access-title"
      data-lenis-prevent
      className="early-access-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {/* Click outside backdrop */}

      {/* Modal Dialog Card */}
      <motion.div
        className="early-access-card relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl z-10 p-6 sm:p-8 text-slate-900"
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={close}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close dialog"
          data-cursor-label="close"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <motion.div className="early-access-success text-center py-6 space-y-4" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
            <div className="mv-confetti" aria-hidden="true">
              {Array.from({ length: 14 }, (_, index) => (
                <i
                  key={index}
                  style={{
                    '--mv-confetti-x': `${Math.cos((index / 14) * Math.PI * 2) * 180}px`,
                    '--mv-confetti-y': `${Math.sin((index / 14) * Math.PI * 2) * 140}px`,
                    '--mv-confetti-color': ['var(--mv-lime)', 'var(--mv-pink)', 'var(--mv-sky)', 'var(--mv-yellow)'][index % 4],
                  }}
                />
              ))}
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 id="early-access-title" className="text-2xl font-bold text-slate-900">
              {mode === 'signin' ? 'Session Authenticated' : 'Welcome to Fitness'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
              {mode === 'signin'
                ? `Signed in as ${email || 'Alex Mercer'}. Loading your connected health cockpit.`
                : `Your invitation token for ${email || 'your account'} has been generated. We've synchronized your simulated profile with ${wearable}.`}
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
              >
                Return to Dashboard Preview
              </button>
            </div>
          </motion.div>
        ) : (
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <Activity className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider font-mono">
                {mode === 'signin' ? 'SECURE PORTAL' : 'EARLY ACCESS ONBOARDING'}
              </span>
            </div>

            <h3 id="early-access-title" className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
              {mode === 'signin' ? 'Sign into your account' : 'Start your unified health journey'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              {mode === 'signin'
                ? 'Access your unified biometric streams and AI health coach.'
                : 'Connect your sensors, sync lab tests, and unlock autonomous physiological guidance.'}
            </p>

            {mode !== 'signin' && (
              <div className="early-access-progress" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={totalSteps} aria-valuenow={step}>
                <span>Step {step} of {totalSteps}</span>
                <i><b style={{ width: `${(step / totalSteps) * 100}%` }} /></i>
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={(event) => {
                if (mode !== 'signin' && step === 1) {
                  event.preventDefault();
                  if (event.currentTarget.reportValidity()) setStep(2);
                  return;
                }
                handleSubmit(event);
              }}
              className="space-y-4"
            >
              {mode !== 'signin' && step === 1 && (
                <div>
                  <label htmlFor="access-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name
                  </label>
                  <input
                    id="access-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
              )}

              <div>
                <label htmlFor="access-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  id="access-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@mercer.health"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              {mode !== 'signin' && step === 2 && (
                <>
                  <div>
                    <label htmlFor="access-wearable" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Primary Wearable / Sensor
                    </label>
                    <select
                      id="access-wearable"
                      value={wearable}
                      onChange={(e) => setWearable(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option>Apple HealthKit / Apple Watch</option>
                      <option>Whoop 4.0 Strap</option>
                      <option>Oura Ring Gen 3</option>
                      <option>Garmin Epix / Forerunner</option>
                      <option>Dexcom G7 / Abbott Libre CGM</option>
                      <option>Eight Sleep Pod 4</option>
                      <option>Withings Body Scan</option>
                      <option>Multiple / All of the above</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="access-goal" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Primary Focus Area
                    </label>
                    <select
                      id="access-goal"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option>Optimize autonomic recovery & sleep</option>
                      <option>Cardiovascular endurance & VO2 max</option>
                      <option>Strength progression & CNS fatigue management</option>
                      <option>Metabolic glucose stability & body composition</option>
                      <option>Longevity & biological age minimization</option>
                    </select>
                  </div>
                </>
              )}

              {mode !== 'signin' && step === 2 && (
                <button type="button" className="early-access-back" onClick={() => setStep(1)}>Back</button>
              )}
              {mode !== 'signin' && step === 1 ? (
                <button
                  type="button"
                  className="early-access-next w-full py-3.5 mt-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  onClick={(event) => {
                    if (event.currentTarget.form.reportValidity()) setStep(2);
                  }}
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="early-access-next w-full py-3.5 mt-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 group"
                >
                  <span>{mode === 'signin' ? 'Sign In to Cockpit' : 'Request Early Access Key'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </form>

            {/* Security notice */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Zero live payment collected. Demonstrative preview environment.</span>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>}
    </AnimatePresence>
  );
}
