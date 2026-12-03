import React, { useState } from 'react';
import {
  IndianRupee,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  SlidersHorizontal,
  Users,
  UserSquare2,
  X,
} from 'lucide-react';
import {
  AddOnItem,
  AuthSession,
  Booking,
  BookingStatus,
  CustomerRecord,
  LeadItem,
  MumbaiZone,
  PricingConfig,
  ServiceItem,
  Technician,
} from '../../types';
import { CrmLeadPipeline } from './CrmLeadPipeline';
import { DispatchBoard } from './DispatchBoard';
import { FinanceGstLedger } from './FinanceGstLedger';
import { FleetHRManager } from './FleetHRManager';
import { ServicesPricingManager } from './ServicesPricingManager';

interface AdminCommandCenterProps {
  session: AuthSession;
  bookings: Booking[];
  zones: MumbaiZone[];
  services: ServiceItem[];
  addons: AddOnItem[];
  pricingConfig: PricingConfig;
  technicians: Technician[];
  customers: CustomerRecord[];
  leads: LeadItem[];
  onAssignTechnician: (bookingId: string, technicianId: string) => void;
  onRescheduleBooking: (bookingId: string, newDate: string, newSlot: string) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onUpdateService: (id: string, patch: Partial<ServiceItem>) => void;
  onAddService: (service: ServiceItem) => void;
  onUpdateAddon: (id: string, patch: Partial<AddOnItem>) => void;
  onUpdateZone: (id: MumbaiZone['id'], patch: Partial<MumbaiZone>) => void;
  onUpdatePricingConfig: (patch: Partial<PricingConfig>) => void;
  onTogglePoliceVerification: (techId: string) => void;
  onUpdateLeadStatus: (leadId: string, status: LeadItem['status']) => void;
  onUpdateCustomerNote: (customerId: string, note: string) => void;
  onReconcileCash: (techId: string) => void;
  onViewInvoice: (booking: Booking) => void;
  onSignOut: () => void;
}

type AdminSection = 'dispatch' | 'pricing' | 'fleet' | 'crm' | 'finance';

export const AdminCommandCenter: React.FC<AdminCommandCenterProps> = ({
  session,
  bookings,
  zones,
  services,
  addons,
  pricingConfig,
  technicians,
  customers,
  leads,
  onAssignTechnician,
  onRescheduleBooking,
  onUpdateBookingStatus,
  onUpdateService,
  onAddService,
  onUpdateAddon,
  onUpdateZone,
  onUpdatePricingConfig,
  onTogglePoliceVerification,
  onUpdateLeadStatus,
  onUpdateCustomerNote,
  onReconcileCash,
  onViewInvoice,
  onSignOut,
}) => {
  const isSuperAdmin = session.role === 'super_admin';
  const [activeSection, setActiveSection] = useState<AdminSection>('dispatch');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    restricted?: boolean;
  }[] = [
    { id: 'dispatch', label: 'Live Dispatch Board', icon: LayoutGrid },
    { id: 'fleet', label: 'Fleet & Attendance', icon: Users },
    { id: 'crm', label: 'CRM & Lead Pipeline', icon: UserSquare2 },
    {
      id: 'pricing',
      label: 'Services & Pricing',
      icon: SlidersHorizontal,
      restricted: !isSuperAdmin,
    },
    {
      id: 'finance',
      label: 'Finance & GST Ledger',
      icon: IndianRupee,
      restricted: !isSuperAdmin,
    },
  ];

  const sectionTitle = navItems.find((i) => i.id === activeSection)?.label || 'Live Dispatch Board';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar (260px) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 border-b border-slate-200">
            <p className="text-base font-display font-bold text-slate-900">KleanCraft Mumbai</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {isSuperAdmin ? 'Hiral’s Control Panel' : 'Operations Command Center'}
            </p>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.restricted}
                  onClick={() => {
                    if (!item.restricted) setActiveSection(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    item.restricted
                      ? 'text-slate-400 cursor-not-allowed'
                      : isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.restricted && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-slate-900">{session.name}</p>
            <p className="text-slate-500 mt-0.5">
              {isSuperAdmin
                ? 'Super Admin · Full Access'
                : 'Operations Manager · Finance Restricted'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-full bg-white h-full flex flex-col justify-between p-4 z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <span className="text-base font-display font-bold text-slate-900">
                  KleanCraft Mumbai
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={item.restricted}
                      onClick={() => {
                        if (!item.restricted) {
                          setActiveSection(item.id);
                          setMobileMenuOpen(false);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg ${
                        item.restricted
                          ? 'text-slate-400 cursor-not-allowed'
                          : isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.restricted && <Lock className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-lg"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>{isSuperAdmin ? 'Super Admin' : 'Operations'}</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">{sectionTitle}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="lg:hidden px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg whitespace-nowrap shrink-0"
          >
            Sign Out
          </button>
          <span className="hidden lg:inline-block text-xs text-slate-500 whitespace-nowrap">
            {isSuperAdmin
              ? '2FA Active · Full Financial & Pricing Privileges'
              : 'RBAC Active · Financial Exports Restricted'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dispatch' && (
            <DispatchBoard
              bookings={bookings}
              zones={zones}
              technicians={technicians}
              onAssignTechnician={onAssignTechnician}
              onRescheduleBooking={onRescheduleBooking}
              onUpdateStatus={onUpdateBookingStatus}
            />
          )}

          {activeSection === 'fleet' && (
            <FleetHRManager
              technicians={technicians}
              zones={zones}
              isSuperAdmin={isSuperAdmin}
              onTogglePoliceVerification={onTogglePoliceVerification}
            />
          )}

          {activeSection === 'crm' && (
            <CrmLeadPipeline
              leads={leads}
              customers={customers}
              isSuperAdmin={isSuperAdmin}
              onUpdateLeadStatus={onUpdateLeadStatus}
              onUpdateCustomerNote={onUpdateCustomerNote}
            />
          )}

          {activeSection === 'pricing' && isSuperAdmin && (
            <ServicesPricingManager
              services={services}
              addons={addons}
              zones={zones}
              pricingConfig={pricingConfig}
              onUpdateService={onUpdateService}
              onAddService={onAddService}
              onUpdateAddon={onUpdateAddon}
              onUpdateZone={onUpdateZone}
              onUpdatePricingConfig={onUpdatePricingConfig}
            />
          )}

          {activeSection === 'finance' && isSuperAdmin && (
            <FinanceGstLedger
              bookings={bookings}
              technicians={technicians}
              onReconcileCash={onReconcileCash}
              onViewInvoice={onViewInvoice}
            />
          )}
        </main>
      </div>
    </div>
  );
};
