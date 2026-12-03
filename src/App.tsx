import { useCallback, useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { AdminCommandCenter } from './components/admin/AdminCommandCenter';
import { GstInvoiceModal } from './components/common/GstInvoiceModal';
import { RoleLoginScreen } from './components/common/RoleLoginScreen';
import { CustomerPortal } from './components/customer/CustomerPortal';
import { PublicBookingPage } from './components/public/PublicBookingPage';
import { PublicHomepage } from './components/public/PublicHomepage';
import { PublicNavbar } from './components/public/PublicNavbar';
import { TechnicianApp } from './components/technician/TechnicianApp';
import {
  INITIAL_ADDONS,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_MUMBAI_ZONES,
  INITIAL_PRICING_CONFIG,
  INITIAL_SERVICES,
  INITIAL_TECHNICIANS,
} from './data/mockData';
import {
  AddOnItem,
  AuthSession,
  Booking,
  BookingStatus,
  CustomerRecord,
  LeadItem,
  MumbaiZone,
  PaymentCollectionMethod,
  PricingConfig,
  ServiceItem,
  Technician,
  UserRole,
} from './types';

const SESSION_STORAGE_KEY = 'kleancraft_auth_session_v1';

const ROLE_HOME_PATH: Record<UserRole, string> = {
  customer: '/portal',
  super_admin: '/admin',
  ops_manager: '/ops',
  technician: '/technician',
};

function normalizePath(rawPath: string): string {
  if (!rawPath || rawPath === '') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function loadPersistedSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed || !parsed.role || !parsed.identifier) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => loadPersistedSession());
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);

  // Shared reactive state synchronized across Public Booking, Customer, Super Admin, Ops Manager, and Field Technician
  const [zones, setZones] = useState<MumbaiZone[]>(INITIAL_MUMBAI_ZONES);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [addons, setAddons] = useState<AddOnItem[]>(INITIAL_ADDONS);
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(INITIAL_PRICING_CONFIG);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [technicians, setTechnicians] = useState<Technician[]>(INITIAL_TECHNICIANS);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [leads, setLeads] = useState<LeadItem[]>(INITIAL_LEADS);

  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string, hash?: string) => {
    const nextPath = normalizePath(path);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setCurrentPath(nextPath);

    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const persistSession = (nextSession: AuthSession | null) => {
    setSession(nextSession);
    try {
      if (nextSession) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleLoginSuccess = (newSession: AuthSession) => {
    persistSession(newSession);
    // Keep user on intended protected route if permitted, otherwise send to their role home
    const targetPath =
      currentPath === '/admin' && newSession.role === 'super_admin'
        ? '/admin'
        : currentPath === '/ops' &&
          (newSession.role === 'ops_manager' || newSession.role === 'super_admin')
        ? '/ops'
        : currentPath === '/technician' && newSession.role === 'technician'
        ? '/technician'
        : currentPath === '/portal' && newSession.role === 'customer'
        ? '/portal'
        : ROLE_HOME_PATH[newSession.role];
    navigate(targetPath);
  };

  const handleSignOut = () => {
    persistSession(null);
    navigate('/');
  };

  const handleBookService = (serviceId?: string) => {
    if (serviceId) {
      setPreselectedServiceId(serviceId);
    }
    navigate('/book');
  };

  // Customer actions
  const handleCreateBooking = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setZones((prev) =>
      prev.map((z) =>
        z.id === newBooking.zoneId
          ? { ...z, bookedSlotsToday: Math.min(z.dailyCapacity, z.bookedSlotsToday + 1) }
          : z
      )
    );
  };

  const handleCreateLead = (newLead: LeadItem) => {
    setLeads((prev) => [newLead, ...prev]);
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, rating, reviewPromptSent: rating >= 4 } : b
      )
    );
  };

  const handleSubscribePlan = (planName: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === 'CUST-01' ? { ...c, activeAmcPlan: planName } : c))
    );
  };

  // Admin & Ops actions
  const handleAssignTechnician = (bookingId: string, technicianId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          assignedTechnicianId: technicianId,
          status: b.status === 'Booked' ? 'Technician Assigned' : b.status,
        };
      })
    );
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === technicianId
          ? { ...t, activeWorkload: Math.min(t.maxDailyJobs, t.activeWorkload + 1) }
          : t
      )
    );
  };

  const handleRescheduleBooking = (bookingId: string, newDate: string, newSlot: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, scheduledDate: newDate, timeSlot: newSlot } : b
      )
    );
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
  };

  const handleUpdateService = (id: string, patch: Partial<ServiceItem>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleAddService = (service: ServiceItem) => {
    setServices((prev) => [service, ...prev]);
  };

  const handleUpdateAddon = (id: string, patch: Partial<AddOnItem>) => {
    setAddons((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleUpdateZone = (id: MumbaiZone['id'], patch: Partial<MumbaiZone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const handleUpdatePricingConfig = (patch: Partial<PricingConfig>) => {
    setPricingConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleTogglePoliceVerification = (techId: string) => {
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === techId
          ? {
              ...t,
              policeVerification:
                t.policeVerification === 'Verified' ? 'Pending' : 'Verified',
            }
          : t
      )
    );
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadItem['status']) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
  };

  const handleUpdateCustomerNote = (customerId: string, note: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, privateNotes: note } : c))
    );
  };

  const handleReconcileCash = (techId: string) => {
    setTechnicians((prev) =>
      prev.map((t) => (t.id === techId ? { ...t, cashInHand: 0 } : t))
    );
    setBookings((prev) =>
      prev.map((b) =>
        b.assignedTechnicianId === techId && b.paymentMethod === 'Cash'
          ? { ...b, cashDepositedToOffice: true }
          : b
      )
    );
  };

  // Technician App actions
  const handleTogglePunchIn = (techId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setTechnicians((prev) =>
      prev.map((t) =>
        t.id === techId
          ? {
              ...t,
              punchedInToday: !t.punchedInToday,
              punchInTime: !t.punchedInToday ? nowTime : undefined,
              punchInGps: !t.punchedInToday ? '19.1364° N, 72.8296° E' : undefined,
            }
          : t
      )
    );
  };

  const handleArriveAtLocation = (bookingId: string, gps: string) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              arrivedGps: gps,
              arrivedAt: nowTime,
              status: b.status === 'Technician Assigned' ? 'Out for Service' : b.status,
            }
          : b
      )
    );
  };

  const handleVerifyStartOtp = (bookingId: string, otpInput: string): boolean => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.startOtp !== otpInput) return false;

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, otpVerified: true, startedAt: nowTime, status: 'In Progress' }
          : b
      )
    );
    return true;
  };

  const handleToggleSopStep = (bookingId: string, stepId: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          sopChecklist: b.sopChecklist.map((s) =>
            s.id === stepId ? { ...s, completed: !s.completed } : s
          ),
        };
      })
    );
  };

  const handleCaptureProof = (bookingId: string, type: 'before' | 'after', url: string) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          proofPhotos: {
            ...b.proofPhotos,
            beforeUrl: type === 'before' ? url : b.proofPhotos.beforeUrl,
            afterUrl: type === 'after' ? url : b.proofPhotos.afterUrl,
            capturedAt: nowTime,
            gpsTag: b.arrivedGps || '19.1364° N, 72.8296° E',
          },
        };
      })
    );
  };

  const handleCompleteJob = (bookingId: string, paymentMethod?: PaymentCollectionMethod) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Completed',
              completedAt: nowTime,
              paymentStatus: 'Paid',
              paymentMethod: paymentMethod || b.paymentMethod,
              cashDepositedToOffice: paymentMethod === 'Cash' ? false : b.cashDepositedToOffice,
            }
          : b
      )
    );

    if (target.assignedTechnicianId) {
      setTechnicians((prev) =>
        prev.map((t) => {
          if (t.id !== target.assignedTechnicianId) return t;
          return {
            ...t,
            completedJobsMonth: t.completedJobsMonth + 1,
            cashInHand:
              paymentMethod === 'Cash' ? t.cashInHand + target.totalAmount : t.cashInHand,
          };
        })
      );
    }
  };

  const primaryCustomer = customers.find((c) => c.id === 'CUST-01');
  const activeTechnician =
    technicians.find((t) => t.id === session?.technicianId) || technicians[0];

  const renderForbiddenScreen = (requiredTitle: string) => (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar
        currentPath={currentPath}
        session={session}
        onNavigate={navigate}
        onSignOut={handleSignOut}
      />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-display font-bold text-slate-900">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your current session ({session?.name}) does not have permission to open{' '}
            <span className="font-semibold text-slate-900">{requiredTitle}</span>.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {session && (
              <button
                type="button"
                onClick={() => navigate(ROLE_HOME_PATH[session.role])}
                className="flex-1 min-h-[42px] px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Go to My Portal
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 min-h-[42px] px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Public Home
            </button>
          </div>
        </div>
      </main>
    </div>
  );

  const renderRoute = () => {
    // Public Homepage (default root landing experience)
    if (currentPath === '/' || currentPath === '/services') {
      return (
        <PublicHomepage
          services={services}
          session={session}
          onNavigate={navigate}
          onBookService={handleBookService}
          onSignOut={handleSignOut}
        />
      );
    }

    // Public Booking Engine Route
    if (currentPath === '/book') {
      return (
        <PublicBookingPage
          session={session}
          zones={zones}
          services={services}
          addons={addons}
          pricingConfig={pricingConfig}
          preselectedServiceId={preselectedServiceId}
          onNavigate={navigate}
          onCreateBooking={handleCreateBooking}
          onAutoCreateCustomerSession={(custSession) => persistSession(custSession)}
          onCreateLead={handleCreateLead}
          onSignOut={handleSignOut}
        />
      );
    }

    // Dedicated Role-Based Sign In Page
    if (currentPath === '/signin') {
      return (
        <RoleLoginScreen
          technicians={technicians}
          session={session}
          onLogin={handleLoginSuccess}
          onNavigate={navigate}
          onSignOut={handleSignOut}
        />
      );
    }

    // Protected Route: Customer Portal
    if (currentPath === '/portal') {
      if (!session) {
        return (
          <RoleLoginScreen
            technicians={technicians}
            initialRole="customer"
            accessNotice="Sign in with your registered mobile number and 4-digit OTP to view your bookings and GST invoices."
            session={null}
            onLogin={handleLoginSuccess}
            onNavigate={navigate}
            onSignOut={handleSignOut}
          />
        );
      }
      if (session.role !== 'customer') {
        return renderForbiddenScreen('Customer Portal');
      }
      return (
        <CustomerPortal
          session={session}
          zones={zones}
          services={services}
          addons={addons}
          pricingConfig={pricingConfig}
          bookings={bookings}
          technicians={technicians}
          activeAmcPlan={primaryCustomer?.activeAmcPlan}
          onCreateBooking={handleCreateBooking}
          onCreateLead={handleCreateLead}
          onViewInvoice={(b) => setInvoiceBooking(b)}
          onRateBooking={handleRateBooking}
          onSubscribePlan={handleSubscribePlan}
          onGoHome={() => navigate('/')}
          onSignOut={handleSignOut}
        />
      );
    }

    // Protected Route: Super Admin Command Center
    if (currentPath === '/admin') {
      if (!session) {
        return (
          <RoleLoginScreen
            technicians={technicians}
            initialRole="super_admin"
            accessNotice="Super Admin authentication is required to access Hiral’s Control Panel."
            session={null}
            onLogin={handleLoginSuccess}
            onNavigate={navigate}
            onSignOut={handleSignOut}
          />
        );
      }
      if (session.role !== 'super_admin') {
        return renderForbiddenScreen('Super Admin Command Center');
      }
      return (
        <AdminCommandCenter
          session={session}
          bookings={bookings}
          zones={zones}
          services={services}
          addons={addons}
          pricingConfig={pricingConfig}
          technicians={technicians}
          customers={customers}
          leads={leads}
          onAssignTechnician={handleAssignTechnician}
          onRescheduleBooking={handleRescheduleBooking}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onUpdateService={handleUpdateService}
          onAddService={handleAddService}
          onUpdateAddon={handleUpdateAddon}
          onUpdateZone={handleUpdateZone}
          onUpdatePricingConfig={handleUpdatePricingConfig}
          onTogglePoliceVerification={handleTogglePoliceVerification}
          onUpdateLeadStatus={handleUpdateLeadStatus}
          onUpdateCustomerNote={handleUpdateCustomerNote}
          onReconcileCash={handleReconcileCash}
          onViewInvoice={(b) => setInvoiceBooking(b)}
          onSignOut={handleSignOut}
        />
      );
    }

    // Protected Route: Operations Manager Console
    if (currentPath === '/ops') {
      if (!session) {
        return (
          <RoleLoginScreen
            technicians={technicians}
            initialRole="ops_manager"
            accessNotice="Operations Manager sign-in is required to access the live dispatch console."
            session={null}
            onLogin={handleLoginSuccess}
            onNavigate={navigate}
            onSignOut={handleSignOut}
          />
        );
      }
      if (session.role !== 'ops_manager' && session.role !== 'super_admin') {
        return renderForbiddenScreen('Operations Manager Console');
      }
      return (
        <AdminCommandCenter
          session={session}
          bookings={bookings}
          zones={zones}
          services={services}
          addons={addons}
          pricingConfig={pricingConfig}
          technicians={technicians}
          customers={customers}
          leads={leads}
          onAssignTechnician={handleAssignTechnician}
          onRescheduleBooking={handleRescheduleBooking}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onUpdateService={handleUpdateService}
          onAddService={handleAddService}
          onUpdateAddon={handleUpdateAddon}
          onUpdateZone={handleUpdateZone}
          onUpdatePricingConfig={handleUpdatePricingConfig}
          onTogglePoliceVerification={handleTogglePoliceVerification}
          onUpdateLeadStatus={handleUpdateLeadStatus}
          onUpdateCustomerNote={handleUpdateCustomerNote}
          onReconcileCash={handleReconcileCash}
          onViewInvoice={(b) => setInvoiceBooking(b)}
          onSignOut={handleSignOut}
        />
      );
    }

    // Protected Route: Field Technician App
    if (currentPath === '/technician') {
      if (!session) {
        return (
          <RoleLoginScreen
            technicians={technicians}
            initialRole="technician"
            accessNotice="Verify your registered mobile number and 4-digit Staff PIN to view your assigned jobs."
            session={null}
            onLogin={handleLoginSuccess}
            onNavigate={navigate}
            onSignOut={handleSignOut}
          />
        );
      }
      if (session.role !== 'technician') {
        return renderForbiddenScreen('Field Technician App');
      }
      return (
        <TechnicianApp
          session={session}
          technician={activeTechnician}
          bookings={bookings}
          onTogglePunchIn={handleTogglePunchIn}
          onArriveAtLocation={handleArriveAtLocation}
          onVerifyStartOtp={handleVerifyStartOtp}
          onToggleSopStep={handleToggleSopStep}
          onCaptureProof={handleCaptureProof}
          onCompleteJob={handleCompleteJob}
          onSignOut={handleSignOut}
        />
      );
    }

    // Fallback: Unknown routes render Public Homepage
    return (
      <PublicHomepage
        services={services}
        session={session}
        onNavigate={navigate}
        onBookService={handleBookService}
        onSignOut={handleSignOut}
      />
    );
  };

  return (
    <>
      {renderRoute()}
      <GstInvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />
    </>
  );
}
