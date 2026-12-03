import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  Clock,
  MapPin,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { IMAGE_ASSETS, TIME_SLOTS, TODAY_DATE } from '../../data/mockData';
import {
  AddOnItem,
  AuthSession,
  Booking,
  LeadItem,
  MumbaiZone,
  MumbaiZoneId,
  PaymentMode,
  PricingConfig,
  ServiceCategory,
  ServiceItem,
} from '../../types';
import { calculateGstSplit, formatInr, generateStartOtp } from '../../utils/formatters';
import { ImgWithFallback } from '../common/ImgWithFallback';

interface BookingEngineProps {
  zones: MumbaiZone[];
  services: ServiceItem[];
  addons: AddOnItem[];
  pricingConfig: PricingConfig;
  customerName: string;
  customerPhone: string;
  isAuthenticatedCustomer?: boolean;
  preselectedServiceId?: string | null;
  onCreateBooking: (booking: Booking) => void;
  onAutoCreateCustomerSession?: (session: AuthSession) => void;
  onCreateLead: (lead: LeadItem) => void;
  onGoToBookings: () => void;
}

const CATEGORY_TABS: { id: 'all' | ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'home_deep', label: 'Home Deep Cleaning' },
  { id: 'sofa_mattress', label: 'Sofa & Mattress' },
  { id: 'car_bike', label: 'Car & Bike Spa' },
];

export const BookingEngine: React.FC<BookingEngineProps> = ({
  zones,
  services,
  addons,
  pricingConfig,
  customerName,
  customerPhone,
  isAuthenticatedCustomer = true,
  preselectedServiceId,
  onCreateBooking,
  onAutoCreateCustomerSession,
  onCreateLead,
  onGoToBookings,
}) => {
  // Zone & Serviceability State
  const [selectedZoneId, setSelectedZoneId] = useState<MumbaiZoneId>('andheri_west');
  const [pincodeInput, setPincodeInput] = useState('400053');
  const [pincodeCheckMsg, setPincodeCheckMsg] = useState<string>(
    'Available in Andheri & Jogeshwari · Free visit'
  );

  // Catalog & Cart State
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');
  const visibleServices = useMemo(() => services.filter((s) => s.visible), [services]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    preselectedServiceId || visibleServices[1]?.id || visibleServices[0]?.id || ''
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  useEffect(() => {
    if (preselectedServiceId) {
      setSelectedServiceId(preselectedServiceId);
      setConfirmedBooking(null);
    }
  }, [preselectedServiceId]);

  // Guest / Customer Verification State during checkout
  const [guestName, setGuestName] = useState(customerName || '');
  const [guestPhone, setGuestPhone] = useState(customerPhone || '');
  const [guestOtpSent, setGuestOtpSent] = useState(false);
  const [guestOtpInput, setGuestOtpInput] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  // Slot & Checkout State
  const [scheduledDate, setScheduledDate] = useState(TODAY_DATE);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [addressLine, setAddressLine] = useState('');
  const [societyNote, setSocietyNote] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Pay Online (UPI/Card)');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // B2B Commercial Calculator State
  const [commercialSqFt, setCommercialSqFt] = useState(2400);
  const [b2bCompany, setB2bCompany] = useState('');
  const [b2bPhone, setB2bPhone] = useState(customerPhone || '');
  const [b2bSubmitted, setB2bSubmitted] = useState(false);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || zones[0],
    [zones, selectedZoneId]
  );

  const selectedService = useMemo(
    () => visibleServices.find((s) => s.id === selectedServiceId) || visibleServices[0],
    [visibleServices, selectedServiceId]
  );

  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return visibleServices;
    return visibleServices.filter((s) => s.category === activeCategory);
  }, [visibleServices, activeCategory]);

  const handlePincodeLookup = () => {
    const clean = pincodeInput.trim();
    const matchedZone = zones.find((z) => z.pincodes.includes(clean));
    if (matchedZone) {
      setSelectedZoneId(matchedZone.id);
      setPincodeCheckMsg(
        `Available in ${matchedZone.name} · ${
          matchedZone.travelFee === 0
            ? 'Free visit'
            : `Visit fee ${formatInr(matchedZone.travelFee)}`
        }`
      );
    } else {
      setPincodeCheckMsg(
        `Pin code ${clean} is outside Mumbai Express zones. Pick your nearest area from the list.`
      );
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  // Price computation including dynamic surge & zone fee
  const pricingSummary = useMemo(() => {
    if (!selectedService) {
      return { subtotal: 0, surgeAndTravel: 0, cgst: 0, sgst: 0, total: 0 };
    }
    const chosenAddons = addons.filter((a) => selectedAddonIds.includes(a.id) && a.visible);
    const addonTotal = chosenAddons.reduce((sum, a) => sum + a.price, 0);
    const subtotal = selectedService.basePrice + addonTotal;

    const totalSurgePercent =
      (selectedZone?.surgePercent || 0) +
      (pricingConfig.weekendSurgeEnabled ? pricingConfig.weekendSurgePercent : 0) +
      (pricingConfig.festivePricingEnabled ? pricingConfig.festiveSurgePercent : 0);

    const surgeAmount = Math.round((subtotal * totalSurgePercent) / 100);
    const surgeAndTravel = (selectedZone?.travelFee || 0) + surgeAmount;
    const { cgst, sgst, total } = calculateGstSplit(
      subtotal + surgeAndTravel,
      pricingConfig.gstRatePercent
    );

    return { subtotal, surgeAndTravel, totalSurgePercent, cgst, sgst, total };
  }, [selectedService, addons, selectedAddonIds, selectedZone, pricingConfig]);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    if (!selectedService) return;
    if (!addressLine.trim()) {
      setCheckoutError('Please enter your flat, building, and street address.');
      return;
    }

    let finalName = customerName;
    let finalPhone = customerPhone;

    if (!isAuthenticatedCustomer) {
      const digits = guestPhone.replace(/\D/g, '');
      if (!guestName.trim()) {
        setCheckoutError('Enter your full name to confirm your booking.');
        return;
      }
      if (digits.length < 10) {
        setCheckoutError('Enter a valid 10-digit mobile number for OTP verification.');
        return;
      }
      if (!guestOtpSent) {
        setGuestOtpSent(true);
        return;
      }
      if (guestOtpInput.trim() !== '2468') {
        setCheckoutError('Enter the 4-digit OTP (2468) sent to your mobile.');
        return;
      }
      finalName = guestName.trim();
      finalPhone = guestPhone.trim();
    }

    const chosenAddons = addons.filter((a) => selectedAddonIds.includes(a.id) && a.visible);
    const bookingNum = Math.floor(26050 + Math.random() * 900);
    const newBooking: Booking = {
      id: `KC-${bookingNum}`,
      customerId: 'CUST-01',
      customerName: finalName,
      customerPhone: finalPhone,
      zoneId: selectedZone.id,
      locality: selectedZone.localities[0],
      pincode: pincodeInput || selectedZone.pincodes[0],
      addressLine: addressLine.trim(),
      societyNote: societyNote.trim() || undefined,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      addonIds: chosenAddons.map((a) => a.id),
      addonNames: chosenAddons.map((a) => a.name),
      scheduledDate,
      timeSlot,
      status: 'Booked',
      startOtp: generateStartOtp(),
      otpVerified: false,
      sopChecklist: selectedService.sopSteps.map((step, idx) => ({
        id: `s-${idx + 1}`,
        label: step,
        completed: false,
      })),
      proofPhotos: {},
      subtotal: pricingSummary.subtotal,
      travelAndSurgeFee: pricingSummary.surgeAndTravel,
      cgst: pricingSummary.cgst,
      sgst: pricingSummary.sgst,
      totalAmount: pricingSummary.total,
      paymentMode,
      paymentMethod: paymentMode.includes('Online') ? 'Online UPI' : undefined,
      paymentStatus: paymentMode.includes('Online') ? 'Paid' : 'Pending',
      invoiceNumber: `INV-MUM-${bookingNum}`,
    };

    onCreateBooking(newBooking);
    if (!isAuthenticatedCustomer && onAutoCreateCustomerSession) {
      onAutoCreateCustomerSession({
        role: 'customer',
        name: finalName,
        identifier: finalPhone,
        expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      });
    }
    setConfirmedBooking(newBooking);
  };

  const handleCommercialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!b2bCompany.trim()) return;
    onCreateLead({
      id: `LEAD-${Math.floor(910 + Math.random() * 80)}`,
      type: 'Commercial >5,000 sq.ft.',
      contactName: b2bCompany.trim(),
      phone: b2bPhone.trim() || customerPhone,
      locality: `${selectedZone.localities[0]} (${selectedZone.pincodes[0]})`,
      estimatedValue: commercialSqFt * pricingConfig.commercialRatePerSqFt,
      details: `${commercialSqFt.toLocaleString('en-IN')} sq.ft. office/commercial deep cleaning inquiry.`,
      createdAt: 'Just now',
      status: 'New',
    });
    setB2bSubmitted(true);
  };

  const remainingCapacity = Math.max(0, selectedZone.dailyCapacity - selectedZone.bookedSlotsToday);

  return (
    <div className="space-y-10">
      {/* Compact Booking Header & Area Availability Check */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-teal-700">
                Quick Booking · Police-Verified Cleaners Across Mumbai
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
                Check your Mumbai area &amp; book in under a minute
              </h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-xl">
                Confirm slot availability in your locality, see transparent prices with taxes
                included, and get a 4-digit safety code before work begins.
              </p>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label htmlFor="zone-select" className="block text-xs font-medium text-slate-700 mb-1">
                    Your Mumbai Area
                  </label>
                  <select
                    id="zone-select"
                    value={selectedZoneId}
                    onChange={(e) => {
                      const nextId = e.target.value as MumbaiZoneId;
                      setSelectedZoneId(nextId);
                      const z = zones.find((item) => item.id === nextId);
                      if (z) {
                        setPincodeInput(z.pincodes[0]);
                        setPincodeCheckMsg(
                          `Available in ${z.name} · ${
                            z.travelFee === 0
                              ? 'Free visit'
                              : `Visit fee ${formatInr(z.travelFee)}`
                          }`
                        );
                      }
                    }}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="pincode-input" className="block text-xs font-medium text-slate-700 mb-1">
                    Pin Code
                  </label>
                  <input
                    id="pincode-input"
                    type="text"
                    maxLength={6}
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    placeholder="400053"
                  />
                </div>

                <div className="sm:col-span-3 flex items-end">
                  <button
                    type="button"
                    onClick={handlePincodeLookup}
                    className="w-full min-h-[42px] px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Check Area
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  {pincodeCheckMsg}
                </span>
                <span className="font-mono tabular-nums text-emerald-700 font-medium">
                  {remainingCapacity} of {selectedZone.dailyCapacity} slots left today
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200">
            <div className="h-48 lg:h-full min-h-[210px] overflow-hidden">
              <ImgWithFallback
                src={IMAGE_ASSETS.heroLivingRoom}
                alt="Spotless sunlit Mumbai apartment living room after deep cleaning"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-900 text-white">
              <p className="text-xs font-semibold text-teal-300">Safe &amp; Verified Service</p>
              <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">
                Share your 4-digit start code only when our cleaner arrives, and inspect Before
                &amp; After photos upon completion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Booking Engine: Catalog + Checkout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 columns: Service Catalog & Add-ons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-slate-900">
                1. Pick a Service &amp; Optional Extras
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Every clean follows a room-by-room quality checklist—we bring all machines and supplies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeCategory === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredServices.map((srv) => {
              const isSelected = srv.id === selectedService?.id;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedServiceId(srv.id);
                    setConfirmedBooking(null);
                  }}
                  className={`text-left bg-white rounded-xl border overflow-hidden transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-teal-700 ring-1 ring-teal-700'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="h-36 w-full overflow-hidden bg-slate-100">
                      <ImgWithFallback
                        src={srv.image}
                        alt={srv.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span>{srv.unitLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{srv.durationMins} mins</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 mt-1">{srv.name}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                        {srv.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                      {formatInr(srv.basePrice)}
                    </span>
                    <span
                      className={`text-xs font-medium flex items-center gap-1 ${
                        isSelected ? 'text-teal-700' : 'text-slate-600'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Selected
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Select
                        </>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Add-ons */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-900">Optional Add-On Treatments</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Combine appliance or balcony treatments with zero extra visit charges.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {addons
                .filter((a) => a.visible)
                .map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-center justify-between gap-3 p-3 rounded-lg border text-left transition-colors ${
                        checked
                          ? 'bg-teal-50/50 border-teal-700 text-slate-900'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-900 truncate">{addon.name}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          +{addon.durationMins} mins
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                        {formatInr(addon.price)}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right 5 columns: Smart Slot & Checkout Engine */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sticky top-20">
          {confirmedBooking ? (
            <div className="space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <p className="text-xs font-medium text-emerald-700">Booking Confirmed · WhatsApp Sent</p>
                <h3 className="text-xl font-display font-bold text-slate-900 mt-1">
                  Booking ID {confirmedBooking.id}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  {confirmedBooking.serviceName} · {confirmedBooking.scheduledDate} (
                  {confirmedBooking.timeSlot})
                </p>
              </div>

              <div className="bg-slate-900 text-white rounded-xl p-5 text-center">
                <p className="text-xs text-slate-300">Your 4-Digit Job Start OTP</p>
                <p className="text-3xl font-mono font-bold tracking-[0.35em] mt-2 tabular-nums">
                  {confirmedBooking.startOtp}
                </p>
                <p className="text-xs text-slate-300 mt-2">
                  Share this code only when your KleanCraft technician arrives at your door.
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Location</span>
                  <span className="font-medium text-slate-900">{confirmedBooking.locality}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Mode</span>
                  <span className="font-medium text-slate-900">{confirmedBooking.paymentMode}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total (incl. 18% GST)</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatInr(confirmedBooking.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Book Another
                </button>
                <button
                  type="button"
                  onClick={onGoToBookings}
                  className="px-4 py-2.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                >
                  Track Live Status
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmBooking} className="space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="text-lg font-display font-semibold text-slate-900">
                  2. Schedule &amp; Checkout
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedService?.name} · {selectedZone.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="book-date" className="block text-xs font-medium text-slate-700 mb-1">
                    Service Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="book-date"
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="book-slot" className="block text-xs font-medium text-slate-700 mb-1">
                    Arrival Window
                  </label>
                  <div className="relative">
                    <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      id="book-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full pl-8 pr-2 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="book-address" className="block text-xs font-medium text-slate-700 mb-1">
                  Flat / Tower / Society Address
                </label>
                <input
                  id="book-address"
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  placeholder="Flat 1104, Oberoi Springs, Andheri West"
                />
              </div>

              <div>
                <label htmlFor="book-note" className="block text-xs font-medium text-slate-700 mb-1">
                  Society Gate Pass / Parking Note (Optional)
                </label>
                <input
                  id="book-note"
                  type="text"
                  value={societyNote}
                  onChange={(e) => setSocietyNote(e.target.value)}
                  placeholder="e.g. Gate pass required at Main Security"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              {!isAuthenticatedCustomer && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <p className="text-xs font-semibold text-slate-900">
                    Contact &amp; Quick Mobile OTP Verification
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Full Name"
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+91 98201 44310"
                      className="px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                  {guestOtpSent && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">4-Digit WhatsApp OTP</span>
                        <button
                          type="button"
                          onClick={() => setGuestOtpInput('2468')}
                          className="font-mono text-teal-700 hover:underline"
                        >
                          Test OTP: 2468
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={4}
                        value={guestOtpInput}
                        onChange={(e) => setGuestOtpInput(e.target.value)}
                        placeholder="2468"
                        className="w-full px-3 py-2 text-sm font-mono tracking-[0.35em] text-center bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">Payment Method</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      'Pay Online (UPI/Card)',
                      'Pay After Service (UPI QR / Cash)',
                    ] as PaymentMode[]
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                        paymentMode === mode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Service + {selectedAddonIds.length} Add-on(s)</span>
                  <span className="font-mono tabular-nums">{formatInr(pricingSummary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Zone Travel &amp; Surge
                    {pricingSummary.totalSurgePercent ? ` (+${pricingSummary.totalSurgePercent}%)` : ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatInr(pricingSummary.surgeAndTravel)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (9%) + SGST (9%)</span>
                  <span className="font-mono tabular-nums">
                    {formatInr(pricingSummary.cgst + pricingSummary.sgst)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-semibold text-slate-900">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">{formatInr(pricingSummary.total)}</span>
                </div>
              </div>

              {checkoutError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {checkoutError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {!isAuthenticatedCustomer && !guestOtpSent
                    ? 'Send OTP & Continue Checkout'
                    : 'Confirm Booking & Generate Start OTP'}
                </span>
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Office & Commercial Cleaning Calculator Section */}
      <section
        id="commercial-estimator"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
              <Building2 className="w-4 h-4" />
              <span>Office &amp; Commercial Cleaning</span>
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-900 text-balance">
              Instant office &amp; shop cleaning estimate by carpet area
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use the slider to estimate deep floor scrubbing, workstation sanitization, and glass
              cleaning for your workplace. Spaces over 5,000 sq.ft. include a free on-site survey.
            </p>

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="sqft-range" className="font-medium text-slate-700">
                  Carpet Area (Sq.Ft.)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {commercialSqFt.toLocaleString('en-IN')} sq.ft.
                </span>
              </div>
              <input
                id="sqft-range"
                type="range"
                min={500}
                max={10000}
                step={250}
                value={commercialSqFt}
                onChange={(e) => {
                  setCommercialSqFt(Number(e.target.value));
                  setB2bSubmitted(false);
                }}
                className="w-full accent-teal-700 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>500 sq.ft.</span>
                <span>5,000 sq.ft. threshold</span>
                <span>10,000 sq.ft.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-6">
            {commercialSqFt <= 5000 ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Instant Commercial Quote</p>
                    <p className="text-3xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                      {formatInr(commercialSqFt * pricingConfig.commercialRatePerSqFt)}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-600 tabular-nums">
                    @ ₹{pricingConfig.commercialRatePerSqFt} / sq.ft. + GST
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Includes industrial single-disc scrubber, HEPA vacuuming, restroom sanitization, and
                  overnight crew scheduling.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onCreateLead({
                      id: `LEAD-${Math.floor(910 + Math.random() * 80)}`,
                      type: 'AMC Inquiry',
                      contactName: `${customerName} (Commercial ${commercialSqFt} sq.ft.)`,
                      phone: customerPhone,
                      locality: `${selectedZone.localities[0]} (${selectedZone.pincodes[0]})`,
                      estimatedValue: commercialSqFt * pricingConfig.commercialRatePerSqFt,
                      details: `Instant B2B quote locked for ${commercialSqFt} sq.ft.`,
                      createdAt: 'Just now',
                      status: 'New',
                    });
                    setB2bSubmitted(true);
                  }}
                  className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  {b2bSubmitted
                    ? 'Quote Saved to Ops Pipeline — Callback Scheduled'
                    : 'Lock Instant Commercial Slot'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCommercialSubmit} className="space-y-3">
                <p className="text-xs font-medium text-amber-700">
                  Large Facility (&gt; 5,000 sq.ft.) · Custom Enterprise Survey Required
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  Estimated Range:{' '}
                  <span className="font-mono tabular-nums">
                    {formatInr(commercialSqFt * (pricingConfig.commercialRatePerSqFt - 3))} –{' '}
                    {formatInr(commercialSqFt * pricingConfig.commercialRatePerSqFt)}
                  </span>
                </p>
                {b2bSubmitted ? (
                  <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                    Callback request added to Hiral’s CRM Lead Pipeline. Expect a WhatsApp survey
                    confirmation within 15 minutes.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={b2bCompany}
                        onChange={(e) => setB2bCompany(e.target.value)}
                        placeholder="Company / Office Name"
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                      <input
                        type="tel"
                        required
                        value={b2bPhone}
                        onChange={(e) => setB2bPhone(e.target.value)}
                        placeholder="Contact Mobile"
                        className="px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                    >
                      Request Custom B2B Site Inspection
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
