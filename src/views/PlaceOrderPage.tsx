import React, { useState } from 'react';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { PartRequest } from '../types';

interface PlaceOrderPageProps {
  onProceedToCheckout: (request: PartRequest) => void;
}

const inputClassName =
  'w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-700 focus:outline-none';

const labelClassName = 'mb-1.5 block text-xs font-semibold text-neutral-700';

export const PlaceOrderPage: React.FC<PlaceOrderPageProps> = ({ onProceedToCheckout }) => {
  const [partName, setPartName] = useState('');
  const [oemNumber, setOemNumber] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [truckYear, setTruckYear] = useState('');
  const [truckMake, setTruckMake] = useState('');
  const [truckModel, setTruckModel] = useState('');
  const [engine, setEngine] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onProceedToCheckout({
      partName: partName.trim(),
      quantity: Math.max(1, Math.floor(quantity)),
      oemNumber: oemNumber.trim(),
      truckYear: truckYear.trim(),
      truckMake: truckMake.trim(),
      truckModel: truckModel.trim(),
      engine: engine.trim(),
      details: details.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-white py-10 text-neutral-900 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-neutral-500">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-white">1</span>
          <span>Part details</span>
          <span className="h-px w-8 bg-neutral-300" aria-hidden="true" />
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-500">2</span>
          <span>Checkout</span>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm sm:p-8">
          <div className="mb-7 space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Truck Parts Depot Auto
            </span>
            <h1 className="text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
              What part do you need?
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">
              Tell us which part you want and what truck it is for. Add the part number if you have it, then continue to checkout for your contact and delivery details.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="space-y-4">
              <h2 className="border-b border-neutral-200 pb-2 text-sm font-bold text-neutral-900">
                Part details
              </h2>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px]">
                <div>
                  <label htmlFor="requested-part" className={labelClassName}>Part name or description *</label>
                  <input
                    id="requested-part"
                    required
                    value={partName}
                    onChange={(event) => setPartName(event.target.value)}
                    placeholder="Example: 6.7L Powerstroke turbocharger"
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor="requested-quantity" className={labelClassName}>Quantity *</label>
                  <input
                    id="requested-quantity"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={quantity}
                    onChange={(event) => setQuantity(Math.max(1, Math.floor(Number(event.target.value) || 1)))}
                    className={inputClassName}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="requested-oem" className={labelClassName}>OEM or part number <span className="font-normal text-neutral-500">(if known)</span></label>
                <input
                  id="requested-oem"
                  value={oemNumber}
                  onChange={(event) => setOemNumber(event.target.value)}
                  placeholder="Enter a part number"
                  className={inputClassName}
                />
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="border-b border-neutral-200 pb-2 text-sm font-bold text-neutral-900">
                Truck details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="truck-year" className={labelClassName}>Year *</label>
                  <input
                    id="truck-year"
                    required
                    value={truckYear}
                    onChange={(event) => setTruckYear(event.target.value)}
                    placeholder="Example: 2018"
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor="truck-make" className={labelClassName}>Make *</label>
                  <input
                    id="truck-make"
                    required
                    value={truckMake}
                    onChange={(event) => setTruckMake(event.target.value)}
                    placeholder="Example: Ford"
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor="truck-model" className={labelClassName}>Model *</label>
                  <input
                    id="truck-model"
                    required
                    value={truckModel}
                    onChange={(event) => setTruckModel(event.target.value)}
                    placeholder="Example: F-350"
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor="truck-engine" className={labelClassName}>Engine <span className="font-normal text-neutral-500">(if known)</span></label>
                  <input
                    id="truck-engine"
                    value={engine}
                    onChange={(event) => setEngine(event.target.value)}
                    placeholder="Example: 6.7L Powerstroke"
                    className={inputClassName}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="part-details" className={labelClassName}>Other details <span className="font-normal text-neutral-500">(optional)</span></label>
                <textarea
                  id="part-details"
                  rows={4}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder="Add any fitment information, symptoms, preferred brand, or other notes."
                  className={inputClassName + ' resize-y'}
                />
              </div>
            </section>

            <div className="flex flex-col gap-4 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-xs leading-relaxed text-neutral-500">
                A Depot Specialist will confirm availability, price, shipping, and payment with you before finalizing your order. You will not be charged on this page.
              </p>
              <button
                type="submit"
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-neutral-800 cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
