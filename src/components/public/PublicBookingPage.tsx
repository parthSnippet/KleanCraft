import React from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  AddOnItem,
  AuthSession,
  Booking,
  LeadItem,
  MumbaiZone,
  PricingConfig,
  ServiceItem,
} from '../../types';
import { BookingEngine } from '../customer/BookingEngine';
import { PublicNavbar } from './PublicNavbar';

interface PublicBookingPageProps {
  session: AuthSession | null;
  zones: MumbaiZone[];
  services: ServiceItem[];
  addons: AddOnItem[];
  pricingConfig: PricingConfig;
  preselectedServiceId?: string | null;
  onNavigate: (path: string, hash?: string) => void;
  onCreateBooking: (booking: Booking) => void;
  onAutoCreateCustomerSession: (session: AuthSession) => void;
  onCreateLead: (lead: LeadItem) => void;
  onSignOut: () => void;
}

export const PublicBookingPage: React.FC<PublicBookingPageProps> = ({
  session,
  zones,
  services,
  addons,
  pricingConfig,
  preselectedServiceId,
  onNavigate,
  onCreateBooking,
  onAutoCreateCustomerSession,
  onCreateLead,
  onSignOut,
}) => {
  const isAuthenticatedCustomer = session?.role === 'customer';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar
        currentPath="/book"
        session={session}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          {!isAuthenticatedCustomer && (
            <button
              type="button"
              onClick={() => onNavigate('/signin')}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Already have an account? Sign In
            </button>
          )}
        </div>

        <BookingEngine
          zones={zones}
          services={services}
          addons={addons}
          pricingConfig={pricingConfig}
          customerName={isAuthenticatedCustomer ? session.name : ''}
          customerPhone={isAuthenticatedCustomer ? session.identifier : ''}
          isAuthenticatedCustomer={isAuthenticatedCustomer}
          preselectedServiceId={preselectedServiceId}
          onCreateBooking={onCreateBooking}
          onAutoCreateCustomerSession={onAutoCreateCustomerSession}
          onCreateLead={onCreateLead}
          onGoToBookings={() => onNavigate('/portal')}
        />
      </main>
    </div>
  );
};
