import { Outlet, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useCreateListing } from '../context/CreateListingContext';
import SuccessModal from './SuccessModal';

/**
 * Shared shell for /create-listing and /create-listing/review.
 * Draft state lives in CreateListingProvider above <Routes>.
 */
export default function CreateListingLayout() {
  const nav = useNavigate();
  const {
    editId,
    editError,
    editingId,
    isReviewRoute,
    successModal,
    leaveSuccessModal,
    toast,
  } = useCreateListing();

  if (editId && editError) {
    return (
      <div className="cp">
        <div className="cp-head">
          <div className="cp-crumbs">Marketplace &rsaquo; My Listings &rsaquo; Edit</div>
          <span className="campus-badge">BULSU STUDENT MARKETPLACE</span>
          <h1>Edit Campus Listing</h1>
        </div>
        <div style={{ padding: '40px 24px', textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
          <div className="empty-state-icon" style={{ background: '#fee2e2', color: '#dc2626', margin: '0 auto 16px' }}>
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h3 style={{ fontSize: 18, color: '#0f172a', marginBottom: 8 }}>Unable to Load Listing</h3>
          <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>{editError}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => nav('/my-listings')}
          >
            &larr; Back to My Listings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cp">
      <div className="cp-head">
        <div className="cp-crumbs">
          Marketplace &rsaquo; {editId ? 'Edit Listing' : 'Create Listing'}
          {isReviewRoute && <> &rsaquo; Review</>}
        </div>
        <span className="campus-badge">BULSU STUDENT MARKETPLACE</span>
        <h1>
          {isReviewRoute
            ? (editingId ? 'Review Changes Before Saving' : 'Review Listing Before Publishing')
            : (editingId ? 'Edit Campus Listing' : 'Create a Campus Listing')}
        </h1>
        <p>
          {isReviewRoute
            ? (editingId
                ? 'Double-check how your updated listing will look to buyers before saving changes.'
                : 'Preview how fellow BulSUans will see your listing before it goes live.')
            : 'Offer or sell textbooks, laboratory uniforms, scientific gear, or academic services with fellow BulSUans.'}
        </p>

        <div className="cp-steps" aria-label="Listing creation progress">
          <div className={'cp-step' + (!isReviewRoute ? ' active' : ' done')}>
            <span className="cp-step-badge">{isReviewRoute ? <Check size={12} /> : '1'}</span>
            <span>Listing Details</span>
          </div>
          <span className="cp-step-divider" aria-hidden="true" />
          <div className={'cp-step' + (isReviewRoute ? ' active' : '')}>
            <span className="cp-step-badge">2</span>
            <span>{editingId ? 'Review & Save' : 'Review & Publish'}</span>
          </div>
        </div>
      </div>

      <Outlet />

      {successModal && (
        <SuccessModal
          title={successModal.isEdit ? 'Listing Updated!' : 'Listing Published!'}
          message={
            successModal.isEdit
              ? 'Your changes have been saved.'
              : 'Your listing is now live on the marketplace.'
          }
          primaryLabel="Go to My Listings"
          secondaryLabel="View in Marketplace"
          onPrimary={() => leaveSuccessModal('/my-listings')}
          onSecondary={() =>
            leaveSuccessModal(
              successModal.listingId
                ? `/listing/${successModal.listingId}`
                : '/marketplace'
            )
          }
          onClose={() => leaveSuccessModal('/my-listings')}
        />
      )}

      {/* Toast Notification */}
      <div className={'cp-toast' + (toast ? ' show' : '')}>{toast}</div>
    </div>
  );
}
