import React, { useState } from 'react';
import { CalendarCheck2, Home, Layers, LogOut } from 'lucide-react';
import {
  AddOnItem,
  AuthSession,
  Booking,
  LeadItem,
  MumbaiZone,
  PricingConfig,
  ServiceItem,
  Technician,
} from '../../types';
import { BookingEngine } from './BookingEngine';
import { CarePlans } from './CarePlans';
import { CustomerBookings } from './CustomerBookings';

interface CustomerPortalProps {
  session: AuthSession;
  zones: MumbaiZone[];
  services: ServiceItem[];
  addons: AddOnItem[];
  pricingConfig: PricingConfig;
  bookings: Booking[];
  technicians: Technician[];
  activeAmcPlan?: string;
  onCreateBooking: (booking: Booking) => void;
  onCreateLead: (lead: LeadItem) => void;
  onViewInvoice: (booking: Booking) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
  onSubscribePlan: (planName: string) => void;
  onGoHome?: () => void;
  onSignOut: () => void;
}

type CustomerTab = 'book' | 'bookings' | 'plans';

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  session,
  zones,
  services,
  addons,
  pricingConfig,
  bookings,
  technicians,
  activeAmcPlan,
  onCreateBooking,
  onCreateLead,
  onViewInvoice,
  onRateBooking,
  onSubscribePlan,
  onGoHome,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<CustomerTab>('book');
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);

  const customerBookings = bookings.filter(
    (b) => b.customerId === 'CUST-01' || b.customerName === session.name
  );

  const handleBookAgain = (serviceId: string) => {
    setPreselectedServiceId(serviceId);
    setActiveTab('book');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-16 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            KleanCraft Mumbai
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('book')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'book'
                  ? 'text-slate-900 underline underline-offset-8 decoration-teal-700 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              Book Service
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'bookings'
                  ? 'text-slate-900 underline underline-offset-8 decoration-teal-700 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              My Bookings ({customerBookings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plans')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'plans'
                  ? 'text-slate-900 underline underline-offset-8 decoration-teal-700 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              Care Plans
            </button>
            <a
              href="#commercial-estimator"
              onClick={() => setActiveTab('book')}
              className="whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors"
            >
              Office Cleaning
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {onGoHome && (
              <button
                type="button"
                onClick={onGoHome}
                className="hidden sm:inline-flex px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Public Home
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'book' && (
          <BookingEngine
            zones={zones}
            services={services}
            addons={addons}
            pricingConfig={pricingConfig}
            customerName={session.name}
            customerPhone={session.identifier}
            preselectedServiceId={preselectedServiceId}
            onCreateBooking={onCreateBooking}
            onCreateLead={onCreateLead}
            onGoToBookings={() => setActiveTab('bookings')}
          />
        )}

        {activeTab === 'bookings' && (
          <CustomerBookings
            bookings={customerBookings}
            technicians={technicians}
            onViewInvoice={onViewInvoice}
            onBookAgain={handleBookAgain}
            onRateBooking={onRateBooking}
          />
        )}

        {activeTab === 'plans' && (
          <CarePlans activePlanName={activeAmcPlan} onSubscribePlan={onSubscribePlan} />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (under 15% sticky height cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-3 h-14"
        aria-label="Mobile customer navigation"
      >
        <button
          type="button"
          onClick={() => setActiveTab('book')}
          className={`flex flex-col items-center justify-center text-[11px] font-medium ${
            activeTab === 'book' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Home className="w-4 h-4 mb-0.5" />
          <span>Book</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`flex flex-col items-center justify-center text-[11px] font-medium ${
            activeTab === 'bookings' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <CalendarCheck2 className="w-4 h-4 mb-0.5" />
          <span>Bookings</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('plans')}
          className={`flex flex-col items-center justify-center text-[11px] font-medium ${
            activeTab === 'plans' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Layers className="w-4 h-4 mb-0.5" />
          <span>Care Plans</span>
        </button>
      </nav>
    </div>
  );
};
