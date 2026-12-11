import React from 'react';
import { MapPinIcon } from './Icons';

export const SHOP_LOCATION = {
  name: 'Apurva Cake Shop',
  owner: 'Apurva Patil',
  address: 'Housing Board Colony, Pithampur, Madhya Pradesh 454775, India',
  shortAddress: 'Housing Board Colony, Pithampur',
  phone: '9302232222',
  email: 'apurva@gmail.com',
  lat: 22.6013,
  lng: 75.6939,
};

interface GoogleMapsViewProps {
  mode?: 'shop' | 'route';
  destinationAddress?: string;
  height?: number;
  title?: string;
}

/**
 * Interactive Google Maps embed component:
 * - Uses official Google Maps Embed API v1 when VITE_GOOGLE_MAPS_API_KEY is configured
 * - Uses standard interactive Google Maps embed URL seamlessly with zero broken frames otherwise
 * - Supports both Shop Location Pin and Live Kitchen-to-Door Route Directions
 */
export const GoogleMapsView: React.FC<GoogleMapsViewProps> = ({
  mode = 'shop',
  destinationAddress,
  height = 320,
  title,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();
  const originQuery = encodeURIComponent(SHOP_LOCATION.address);
  const destText = destinationAddress?.trim() || SHOP_LOCATION.address;
  const destQuery = encodeURIComponent(destText);

  let iframeSrc = '';
  if (apiKey) {
    if (mode === 'route' && destinationAddress) {
      iframeSrc = `https://www.google.com/maps/embed/v1/directions?key=${encodeURIComponent(
        apiKey
      )}&origin=${originQuery}&destination=${destQuery}&mode=driving`;
    } else {
      iframeSrc = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        apiKey
      )}&q=${originQuery}&zoom=15`;
    }
  } else {
    const query =
      mode === 'route' && destinationAddress
        ? `${destText}, Pithampur`
        : SHOP_LOCATION.address;
    iframeSrc = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  const directionsUrl =
    mode === 'route' && destinationAddress
      ? `https://www.google.com/maps/dir/?api=1&origin=${originQuery}&destination=${destQuery}&travelmode=driving`
      : `https://www.google.com/maps/search/?api=1&query=${originQuery}`;

  return (
    <div className="gmap-card">
      <div className="gmap-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span className="gmap-pin-badge">
            <MapPinIcon size={15} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>
              {title || (mode === 'route' ? 'Live Google Maps Delivery Route' : 'Apurva Cake Shop on Google Maps')}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {mode === 'route' && destinationAddress
                ? `From ${SHOP_LOCATION.shortAddress} → ${destinationAddress}`
                : SHOP_LOCATION.address}
            </div>
          </div>
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-soft btn-sm"
        >
          {mode === 'route' ? 'Open Route in Google Maps' : 'Get Directions'}
        </a>
      </div>

      <div className="gmap-frame-wrap" style={{ height }}>
        <iframe
          title={title || 'Apurva Cake Shop Google Maps'}
          src={iframeSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <div className="gmap-footer">
        <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          GPS: {SHOP_LOCATION.lat.toFixed(4)}° N, {SHOP_LOCATION.lng.toFixed(4)}° E · Pithampur
        </span>
        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Contact: <strong className="mono">{SHOP_LOCATION.phone}</strong>
        </span>
      </div>
    </div>
  );
};
