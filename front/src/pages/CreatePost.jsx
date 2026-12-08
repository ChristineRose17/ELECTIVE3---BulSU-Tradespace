import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, ClipboardList, Clock } from 'lucide-react';
import { BTN, priceText, formatPeso, CAMPUSES, COLLEGES, CONDITIONS, TYPES, filterUserListings } from '../lib/listing';
import { getListingImageUrl, handleListingImageError } from '../lib/image';
import { CATEGORIES, TIME_OPTIONS, WEEKDAYS, useCreateListing } from '../context/CreateListingContext';

const STATUS = { active: 'Active', sold: 'Sold', draft: 'Draft' };

export default function CreatePost() {
  const nav = useNavigate();
  const { hash } = useLocation();
  const {
    user,
    f,
    type,
    setType,
    clearSelectedFile,
    existingImages,
    setExistingImages,
    bad,
    setBad,
    posts,
    editingId,
    over,
    setOver,
    uploading,
    successModal,
    selectedDays,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    preferredLocation,
    setPreferredLocation,
    fileRef,
    urls,
    previewImage,
    scheduleSummary,
    field,
    handlePriceChange,
    toggleDay,
    addFiles,
    handleReviewListing,
    handleCancelEdit,
    submit,
    act,
  } = useCreateListing();

  useEffect(() => {
    if (hash === '#myPosts') {
      document.getElementById('myPosts')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash, posts.length]);

  return (
    <div className="cp-grid">
      <form noValidate onSubmit={handleReviewListing}>
        {/* Section 1: Photos */}
        <section className={'cp-card' + (bad.photo ? ' invalid' : '')}>
          <h2><span className="cp-num">1</span> Photo &amp; Proof of Item</h2>
          <div
            className={'cp-drop' + (over ? ' over' : '')}
            onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={(e) => { e.preventDefault(); setOver(false); }}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              addFiles(e.dataTransfer.files);
            }}
          >
            <i className="fa-regular fa-image"></i><br />
            Drag &amp; drop item photo here, or{' '}
            <a role="button" tabIndex={0} onClick={() => fileRef.current.click()}>
              browse campus files
            </a>
            <small>PNG, JPG or WEBP. 1 image only, max 5MB.</small>
            <input
              type="file"
              ref={fileRef}
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => addFiles(e.target.files)}
            />
          </div>
          <div className="cp-err">Add a photo of the item.</div>

          {/* Thumbnail Preview */}
          <div className="cp-thumbs">
            {existingImages.slice(0, 1).map((u, i) => (
              <div className="cp-thumb" key={'ex-' + i}>
                <img
                  src={getListingImageUrl(u)}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={handleListingImageError}
                />
                <button
                  type="button"
                  className="x"
                  aria-label="Remove photo"
                  onClick={() => setExistingImages([])}
                >
                  &times;
                </button>
              </div>
            ))}
            {urls.slice(0, 1).map((u) => (
              <div className="cp-thumb" key={u}>
                <img src={u} alt="" />
                <button
                  type="button"
                  className="x"
                  aria-label="Remove photo"
                  onClick={clearSelectedFile}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Specifications */}
        <section className="cp-card">
          <h2><span className="cp-num">2</span> Listing Specifications</h2>
          <div className={'cp-field' + (bad.title ? ' invalid' : '')}>
            <label htmlFor="title">Item or Service Title * <span>{f.title.length} / 80</span></label>
            <input
              id="title"
              maxLength={80}
              placeholder="e.g. Casio Scientific Calculator fx-991EX PLUS"
              {...field('title')}
            />
            <div className="cp-err">Enter a title of at least 5 characters.</div>
          </div>

          <div className="cp-row">
            <div className={'cp-field' + (bad.category ? ' invalid' : '')}>
              <label htmlFor="category">Category *</label>
              <select id="category" {...field('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="cp-err">Select a listing category.</div>
            </div>
            <div className="cp-field">
              <label htmlFor="campus">Campus *</label>
              <select id="campus" {...field('campus')}>
                {CAMPUSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="cp-row">
            <div className="cp-field">
              <label htmlFor="college">College / Dept</label>
              <select id="college" {...field('college')}>
                {COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="cp-field">
              <label htmlFor="condition">Condition</label>
              <select id="condition" {...field('condition')}>
                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="cp-row">
            <div className={'cp-field' + (bad.price ? ' invalid' : '')}>
              <label htmlFor="price">
                Price (PHP) {type === 'Giveaway' ? '(Free)' : '*'}
              </label>
              <input
                id="price"
                type="text"
                inputMode="numeric"
                placeholder="550"
                disabled={type === 'Giveaway'}
                value={f.price}
                onChange={handlePriceChange}
              />
              <div className="cp-err">Enter a valid price for items that are for sale.</div>
            </div>
            <div className="cp-field">
              <label>Transaction Type *</label>
              <div className="cp-seg">
                {TYPES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={type === t ? 'active' : ''}
                    onClick={() => setType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cp-field">
            <label htmlFor="desc">Description</label>
            <textarea
              id="desc"
              rows="3"
              placeholder="Tell fellow BulSUans about the item: age, inclusions, reason for trading, and preferred campus meetup area."
              {...field('desc')}
            />
          </div>
        </section>

        {/* Section 3: Meetup Schedule */}
        <section className="cp-card">
          <h2><span className="cp-num">3</span> Meetup Schedule</h2>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: -8, marginBottom: 16 }}>
            Buyers can only book within the days and times you set below.
          </p>

          {/* Available Days */}
          <div className="cp-field" style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Available Days</span>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                {selectedDays.length === 0 ? 'Any day (Default)' : `${selectedDays.length} day(s) selected`}
              </span>
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
              {WEEKDAYS.map((w) => {
                const isSelected = selectedDays.includes(w.day);
                return (
                  <button
                    type="button"
                    key={w.day}
                    onClick={() => toggleDay(w.day)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: isSelected ? '1.5px solid #8b1023' : '1px solid #cbd5e1',
                      background: isSelected ? '#8b1023' : '#fff',
                      color: isSelected ? '#fff' : '#475569',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Available Time Window */}
          <div className={'cp-row' + (bad.timeWindow ? ' invalid' : '')}>
            <div className="cp-field">
              <label htmlFor="sched-start">Available Start Time</label>
              <select
                id="sched-start"
                value={startTime}
                onChange={(e) => {
                  const newStart = e.target.value;
                  setStartTime(newStart);
                  if (newStart >= endTime) {
                    const nextIdx = TIME_OPTIONS.findIndex((o) => o.value === newStart);
                    if (nextIdx !== -1 && nextIdx + 1 < TIME_OPTIONS.length) {
                      setEndTime(TIME_OPTIONS[nextIdx + 1].value);
                    }
                  }
                  if (bad.timeWindow) setBad((prev) => ({ ...prev, timeWindow: false }));
                }}
              >
                {TIME_OPTIONS.filter((o) => o.value !== '17:00').map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="cp-field">
              <label htmlFor="sched-end">Available End Time</label>
              <select
                id="sched-end"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (bad.timeWindow) setBad((prev) => ({ ...prev, timeWindow: false }));
                }}
              >
                {TIME_OPTIONS.filter((o) => o.value > startTime).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <div className="cp-err">End time must be after start time.</div>
            </div>
          </div>

          {/* Preferred Meetup Place */}
          <div className={'cp-field' + (bad.preferredLocation ? ' invalid' : '')} style={{ marginTop: 12 }}>
            <label htmlFor="preferredLocation" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Preferred Meetup Place (Optional)</span>
              <span style={{ fontSize: 12, color: '#64748b' }}>{preferredLocation.length} / 100</span>
            </label>
            <input
              id="preferredLocation"
              maxLength={100}
              placeholder="e.g. Meneses Gazebo"
              value={preferredLocation}
              onChange={(e) => {
                setPreferredLocation(e.target.value);
                if (bad.preferredLocation) setBad((prev) => ({ ...prev, preferredLocation: false }));
              }}
            />
            <div className="cp-err">Preferred meetup place must be between 3 and 100 characters.</div>
            <small style={{ color: '#64748b', fontSize: 12, marginTop: 4, display: 'block' }}>
              All trades are conducted on-campus.
            </small>
          </div>

          {/* Schedule Summary under Section 3 */}
          <div style={{
            marginTop: 16,
            padding: '12px 16px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            color: '#334155'
          }}>
            <Clock size={16} color="#8b1023" />
            <div>
              <span style={{ fontWeight: 600, color: '#8b1023' }}>Schedule Preview: </span>
              <span>{scheduleSummary}</span>
            </div>
          </div>
        </section>

        <div className="cp-actions">
          {editingId && (
            <button type="button" className="cp-btn ghost" onClick={handleCancelEdit} disabled={uploading || Boolean(successModal)}>
              Cancel Edit
            </button>
          )}
          <button type="button" className="cp-btn ghost" onClick={() => submit('draft')} disabled={uploading || Boolean(successModal)}>
            {uploading ? 'Saving...' : 'Save Draft'}
          </button>
          <button type="submit" className="cp-btn primary" disabled={uploading || Boolean(successModal)}>
            Review Listing
          </button>
        </div>
      </form>

      {/* Live Card Preview */}
      <aside className="cp-side">
        <div className="cp-pv-head">
          <b>Live Card Preview</b>
          <span>Real-time sync</span>
        </div>
        <div className="product-card">
          <div className="product-img">
            {previewImage && (
              <img
                src={getListingImageUrl(previewImage, { allowBlob: true })}
                alt={f.title || 'Listing preview'}
                referrerPolicy="no-referrer"
                onError={handleListingImageError}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )}
            <span className="product-tag">{f.category || 'General'}</span>
            <span className="product-price">{priceText(type, f.price)}</span>
          </div>
          <div className="product-body">
            <small>{(f.category !== 'Food' && f.category !== 'Services') ? f.condition : type} &middot; {f.campus}</small>
            <h3>{f.title || 'Your listing title will appear here'}</h3>
            <p>{f.desc || 'Item description and details will appear here.'}</p>
            <div className="product-seller">{user?.name || 'Juan Dela Cruz'} &middot; {f.campus}</div>
            <div style={{ marginTop: 8, padding: '8px 10px', background: '#f8fafc', borderRadius: 6, fontSize: 11, color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={13} color="#8b1023" />
              <span style={{ fontWeight: 500, lineHeight: 1.3 }}>{scheduleSummary}</span>
            </div>
            <button type="button" className="product-action" style={{ marginTop: 10 }}>
              {BTN[type] || 'Request Item'}
            </button>
          </div>
        </div>
      </aside>

      {/* Recent Listings Section with link to full My Listings */}
      <section className="cp-myposts" id="myPosts">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>My Recent Listings</h2>
          <button
            type="button"
            className="btn-outline"
            onClick={() => nav('/my-listings')}
            style={{ width: 'auto', padding: '6px 14px', fontSize: 12 }}
          >
            <ClipboardList size={15} />
            <span>Open Full My Listings</span>
          </button>
        </div>
        <div className="cp-posts">
          {!filterUserListings(posts, user).length && (
            <div className="cp-empty">
              No active listings yet. Fill in the form above to publish your first listing.
            </div>
          )}
          {filterUserListings(posts, user).map((p) => (
            <div className="cp-post" key={p.id}>
              <img
                src={getListingImageUrl(p)}
                alt={p.title || ''}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={handleListingImageError}
              />
              <div className="b">
                <h4>{p.title}</h4>
                <div className="meta">
                  {p.type === 'For Sale' ? '\u20B1 ' + formatPeso(p.price) : p.type} &middot; {p.condition} &middot; {p.campus}
                </div>
                <span className={'cp-status ' + p.status}>{STATUS[p.status]}</span>
                <div className="btns">
                  <button onClick={() => act(p, 'edit')}>Edit</button>
                  {p.status !== 'draft' && (
                    <button onClick={() => act(p, 'sold')}>
                      {p.status === 'sold' ? 'Relist' : 'Mark Sold'}
                    </button>
                  )}
                  <button onClick={() => act(p, 'del')}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
