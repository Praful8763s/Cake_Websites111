import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DELIVERY_SLOTS, ORDER_STAGES } from '../data/cakes';
import { DeliveryUpdatePayload } from '../services/api';
import { Order, OrderStageIndex } from '../types';
import { formatMoney } from '../utils/storage';
import { GoogleMapsView } from './GoogleMapsView';
import {
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  SearchIcon,
  SparkIcon,
  TruckIcon,
} from './Icons';

interface TrackOrderPageProps {
  orders: Order[];
  initialOrderId: string | null;
  onAdvanceStage: (orderId: string) => void;
  onDeliveryUpdate: (orderId: string, payload: DeliveryUpdatePayload) => void;
  onBrowseCakes: () => void;
}

const QUICK_COURIER_UPDATES = [
  'Cake sealed inside 4°C insulated chilled box',
  'Courier departed from Housing Board Colony, Pithampur',
  'Courier is 5 minutes away from your location',
  'Handed over safely — enjoy your celebration!',
];

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  orders,
  initialOrderId,
  onAdvanceStage,
  onDeliveryUpdate,
  onBrowseCakes,
}) => {
  const defaultId = initialOrderId || orders[0]?.id || 'MC-2026-4821';
  const [queryId, setQueryId] = useState(defaultId);
  const [selectedId, setSelectedId] = useState(defaultId);
  const [updateTab, setUpdateTab] = useState<'customer' | 'courier'>('customer');

  // Customer delivery preference form state
  const [editAddress, setEditAddress] = useState('');
  const [editSlot, setEditSlot] = useState(DELIVERY_SLOTS[0]);
  const [editPhone, setEditPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Courier / shop live dispatch update form state
  const [editStage, setEditStage] = useState<OrderStageIndex>(0);
  const [editEta, setEditEta] = useState('');
  const [editCourier, setEditCourier] = useState('');
  const [liveNote, setLiveNote] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrderId) {
      setQueryId(initialOrderId);
      setSelectedId(initialOrderId);
    }
  }, [initialOrderId]);

  const activeOrder = orders.find(
    (o) => o.id.toLowerCase() === selectedId.trim().toLowerCase()
  );

  // Sync edit forms whenever the selected order changes
  useEffect(() => {
    if (!activeOrder) return;
    setEditAddress(activeOrder.deliveryAddress);
    setEditSlot(activeOrder.deliverySlot);
    setEditPhone(activeOrder.customerPhone);
    setEditNotes(activeOrder.deliveryNotes || '');
    setEditStage(activeOrder.stageIndex);
    setEditEta(activeOrder.estimatedEta);
    setEditCourier(activeOrder.courierName);
    setLiveNote('');
    setSavedNotice(null);
  }, [activeOrder?.id, activeOrder?.stageIndex]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (queryId.trim()) {
      setSelectedId(queryId.trim().toUpperCase());
    }
  };

  const handleCustomerUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    onDeliveryUpdate(activeOrder.id, {
      deliveryAddress: editAddress.trim() || activeOrder.deliveryAddress,
      deliverySlot: editSlot,
      customerPhone: editPhone.trim() || activeOrder.customerPhone,
      deliveryNotes: editNotes.trim(),
      updateMessage: `Customer updated delivery instructions (${editSlot}).`,
    });
    setSavedNotice('Delivery preferences updated and sent to courier!');
    window.setTimeout(() => setSavedNotice(null), 3200);
  };

  const handleCourierUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    onDeliveryUpdate(activeOrder.id, {
      stageIndex: editStage,
      estimatedEta: editEta.trim() || ORDER_STAGES[editStage].etaText,
      courierName: editCourier.trim() || activeOrder.courierName,
      updateMessage: liveNote.trim() || ORDER_STAGES[editStage].defaultDetail,
    });
    setLiveNote('');
    setSavedNotice('Live delivery status broadcasted to customer timeline!');
    window.setTimeout(() => setSavedNotice(null), 3200);
  };

  const progressPct = activeOrder
    ? Math.round(((activeOrder.stageIndex + 1) / ORDER_STAGES.length) * 100)
    : 0;

  return (
    <section className="section-block container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">
            <TruckIcon size={14} /> Real-Time Atelier Dispatch &amp; Delivery Updates
          </span>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Track &amp; Update Your Delivery
          </h1>
          <p className="section-desc">
            Follow every stage from Apurva Cake Shop oven to your doorstep on Google Maps, update
            delivery instructions, or push live courier updates in real time.
          </p>
        </div>
      </div>

      {/* Order Lookup Bar */}
      <div className="panel-card" style={{ marginBottom: 24 }}>
        <form
          onSubmit={handleLookup}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}
        >
          <div className="search-box" style={{ maxWidth: 420 }}>
            <SearchIcon size={16} />
            <input
              type="text"
              className="input-field mono"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID (e.g. MC-2026-4821)"
              aria-label="Order ID lookup"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Find Order
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <span className="field-label">Recent &amp; Sample Orders:</span>
          {orders.slice(0, 6).map((order) => (
            <button
              key={order.id}
              type="button"
              className={`filter-pill mono ${
                activeOrder?.id === order.id ? 'is-active' : ''
              }`}
              onClick={() => {
                setQueryId(order.id);
                setSelectedId(order.id);
              }}
            >
              {order.id} · {ORDER_STAGES[order.stageIndex].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {!activeOrder ? (
        <div className="panel-card" style={{ textAlign: 'center', paddingBlock: 56 }}>
          <h2 className="serif" style={{ fontSize: 24 }}>
            We couldn’t find order “{selectedId}”
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Double-check your Order ID or click one of the live sample orders above.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 18 }}
            onClick={onBrowseCakes}
          >
            Order a Fresh Cake
          </button>
        </div>
      ) : (
        <div className="track-grid">
          {/* Left: Live Stepper + Route Progress + Delivery Update Console */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <motion.div
              key={activeOrder.id}
              className="panel-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 14,
                  paddingBottom: 18,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-accent mono">{activeOrder.id}</span>
                    <span className="live-pulse-badge">● Live Tracking</span>
                  </div>
                  <h2 className="serif" style={{ fontSize: 27, marginTop: 8 }}>
                    {ORDER_STAGES[activeOrder.stageIndex].title}
                  </h2>
                  <p
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      color: 'var(--success)',
                      fontWeight: 600,
                      fontSize: 14,
                      marginTop: 4,
                    }}
                  >
                    <ClockIcon size={15} />
                    {activeOrder.estimatedEta}
                  </p>
                </div>

                {activeOrder.stageIndex < 5 ? (
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => onAdvanceStage(activeOrder.id)}
                  >
                    <SparkIcon size={14} />
                    Next Delivery Stage →
                  </button>
                ) : (
                  <span className="badge badge-success" style={{ padding: '7px 14px', fontSize: 13 }}>
                    <CheckIcon size={14} /> Completed
                  </span>
                )}
              </div>

              {/* Chilled Van Progress Visual */}
              <div className="route-visual">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                  <span>Apurva Cake Shop Kitchen</span>
                  <span className="mono" style={{ color: 'var(--accent)' }}>
                    {progressPct}% Complete
                  </span>
                  <span>{activeOrder.fulfillment === 'pickup' ? 'Boutique Counter' : 'Your Doorstep'}</span>
                </div>
                <div className="route-track-bar">
                  <div className="route-track-fill" style={{ width: `${progressPct}%` }} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 10,
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>Pastry Chef: <strong>{activeOrder.bakerName}</strong></span>
                  <span>Courier: <strong>{activeOrder.courierName}</strong></span>
                </div>
              </div>

              {/* Interactive Google Maps Live Route */}
              <div style={{ marginTop: 18 }}>
                <GoogleMapsView
                  mode={activeOrder.fulfillment === 'pickup' ? 'shop' : 'route'}
                  destinationAddress={activeOrder.deliveryAddress}
                  height={250}
                  title={
                    activeOrder.fulfillment === 'pickup'
                      ? 'Pickup Location · Apurva Cake Shop'
                      : 'Live Google Maps Delivery Route'
                  }
                />
              </div>

              {/* 6-Stage Vertical Timeline */}
              <div className="stepper-list">
                {ORDER_STAGES.map((stageObj) => {
                  const isDone =
                    stageObj.stage < activeOrder.stageIndex || activeOrder.stageIndex === 5;
                  const isCurrent =
                    stageObj.stage === activeOrder.stageIndex && activeOrder.stageIndex < 5;
                  const stageEvents = activeOrder.timeline.filter((t) => t.stage === stageObj.stage);
                  const latestEvent = stageEvents[stageEvents.length - 1];

                  return (
                    <div
                      key={stageObj.stage}
                      className={`stepper-item ${isDone ? 'is-done' : ''} ${
                        isCurrent ? 'is-current' : ''
                      }`}
                    >
                      <div className="stepper-rail">
                        <div className="stepper-dot">
                          {isDone ? (
                            <CheckIcon size={16} />
                          ) : (
                            <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                              {stageObj.stage + 1}
                            </span>
                          )}
                        </div>
                        {stageObj.stage < ORDER_STAGES.length - 1 && <div className="stepper-line" />}
                      </div>

                      <div style={{ flex: 1, paddingTop: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                          <h3
                            style={{
                              fontSize: 15.5,
                              fontWeight: 700,
                              color:
                                isDone || isCurrent ? 'var(--text-primary)' : 'var(--text-muted)',
                            }}
                          >
                            {stageObj.title}
                          </h3>
                          {latestEvent && (
                            <span className="mono" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                              {latestEvent.timestamp}
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                          {latestEvent ? latestEvent.detail : stageObj.defaultDetail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Live Delivery Update Center */}
            <div className="panel-card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div>
                  <span className="eyebrow">Delivery Update Hub</span>
                  <h3 className="serif" style={{ fontSize: 22, marginTop: 3 }}>
                    Live Delivery Updates &amp; Instructions
                  </h3>
                </div>
                <span className="badge badge-success">Instant Sync</span>
              </div>

              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={updateTab === 'customer'}
                  className={`auth-tab ${updateTab === 'customer' ? 'is-active' : ''}`}
                  onClick={() => setUpdateTab('customer')}
                >
                  Update Delivery Details
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={updateTab === 'courier'}
                  className={`auth-tab ${updateTab === 'courier' ? 'is-active' : ''}`}
                  onClick={() => setUpdateTab('courier')}
                >
                  Dispatch / Courier Status Update
                </button>
              </div>

              {savedNotice && (
                <div className="success-box" style={{ marginBottom: 14 }}>
                  {savedNotice}
                </div>
              )}

              {updateTab === 'customer' ? (
                <form onSubmit={handleCustomerUpdate} className="form-grid">
                  <div className="form-field form-field-full">
                    <label htmlFor="upd-addr" className="field-label">
                      Delivery Address
                    </label>
                    <input
                      id="upd-addr"
                      type="text"
                      className="input-field"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      disabled={activeOrder.stageIndex >= 5}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="upd-slot" className="field-label">
                      Preferred Time Slot
                    </label>
                    <select
                      id="upd-slot"
                      className="select-field"
                      value={editSlot}
                      onChange={(e) => setEditSlot(e.target.value)}
                      disabled={activeOrder.stageIndex >= 5}
                    >
                      {DELIVERY_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="upd-phone" className="field-label">
                      Contact Number for Driver
                    </label>
                    <input
                      id="upd-phone"
                      type="tel"
                      className="input-field mono"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      disabled={activeOrder.stageIndex >= 5}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label htmlFor="upd-notes" className="field-label">
                      Drop-off / Gate Instructions
                    </label>
                    <textarea
                      id="upd-notes"
                      rows={2}
                      className="textarea-field"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Call before arriving, gate landmark, surprise delivery..."
                      disabled={activeOrder.stageIndex >= 5}
                    />
                  </div>
                  <div className="form-field-full">
                    <button
                      type="submit"
                      className="btn btn-primary btn-full"
                      disabled={activeOrder.stageIndex >= 5}
                    >
                      {activeOrder.stageIndex >= 5
                        ? 'Order Already Delivered'
                        : 'Save Delivery Update'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCourierUpdate} className="form-grid">
                  <div className="form-field">
                    <label htmlFor="disp-stage" className="field-label">
                      Set Live Stage
                    </label>
                    <select
                      id="disp-stage"
                      className="select-field"
                      value={editStage}
                      onChange={(e) => {
                        const next = Number(e.target.value) as OrderStageIndex;
                        setEditStage(next);
                        setEditEta(ORDER_STAGES[next].etaText);
                      }}
                    >
                      {ORDER_STAGES.map((s) => (
                        <option key={s.stage} value={s.stage}>
                          {s.stage + 1}. {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="disp-eta" className="field-label">
                      Updated ETA Message
                    </label>
                    <input
                      id="disp-eta"
                      type="text"
                      className="input-field"
                      value={editEta}
                      onChange={(e) => setEditEta(e.target.value)}
                      placeholder="Arriving in 12 mins"
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label htmlFor="disp-courier" className="field-label">
                      Assigned Delivery Partner
                    </label>
                    <input
                      id="disp-courier"
                      type="text"
                      className="input-field"
                      value={editCourier}
                      onChange={(e) => setEditCourier(e.target.value)}
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label htmlFor="disp-note" className="field-label">
                      Live Status Broadcast Message
                    </label>
                    <input
                      id="disp-note"
                      type="text"
                      className="input-field"
                      value={liveNote}
                      onChange={(e) => setLiveNote(e.target.value)}
                      placeholder="e.g. Courier crossed Housing Board Colony circle..."
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {QUICK_COURIER_UPDATES.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className="diet-chip"
                          onClick={() => setLiveNote(preset)}
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-field-full">
                    <button type="submit" className="btn btn-primary btn-full">
                      Post Live Delivery Update
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right: Order Breakdown + Live Activity Feed */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <aside className="panel-card">
              <h3 className="serif" style={{ fontSize: 21, marginBottom: 14 }}>
                Order Details
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
                {activeOrder.items.map((item) => (
                  <div key={item.key} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 58, height: 58, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14.5 }}>{item.name}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {item.sizeLabel} × {item.qty}
                        {item.eggless ? ' · Eggless' : ''}
                      </div>
                      {item.inscription && (
                        <div style={{ fontSize: 12.5, color: 'var(--accent)' }}>
                          Inscription: “{item.inscription}”
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 13.5,
                }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <MapPinIcon size={16} />
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {activeOrder.customerName} · <span className="mono">{activeOrder.customerPhone}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>{activeOrder.deliveryAddress}</div>
                    <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                      Slot: {activeOrder.deliveryDate} · {activeOrder.deliverySlot}
                    </div>
                    {activeOrder.deliveryNotes && (
                      <div style={{ color: 'var(--accent)', marginTop: 4, fontSize: 12.5 }}>
                        Note: {activeOrder.deliveryNotes}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: 12,
                    marginTop: 4,
                  }}
                >
                  <div className="summary-row">
                    <span>Payment</span>
                    <span style={{ textAlign: 'right' }}>{activeOrder.paymentSummary}</span>
                  </div>
                  <div className="summary-row">
                    <span>Status</span>
                    <span className="badge badge-success">{activeOrder.paymentStatus}</span>
                  </div>
                  <div className="summary-total">
                    <span>Total Paid</span>
                    <span className="mono">{formatMoney(activeOrder.total)}</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Timestamped Delivery Updates Log */}
            <aside className="panel-card">
              <h3 className="serif" style={{ fontSize: 19, marginBottom: 12 }}>
                Live Delivery Updates Feed ({activeOrder.timeline.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...activeOrder.timeline].reverse().map((ev, idx) => (
                  <div
                    key={`${ev.stage}-${ev.timestamp}-${idx}`}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: 13.5 }}>{ev.title}</strong>
                      <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {ev.timestamp}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                      {ev.detail}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      )}
    </section>
  );
};
