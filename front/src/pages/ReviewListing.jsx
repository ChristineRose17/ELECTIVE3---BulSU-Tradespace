import { Navigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, Loader2 } from 'lucide-react';
import ListingDetailsCard from '../components/ListingDetailsCard';
import { useCreateListing } from '../context/CreateListingContext';

export default function ReviewListing() {
  const {
    user,
    editingId,
    activeEditId,
    uploading,
    reviewReady,
    canReview,
    submitError,
    successModal,
    reviewPreviewItem,
    scheduleSummary,
    handleBackToEdit,
    submit,
  } = useCreateListing();

  // Direct visits or page refreshes have no listing data in memory — return to Step 1
  if (!reviewReady || !canReview) {
    const fallbackUrl = activeEditId
      ? `/create-listing?edit=${encodeURIComponent(activeEditId)}`
      : '/create-listing';
    return <Navigate to={fallbackUrl} replace />;
  }

  return (
    <div className="cp-review-wrap">
      <div className="cp-review-banner">
        <Eye size={16} color="#8b1023" style={{ flexShrink: 0 }} />
        <span>
          {editingId
            ? 'This is how buyers will see your updated listing. No changes are saved until you click Save Changes.'
            : 'This is how buyers will see your listing. Your photo and details are not uploaded or published until you confirm.'}
        </span>
      </div>

      <ListingDetailsCard
        listing={reviewPreviewItem}
        sellerName={user?.name || 'Juan Dela Cruz'}
        meetupScheduleText={scheduleSummary}
        isPreview
      />

      {submitError && (
        <div className="cp-review-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>{editingId ? 'Could not save changes' : 'Could not publish listing'}</strong>
            <p>{submitError}</p>
          </div>
        </div>
      )}

      <div className="cp-review-actions">
        <button
          type="button"
          className="cp-btn ghost cp-review-btn"
          disabled={uploading || Boolean(successModal)}
          onClick={handleBackToEdit}
        >
          <ArrowLeft size={15} />
          <span>Back to Edit</span>
        </button>
        <button
          type="button"
          className="cp-btn primary cp-review-btn"
          disabled={uploading || Boolean(successModal)}
          onClick={() => submit('active')}
        >
          {uploading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>{editingId ? 'Saving Changes...' : 'Publishing...'}</span>
            </>
          ) : (
            <span>{editingId ? 'Save Changes' : 'Publish Listing'}</span>
          )}
        </button>
      </div>
    </div>
  );
}
