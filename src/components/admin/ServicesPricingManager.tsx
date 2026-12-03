import React, { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { AddOnItem, MumbaiZone, PricingConfig, ServiceCategory, ServiceItem } from '../../types';
import { formatInr } from '../../utils/formatters';

interface ServicesPricingManagerProps {
  services: ServiceItem[];
  addons: AddOnItem[];
  zones: MumbaiZone[];
  pricingConfig: PricingConfig;
  onUpdateService: (id: string, patch: Partial<ServiceItem>) => void;
  onAddService: (service: ServiceItem) => void;
  onUpdateAddon: (id: string, patch: Partial<AddOnItem>) => void;
  onUpdateZone: (id: MumbaiZone['id'], patch: Partial<MumbaiZone>) => void;
  onUpdatePricingConfig: (patch: Partial<PricingConfig>) => void;
}

export const ServicesPricingManager: React.FC<ServicesPricingManagerProps> = ({
  services,
  addons,
  zones,
  pricingConfig,
  onUpdateService,
  onAddService,
  onUpdateAddon,
  onUpdateZone,
  onUpdatePricingConfig,
}) => {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ServiceCategory>('home_deep');
  const [newPrice, setNewPrice] = useState(1999);
  const [newDuration, setNewDuration] = useState(120);

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddService({
      id: `srv-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      description: 'Custom Mumbai service added by Super Admin.',
      durationMins: Number(newDuration) || 120,
      basePrice: Number(newPrice) || 1999,
      unitLabel: 'Per Visit',
      visible: true,
      sopSteps: [
        'Pre-inspection and dry HEPA vacuuming',
        'Targeted chemical sanitization',
        'Final QA walkthrough & photo capture',
      ],
    });
    setNewName('');
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Surge & Festive Pricing Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Dynamic Surge &amp; Festive Pricing Rules
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes apply immediately to Customer Portal checkout calculations across Mumbai.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">Weekend Peak Surge</p>
                <p className="text-xs text-slate-500 mt-0.5">Sat–Sun high-demand slots</p>
              </div>
              <input
                type="checkbox"
                checked={pricingConfig.weekendSurgeEnabled}
                onChange={(e) => onUpdatePricingConfig({ weekendSurgeEnabled: e.target.checked })}
                className="w-4 h-4 accent-teal-700 mt-1 cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Multiplier (%)</span>
              <input
                type="number"
                min={0}
                max={50}
                value={pricingConfig.weekendSurgePercent}
                onChange={(e) =>
                  onUpdatePricingConfig({ weekendSurgePercent: Number(e.target.value) || 0 })
                }
                className="w-20 px-2 py-1 text-right font-mono border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{pricingConfig.festiveLabel}</p>
                <p className="text-xs text-slate-500 mt-0.5">Diwali / Ganpati peak demand</p>
              </div>
              <input
                type="checkbox"
                checked={pricingConfig.festivePricingEnabled}
                onChange={(e) => onUpdatePricingConfig({ festivePricingEnabled: e.target.checked })}
                className="w-4 h-4 accent-teal-700 mt-1 cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Multiplier (%)</span>
              <input
                type="number"
                min={0}
                max={50}
                value={pricingConfig.festiveSurgePercent}
                onChange={(e) =>
                  onUpdatePricingConfig({ festiveSurgePercent: Number(e.target.value) || 0 })
                }
                className="w-20 px-2 py-1 text-right font-mono border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900">Commercial B2B Rate</p>
              <p className="text-xs text-slate-500 mt-0.5">Applies to Sq.Ft. Calculator</p>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">Rate per sq.ft. (₹)</span>
              <input
                type="number"
                min={8}
                max={60}
                value={pricingConfig.commercialRatePerSqFt}
                onChange={(e) =>
                  onUpdatePricingConfig({ commercialRatePerSqFt: Number(e.target.value) || 18 })
                }
                className="w-20 px-2 py-1 text-right font-mono border border-slate-300 rounded-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mumbai Zone Travel Fee & Surge Rules */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Mumbai Zone Travel Fees &amp; Capacity
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Mumbai Zone</th>
                <th className="py-3 px-4">Localities Covered</th>
                <th className="py-3 px-4 text-right">Travel Fee (₹)</th>
                <th className="py-3 px-4 text-right">Zone Surge (%)</th>
                <th className="py-3 px-4 text-right">Daily Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {zones.map((z) => (
                <tr key={z.id}>
                  <td className="py-3 px-4 font-medium text-slate-900">{z.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{z.localities.join(', ')}</td>
                  <td className="py-3 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      value={z.travelFee}
                      onChange={(e) => onUpdateZone(z.id, { travelFee: Number(e.target.value) || 0 })}
                      className="w-20 px-2 py-1 text-right font-mono text-xs border border-slate-300 rounded-md"
                    />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={z.surgePercent}
                      onChange={(e) =>
                        onUpdateZone(z.id, { surgePercent: Number(e.target.value) || 0 })
                      }
                      className="w-16 px-2 py-1 text-right font-mono text-xs border border-slate-300 rounded-md"
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {z.bookedSlotsToday}/{z.dailyCapacity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Service Catalog & Add-ons Editor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Service Catalog Manager</h2>
            <span className="text-xs text-slate-500">{services.length} services</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Service Name</th>
                  <th className="py-3 px-4 text-right">Base Price (₹)</th>
                  <th className="py-3 px-4 text-right">Visibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">{srv.name}</p>
                      <p className="text-xs text-slate-500">
                        {srv.unitLabel} · {srv.durationMins} mins
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <input
                        type="number"
                        min={199}
                        value={srv.basePrice}
                        onChange={(e) =>
                          onUpdateService(srv.id, { basePrice: Number(e.target.value) || 0 })
                        }
                        className="w-24 px-2.5 py-1 text-right font-mono text-xs border border-slate-300 rounded-md"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onUpdateService(srv.id, { visible: !srv.visible })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border ${
                          srv.visible
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {srv.visible ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Live
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hidden
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create New Service + Add-ons */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleCreateService}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">Create New Service</h3>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Service Title</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="4 BHK Villa Deep Clean"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ServiceCategory)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="home_deep">Home Deep</option>
                  <option value="sofa_mattress">Sofa &amp; Mattress</option>
                  <option value="car_bike">Car &amp; Bike</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Duration (mins)</label>
              <input
                type="number"
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" /> Add to Catalog
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Add-Ons Pricing</h3>
            {addons.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0"
              >
                <span className="text-xs text-slate-700 truncate">{addon.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-slate-900 tabular-nums">
                    {formatInr(addon.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateAddon(addon.id, { visible: !addon.visible })}
                    className="text-[11px] font-medium text-teal-700 hover:underline"
                  >
                    {addon.visible ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
