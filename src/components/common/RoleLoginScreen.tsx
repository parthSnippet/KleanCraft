import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { AuthSession, Technician, UserRole } from '../../types';
import { PublicNavbar } from '../public/PublicNavbar';

interface RoleLoginScreenProps {
  technicians: Technician[];
  initialRole?: UserRole;
  accessNotice?: string;
  session: AuthSession | null;
  onLogin: (session: AuthSession) => void;
  onNavigate: (path: string, hash?: string) => void;
  onSignOut: () => void;
}

const ROLE_OPTIONS: {
  id: UserRole;
  title: string;
  mechanism: string;
  scopeSummary: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'customer',
    title: 'Customer Portal',
    mechanism: 'Mobile Number + 4-Digit SMS / WhatsApp OTP',
    scopeSummary: 'Book services, view your 4-digit Start OTP, track staff live, and download GST invoices.',
    icon: UserCheck,
  },
  {
    id: 'super_admin',
    title: 'Super Admin (Hiral)',
    mechanism: 'Email / Mobile + Password + Optional 2FA',
    scopeSummary: 'Full access to dynamic pricing, technician payouts, GST ledger, CRM, and dispatch.',
    icon: ShieldCheck,
  },
  {
    id: 'ops_manager',
    title: 'Operations Manager',
    mechanism: 'Email / Mobile + Password',
    scopeSummary: 'Assign technicians, reschedule bookings, and monitor live status (finance restricted).',
    icon: KeyRound,
  },
  {
    id: 'technician',
    title: 'Field Technician',
    mechanism: 'Registered Mobile + 4-Digit Staff PIN',
    scopeSummary: 'View jobs assigned to your Staff ID, log GPS arrival, verify Start OTP, and collect payment.',
    icon: Wrench,
  },
];

export const RoleLoginScreen: React.FC<RoleLoginScreenProps> = ({
  technicians,
  initialRole = 'customer',
  accessNotice,
  session,
  onLogin,
  onNavigate,
  onSignOut,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);

  // Customer OTP state
  const [custPhone, setCustPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [custOtp, setCustOtp] = useState('');

  // Admin / Ops state
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [enable2FA, setEnable2FA] = useState(true);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  // Technician PIN state
  const [techMobile, setTechMobile] = useState('');
  const [techPin, setTechPin] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedRole(initialRole);
    setErrorMsg('');
  }, [initialRole]);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg('');
    setShowPassword(false);
    setOtpSent(false);
    setCustOtp('');
    if (role === 'super_admin') {
      setEnable2FA(true);
      setStaffEmail('');
      setStaffPassword('');
      setTwoFactorCode('');
    } else if (role === 'ops_manager') {
      setEnable2FA(false);
      setStaffEmail('');
      setStaffPassword('');
    } else if (role === 'technician') {
      setTechMobile('');
      setTechPin('');
    }
  };

  const handleFillSampleCredentials = () => {
    setErrorMsg('');
    if (selectedRole === 'customer') {
      setCustPhone('+91 98201 44310');
      if (otpSent) {
        setCustOtp('2468');
      }
    } else if (selectedRole === 'super_admin') {
      setStaffEmail('hiral@kleancraft.in');
      setStaffPassword('HiralAdmin#26');
      setEnable2FA(true);
      setTwoFactorCode('814209');
    } else if (selectedRole === 'ops_manager') {
      setStaffEmail('ops@kleancraft.in');
      setStaffPassword('OpsMumbai#26');
    } else if (selectedRole === 'technician') {
      const sampleTech = technicians[0];
      if (sampleTech) {
        setTechMobile(sampleTech.phone);
        setTechPin(sampleTech.pin);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedRole === 'customer') {
      const digits = custPhone.replace(/\D/g, '');
      if (digits.length < 10) {
        setErrorMsg('Enter a valid 10-digit registered mobile number.');
        return;
      }
      if (!otpSent) {
        setIsSubmitting(true);
        window.setTimeout(() => {
          setIsSubmitting(false);
          setOtpSent(true);
        }, 250);
        return;
      }
      if (custOtp.trim() !== '2468') {
        setErrorMsg('Invalid 4-digit OTP. Enter code 2468 sent to your WhatsApp.');
        return;
      }
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        onLogin({
          role: 'customer',
          name: 'Ananya Deshmukh',
          identifier: custPhone.trim(),
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
        });
      }, 250);
      return;
    }

    if (selectedRole === 'super_admin') {
      const idNorm = staffEmail.trim().toLowerCase();
      const validIds = ['hiral@kleancraft.in', '+91 98200 00001', '9820000001'];
      if (!validIds.includes(idNorm) || staffPassword !== 'HiralAdmin#26') {
        setErrorMsg('Invalid Super Admin email/mobile or password.');
        return;
      }
      if (enable2FA && twoFactorCode.trim() !== '814209') {
        setErrorMsg('Invalid 6-digit 2FA authenticator code.');
        return;
      }
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        onLogin({
          role: 'super_admin',
          name: 'Hiral Shah',
          identifier: staffEmail.trim(),
          twoFactorVerified: enable2FA,
          expiresAt: Date.now() + 12 * 60 * 60 * 1000,
        });
      }, 250);
      return;
    }

    if (selectedRole === 'ops_manager') {
      const idNorm = staffEmail.trim().toLowerCase();
      const validIds = ['ops@kleancraft.in', '+91 98200 00002', '9820000002'];
      if (!validIds.includes(idNorm) || staffPassword !== 'OpsMumbai#26') {
        setErrorMsg('Invalid Operations Manager credentials.');
        return;
      }
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        onLogin({
          role: 'ops_manager',
          name: 'Ritesh Kulkarni',
          identifier: staffEmail.trim(),
          expiresAt: Date.now() + 12 * 60 * 60 * 1000,
        });
      }, 250);
      return;
    }

    if (selectedRole === 'technician') {
      const enteredDigits = techMobile.replace(/\D/g, '').slice(-10);
      if (enteredDigits.length < 10) {
        setErrorMsg('Enter your 10-digit registered technician mobile number.');
        return;
      }
      const matchedTech = technicians.find(
        (t) => t.phone.replace(/\D/g, '').slice(-10) === enteredDigits
      );
      if (!matchedTech) {
        setErrorMsg('Mobile number is not registered to any active field technician.');
        return;
      }
      if (techPin.trim() !== matchedTech.pin) {
        setErrorMsg(`Incorrect 4-digit Staff PIN for ${matchedTech.name}.`);
        return;
      }
      setIsSubmitting(true);
      window.setTimeout(() => {
        setIsSubmitting(false);
        onLogin({
          role: 'technician',
          name: matchedTech.name,
          identifier: matchedTech.phone,
          technicianId: matchedTech.id,
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        });
      }, 250);
    }
  };

  const currentRoleMeta = ROLE_OPTIONS.find((r) => r.id === selectedRole) || ROLE_OPTIONS[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <PublicNavbar
        currentPath="/signin"
        session={session}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-14">
        {accessNotice && (
          <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3.5 flex items-center gap-3 text-sm text-amber-900">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{accessNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column: Role selection */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-medium text-teal-700">Role-Based Sign In</p>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 mt-2 text-balance">
                Select your KleanCraft account type
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-xl">
                Each role uses its own verification method and sees only the tools and records
                permitted for that role.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ROLE_OPTIONS.map((item) => {
                const Icon = item.icon;
                const active = selectedRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectRole(item.id)}
                    aria-pressed={active}
                    className={`text-left p-4 rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      active
                        ? 'bg-teal-50/30 border-teal-700 ring-1 ring-teal-700'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className={`w-5 h-5 ${active ? 'text-teal-700' : 'text-slate-500'}`} />
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          active ? 'text-teal-700' : 'text-slate-400'
                        }`}
                      >
                        {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{active ? 'Selected' : 'Select'}</span>
                      </span>
                    </div>
                    <h2 className="text-sm font-semibold text-slate-900 mt-3">{item.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">{item.mechanism}</p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.scopeSummary}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Active Authentication Form */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <div className="pb-5 border-b border-slate-100 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-teal-700">{currentRoleMeta.mechanism}</p>
                  <h2 className="text-xl font-display font-semibold text-slate-900 mt-1">
                    {currentRoleMeta.title} Sign In
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleFillSampleCredentials}
                  className="text-xs font-medium text-slate-600 hover:text-teal-700 underline underline-offset-4 whitespace-nowrap"
                >
                  Fill test credentials
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {selectedRole === 'customer' && (
                  <>
                    <div>
                      <label htmlFor="cust-phone" className="block text-sm font-medium text-slate-700">
                        Registered Mobile Number
                      </label>
                      <div className="mt-1.5 relative">
                        <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="cust-phone"
                          type="tel"
                          autoComplete="tel"
                          value={custPhone}
                          onChange={(e) => setCustPhone(e.target.value)}
                          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
                          placeholder="+91 98201 44310"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">
                        New customers receive an account automatically upon their first booking with 30-day session persistence.
                      </p>
                    </div>

                    {otpSent && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="cust-otp" className="block text-sm font-medium text-slate-700">
                            4-Digit SMS / WhatsApp OTP
                          </label>
                          <button
                            type="button"
                            onClick={() => setCustOtp('2468')}
                            className="text-xs font-mono text-teal-700 hover:underline tabular-nums"
                          >
                            Test OTP: 2468
                          </button>
                        </div>
                        <input
                          id="cust-otp"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={custOtp}
                          onChange={(e) => setCustOtp(e.target.value)}
                          className="w-full min-h-[46px] px-4 py-2.5 text-base font-mono tracking-[0.4em] text-center tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                          placeholder="••••"
                        />
                        <div className="flex justify-between text-xs text-slate-500 pt-1">
                          <span>OTP sent to {custPhone}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setErrorMsg('');
                              setCustOtp('');
                            }}
                            className="text-teal-700 font-medium hover:underline"
                          >
                            Resend OTP
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {(selectedRole === 'super_admin' || selectedRole === 'ops_manager') && (
                  <>
                    <div>
                      <label htmlFor="staff-email" className="block text-sm font-medium text-slate-700">
                        Email or Registered Mobile
                      </label>
                      <input
                        id="staff-email"
                        type="text"
                        autoComplete="username"
                        value={staffEmail}
                        onChange={(e) => setStaffEmail(e.target.value)}
                        placeholder={
                          selectedRole === 'super_admin'
                            ? 'hiral@kleancraft.in'
                            : 'ops@kleancraft.in'
                        }
                        className="mt-1.5 w-full min-h-[44px] px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                    <div>
                      <label htmlFor="staff-pwd" className="block text-sm font-medium text-slate-700">
                        Password
                      </label>
                      <div className="mt-1.5 relative">
                        <input
                          id="staff-pwd"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={staffPassword}
                          onChange={(e) => setStaffPassword(e.target.value)}
                          placeholder="Enter password"
                          className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-900 rounded"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {selectedRole === 'super_admin' && (
                      <div className="pt-1 space-y-3">
                        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enable2FA}
                            onChange={(e) => setEnable2FA(e.target.checked)}
                            className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                          />
                          <span>Require 2FA Verification (Recommended for Hiral)</span>
                        </label>
                        {enable2FA && (
                          <div>
                            <div className="flex items-center justify-between">
                              <label htmlFor="tfa-code" className="text-xs font-medium text-slate-600">
                                6-Digit Authenticator Code
                              </label>
                              <span className="text-xs font-mono text-teal-700 tabular-nums">
                                Test 2FA: 814209
                              </span>
                            </div>
                            <input
                              id="tfa-code"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={twoFactorCode}
                              onChange={(e) => setTwoFactorCode(e.target.value)}
                              placeholder="814209"
                              className="mt-1 w-full min-h-[42px] px-3.5 py-2 text-sm font-mono tracking-widest tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {selectedRole === 'ops_manager' && (
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                        Access Scope: Operations Managers can dispatch staff, reschedule bookings,
                        and monitor live job status. Financial exports, cash ledgers, and pricing
                        overrides remain restricted to Super Admin.
                      </div>
                    )}
                  </>
                )}

                {selectedRole === 'technician' && (
                  <>
                    <div>
                      <label htmlFor="tech-mobile" className="block text-sm font-medium text-slate-700">
                        Registered Mobile Number
                      </label>
                      <div className="mt-1.5 relative">
                        <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="tech-mobile"
                          type="tel"
                          value={techMobile}
                          onChange={(e) => setTechMobile(e.target.value)}
                          placeholder="+91 98204 51209"
                          className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {technicians.slice(0, 3).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setTechMobile(t.phone);
                              setErrorMsg('');
                            }}
                            className="text-[11px] font-mono text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded transition-colors"
                          >
                            {t.id} ({t.name.split(' ')[0]})
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="tech-pin" className="block text-sm font-medium text-slate-700">
                          4-Digit Staff PIN
                        </label>
                        <span className="text-xs text-slate-500">
                          Device-bound Staff ID session
                        </span>
                      </div>
                      <input
                        id="tech-pin"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={techPin}
                        onChange={(e) => setTechPin(e.target.value)}
                        placeholder="••••"
                        className="mt-1.5 w-full min-h-[46px] px-4 py-2.5 text-base font-mono tracking-[0.4em] text-center tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                  </>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[46px] flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:bg-slate-400 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {selectedRole === 'customer' && !otpSent
                          ? 'Send 4-Digit WhatsApp OTP'
                          : `Sign In to ${currentRoleMeta.title}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 text-center">
                New customer?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/book')}
                  className="font-medium text-teal-700 hover:underline"
                >
                  Start a booking directly
                </button>{' '}
                and your customer account will be created at checkout.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>KleanCraft Mumbai · Serving Mumbai Suburbs, South Mumbai, Thane &amp; Navi Mumbai</span>
          <span>GSTIN 27AABCK9482M1Z5 · Verified In-House Fleet</span>
        </div>
      </footer>
    </div>
  );
};
