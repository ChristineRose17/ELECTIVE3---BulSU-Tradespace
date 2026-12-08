import {
  User,
  Building2,
  MapPin,
  ShieldCheck,
  PackageOpen,
  Clock,
} from 'lucide-react';
import { priceText } from '../lib/listing';

/**
 * Shared buyer-facing listing details card used on ListingDetail and
 * the Create/Edit Listing review step so previews match the live page.
 */
export default function ListingDetailsCard({
  listing,
  sellerName,
  isSold = false,
  isReserved = false,
  meetupScheduleText = '',
  actions = null,
}) {
  const displaySeller =
    sellerName ||
    (typeof listing.seller === 'object' ? listing.seller?.name : listing.seller) ||
    'BulSU Student';

  const isPhysicalGoods = listing.category !== 'Food' && listing.category !== 'Services';

  return (
    <div className="card listing-detail-card">
      {/* Left Column: Image */}
      <div>
        <div className="listing-detail-media">
          {listing.images?.[0] ? (
            <img
              src={listing.images[0]}
              alt={listing.title || 'Listing preview'}
              className="listing-detail-img"
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#94a3b8' }}>
              <PackageOpen size={48} style={{ margin: '0 auto 8px auto', display: 'block' }} />
              <span>No image provided</span>
            </div>
          )}

          {listing.type === 'Giveaway' && (
            <span className="type-badge giveaway" style={{ top: 14, left: 14 }}>
              Free Item
            </span>
          )}

          {isReserved && !isSold && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(156, 163, 175, 0.78)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  color: '#111827',
                  fontWeight: 900,
                  letterSpacing: 2,
                  fontSize: 16,
                  textTransform: 'uppercase',
                }}
              >
                RESERVED
              </span>
            </div>
          )}

          {isSold && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.65)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  background: '#e11d48',
                  color: '#ffffff',
                  padding: '8px 24px',
                  borderRadius: 24,
                  fontWeight: 900,
                  letterSpacing: 2,
                  fontSize: 16,
                }}
              >
                SOLD OUT
              </span>
            </div>
          )}
        </div>

        {/* Safety badge */}
        <div className="tr-safety-note" style={{ marginTop: 14 }}>
          <ShieldCheck size={16} color="#15803d" />
          <span>All trades are conducted on-campus for student safety and verification.</span>
        </div>
      </div>

      {/* Right Column: Information & Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Tags row */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
          <span className="campus-badge">{listing.category}</span>
          {isPhysicalGoods && (
            <span className="product-condition-tag">{listing.condition || listing.type}</span>
          )}
          <span className="tr-item-type-chip">{listing.type}</span>
        </div>

        <h2 className="listing-detail-title">
          {listing.title}
        </h2>

        {/* Price display */}
        <div style={{ marginBottom: 16 }}>
          <span
            style={{
              fontSize: 28,
              fontWeight: 900,
              color: listing.type === 'Giveaway' ? '#059669' : '#8b1023',
            }}
          >
            {listing.type === 'Giveaway' ? 'Free Giveaway' : priceText(listing.type, listing.price)}
          </span>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ fontSize: 13, textTransform: 'uppercase', color: '#64748b', fontWeight: 800, margin: '0 0 6px 0' }}>
            Description
          </h4>
          <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {listing.description || 'No additional description provided.'}
          </p>
        </div>

        {/* Item Details Box */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 13,
            color: '#475569',
            marginBottom: actions ? 24 : 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={15} className="seller-icon" />
            <span>Seller: <strong>{displaySeller}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={15} />
            <span>College: <strong>{listing.college || 'General BulSU'}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={15} />
            <span>Campus: <strong>{listing.campus || 'Meneses Campus'}</strong></span>
          </div>
          {listing.preferredLocation && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color="#8b1023" />
              <span>Preferred Meetup Place: <strong>{listing.preferredLocation}</strong></span>
            </div>
          )}
          {meetupScheduleText && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Clock size={15} color="#8b1023" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Meetup Availability: <strong>{meetupScheduleText}</strong></span>
            </div>
          )}
        </div>

        {/* Action Row */}
        {actions && (
          <div style={{ marginTop: 'auto', paddingTop: 16 }}>
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
