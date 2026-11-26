'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, MessageCircle, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { SERVICES, AREAS, SERVICE_PRICE, WHATSAPP_URL, PHONE_DISPLAY } from '@/lib/site';

export default function CheckoutClient() {
  const [service, setService] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [issue, setIssue] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [payment, setPayment] = useState('Confirm with team');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  // Sync service from query string (or browser URL params)
  useEffect(() => {
    const parseUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const sParam = params.get('service');
        if (sParam) {
          setService(sParam);
        }
        const savedArea = localStorage.getItem('doorstep-area');
        if (savedArea) setArea(savedArea);

        const user = JSON.parse(localStorage.getItem('doorstep-user') || 'null');
        if (user) {
          if (user.name) setName(user.name);
          if (user.phone) setPhone(user.phone);
          if (user.email) setEmail(user.email);
        }
      } catch {}
    };

    parseUrl();
    window.addEventListener('popstate', parseUrl);
    window.addEventListener('doorstep-area-change', parseUrl);
    return () => {
      window.removeEventListener('popstate', parseUrl);
      window.removeEventListener('doorstep-area-change', parseUrl);
    };
  }, []);

  const selected = useMemo(() => {
    if (!service) return SERVICES[0];
    return SERVICES.find((item) => item.slug === service) || SERVICES[0];
  }, [service]);

  const total = selected ? SERVICE_PRICE : 0;

  const submit = async (e) => {
    e.preventDefault();

    // Require login
    const user = JSON.parse(localStorage.getItem('doorstep-user') || 'null');
    if (!user) {
      showToast('Please sign in or register to complete your enquiry.', 'info');
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
      return;
    }

    if (!selected) {
      setError('Please select a service.');
      return;
    }
    if (!area) {
      setError('Please select your service area.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    const bookingRef = 'DS-' + Math.floor(100000 + Math.random() * 900000);

    // 1. Dispatch to live backend API so emails are sent to customer and team
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://backendapi.homeappliancerepairsservices.com';
      await fetch(`${apiBase}/api/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef,
          bookingId: bookingRef,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          service: selected.name,
          price: `₹${SERVICE_PRICE}`,
          area: area,
          address: address.trim() || area,
          issue: issue.trim() || 'General enquiry / inspection requested',
          date: date || 'Today',
          timeSlot: slot || 'Standard Arrival',
          slot: slot || 'Standard Arrival',
          paymentMode: payment,
        }),
      });
    } catch (err) {
      console.warn('Booking dispatch notice:', err);
    } finally {
      setIsSubmitting(false);
    }

    // 2. Save in browser local history
    try {
      const existing = JSON.parse(localStorage.getItem('doorstep-orders') || '[]');
      const newOrder = {
        id: bookingRef,
        service: selected.name,
        serviceSlug: selected.slug,
        date: date || 'Today',
        slot: slot || 'Standard Arrival',
        paymentMode: payment,
        total: SERVICE_PRICE,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        area,
        address: address.trim(),
        issue: issue.trim(),
        status: 'Confirmed - Technician Assigned',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('doorstep-orders', JSON.stringify([newOrder, ...existing]));
    } catch {}

    const msg = [
      `*New Service Booking - Doorstep Team*`,
      `Booking ID: #${bookingRef}`,
      `Service: ${selected.name}`,
      `Service Inspection Fee: ₹${SERVICE_PRICE}`,
      `Customer Name: ${name.trim()}`,
      `Mobile: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Service Area: ${area}`,
      `Address / Landmark: ${address.trim() || 'Shared on call'}`,
      `Preferred date: ${date || 'To be discussed'}`,
      `Preferred time slot: ${slot || 'Flexible / to be confirmed'}`,
      `Payment preference: ${payment}`,
      `Issue description: ${issue.trim() || 'General enquiry / inspection'}`,
      `-----------------------------`,
      `Status: Sent directly to Doorstep Team`,
    ].filter(Boolean).join('\n');

    showToast('Booking details submitted. Confirmation email dispatched!', 'success');
    window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/services/">Services</Link>
            <span>/</span>
            <span>Enquiry</span>
          </div>
          <div className="page-heading">
            <span className="eyebrow">ENQUIRY DETAILS</span>
            <h1>Service Enquiry</h1>
            <p>
              Review your service details and send your service enquiry directly to the Doorstep Team.
            </p>
          </div>
        </div>
      </section>

      <section className="page-content">
        <div className="container booking-layout">
          <form className="booking-form" onSubmit={submit}>
            <div className="form-heading">
              <h2>Service and contact details</h2>
              <p>Required fields are marked with an asterisk.</p>
            </div>
            <div className="form-grid">
              <label className="field-wide">
                Selected Service <span>*</span>
                <select
                  required
                  value={selected?.slug || service}
                  onChange={(e) => setService(e.target.value)}
                >
                  {SERVICES.map((item) => (
                    <option value={item.slug} key={item.slug}>
                      {item.name} (₹{SERVICE_PRICE})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Full name <span>*</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </label>

              <label>
                Mobile number <span>*</span>
                <input
                  required
                  value={phone}
                  onChange={(e) =>
                    setName ? setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)) : null
                  }
                  inputMode="tel"
                  placeholder="10-digit number"
                  autoComplete="tel"
                />
              </label>

              <label>
                Email address (for confirmation slip)
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  autoComplete="email"
                />
              </label>

              <label>
                Service area <span>*</span>
                <select required value={area} onChange={(e) => setArea(e.target.value)}>
                  <option value="">Select area</option>
                  {AREAS.map((item) => (
                    <option key={item.slug} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Preferred date
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().slice(0, 10)}
                />
              </label>

              <label>
                Preferred time slot
                <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                  <option value="">Flexible / ask me</option>
                  <option>Morning · 9 AM–12 PM</option>
                  <option>Afternoon · 12 PM–3 PM</option>
                  <option>Evening · 3 PM–6 PM</option>
                </select>
              </label>

              <label>
                Payment preference
                <select value={payment} onChange={(e) => setPayment(e.target.value)}>
                  <option>Confirm with team</option>
                  <option>Cash, if accepted</option>
                  <option>UPI, if accepted</option>
                  <option>Card, if accepted</option>
                </select>
              </label>

              <label className="field-wide">
                Address or nearby landmark
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / street / landmark"
                  rows={2}
                />
              </label>

              <label className="field-wide">
                Describe the issue
                <textarea
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder="Tell us what problem you are facing..."
                  rows={3}
                />
              </label>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="button button-primary" disabled={isSubmitting}>
              <MessageCircle size={18} /> {isSubmitting ? 'Dispatching...' : 'Submit & Open WhatsApp'}
            </button>

            <p className="privacy-note">
              <ShieldCheck size={16} /> Automated email confirmation will be sent to your inbox and our dispatch desk.
            </p>
            <p className="form-phone">
              Need immediate technician dispatch? Call <a href={`tel:+91${PHONE_DISPLAY}`}>{PHONE_DISPLAY}</a>
            </p>
          </form>

          <aside className="booking-summary">
            <h3>Enquiry summary</h3>
            <div className="summary-item">
              <span>Service</span>
              <strong>{selected?.name}</strong>
            </div>
            <div className="summary-item">
              <span>Service Inspection Fee</span>
              <strong>₹{total}</strong>
            </div>
            <div className="summary-total">
              <span>Payable on inspection</span>
              <strong>₹{total}</strong>
            </div>
            <div className="summary-notes">
              <p>
                <CheckCircle2 size={16} /> Doorstep technician arrival in 90 minutes.
              </p>
              <p>
                <MapPin size={16} /> Verified multi-brand service across Hyderabad.
              </p>
              <p>
                <ShieldCheck size={16} /> 90-day warranty on all genuine spare parts.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
