import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  getMyListings,
  getListing,
  getListingAvailability,
  upsertListing,
  removeListing,
  setListingStatus,
  uploadImages,
  notifyListingsUpdated,
} from '../lib/api';
import { CATS, COLLEGES, CONDITIONS } from '../lib/listing';

export const CATEGORIES = CATS.filter((c) => c !== 'All');
export const BLANK = {
  title: '',
  category: CATEGORIES[0],
  college: COLLEGES[0],
  campus: 'Meneses Campus',
  condition: CONDITIONS[0],
  price: '',
  desc: '',
};
export const MAX_FILES = 1;
export const MAX_MB = 5;

export const WEEKDAYS = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

export const TIME_OPTIONS = [
  { value: '08:00', label: '8:00 AM' },
  { value: '08:30', label: '8:30 AM' },
  { value: '09:00', label: '9:00 AM' },
  { value: '09:30', label: '9:30 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '10:30', label: '10:30 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '12:30', label: '12:30 PM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '13:30', label: '1:30 PM' },
  { value: '14:00', label: '2:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '15:30', label: '3:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '16:30', label: '4:30 PM' },
  { value: '17:00', label: '5:00 PM' },
];

const CreateListingContext = createContext(null);

export const useCreateListing = () => useContext(CreateListingContext);

/**
 * Holds the Create/Edit Listing draft state (text fields, selected File, and
 * object URL) above <Routes> so transitions between /create-listing and
 * /create-listing/review never lose state even when route outlets remount.
 */
export function CreateListingProvider({ children }) {
  const { user } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const isInCreateFlow =
    pathname === '/create-listing' || pathname === '/create-listing/review';
  const isReviewRoute = pathname === '/create-listing/review';
  const editId = isInCreateFlow ? searchParams.get('edit') : null;

  const [f, setF] = useState(BLANK);
  const [type, setType] = useState('For Sale');
  const [files, setFiles] = useState([]);
  const [blobPreviewUrl, setBlobPreviewUrl] = useState('');
  const [existingImages, setExistingImages] = useState([]);
  const [bad, setBad] = useState({});
  const [posts, setPosts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState('');
  const [over, setOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reviewReady, setReviewReady] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successModal, setSuccessModal] = useState(null); // { isEdit: boolean, listingId: number|string|null }
  const [editError, setEditError] = useState(null);

  // Meetup Schedule Fields
  const [selectedDays, setSelectedDays] = useState([]); // 0-6
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [preferredLocation, setPreferredLocation] = useState('');

  const fileRef = useRef(null);
  const timer = useRef(null);
  const submitLockRef = useRef(false);
  const uploadedFileCacheRef = useRef(new WeakMap());
  const blobPreviewUrlRef = useRef('');
  const prevEditIdRef = useRef(editId);
  const wasInCreateFlowRef = useRef(isInCreateFlow);

  const replaceSelectedFile = useCallback((fileOrNull) => {
    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
      blobPreviewUrlRef.current = '';
    }
    if (fileOrNull) {
      const nextUrl = URL.createObjectURL(fileOrNull);
      blobPreviewUrlRef.current = nextUrl;
      setFiles([fileOrNull]);
      setBlobPreviewUrl(nextUrl);
    } else {
      setFiles([]);
      setBlobPreviewUrl('');
    }
  }, []);

  // Only revoke any remaining object URL if the provider itself unmounts
  useEffect(() => {
    return () => {
      if (blobPreviewUrlRef.current) {
        URL.revokeObjectURL(blobPreviewUrlRef.current);
        blobPreviewUrlRef.current = '';
      }
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await getMyListings();
      setPosts(res);
    } catch {
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setPosts([]);
      return;
    }
    refresh();
    const handleUpdate = () => refresh();
    window.addEventListener('tradespace:listings-updated', handleUpdate);
    return () => window.removeEventListener('tradespace:listings-updated', handleUpdate);
  }, [user, refresh]);

  const reset = useCallback(() => {
    setF(BLANK);
    setType('For Sale');
    replaceSelectedFile(null);
    setExistingImages([]);
    setBad({});
    setSelectedDays([]);
    setStartTime('08:00');
    setEndTime('17:00');
    setPreferredLocation('');
    setEditingId(null);
    setReviewReady(false);
    setSubmitError('');
    setSuccessModal(null);
    setEditError(null);
  }, [replaceSelectedFile]);

  // Clear the draft only when the user clearly leaves the create-listing flow
  useEffect(() => {
    const wasInFlow = wasInCreateFlowRef.current;
    wasInCreateFlowRef.current = isInCreateFlow;

    if (wasInFlow && !isInCreateFlow) {
      reset();
    }
  }, [isInCreateFlow, reset]);

  const loadListingDetails = useCallback(async (item) => {
    setEditingId(item.id);
    replaceSelectedFile(null);
    setBad({});
    setReviewReady(false);
    setSubmitError('');
    setF({
      title: item.title,
      category: item.category || CATEGORIES[0],
      college: item.college || COLLEGES[0],
      campus: item.campus || 'Meneses Campus',
      condition: item.condition || CONDITIONS[0],
      price: item.price ? Number(item.price).toLocaleString('en-PH') : '',
      desc: item.description || '',
    });
    setType(item.type || 'For Sale');
    setExistingImages(item.images?.length ? [item.images[0]] : []);
    setPreferredLocation(item.preferredLocation || '');

    try {
      const avail = await getListingAvailability(item.id);
      if (avail?.weeklyRules?.length) {
        const days = Array.from(new Set(avail.weeklyRules.map((r) => r.dayOfWeek)));
        setSelectedDays(days);
        setStartTime(avail.weeklyRules[0].startTime || '08:00');
        setEndTime(avail.weeklyRules[0].endTime || '17:00');
      } else {
        setSelectedDays([]);
        setStartTime('08:00');
        setEndTime('17:00');
      }
    } catch {
      setSelectedDays([]);
    }
  }, [replaceSelectedFile]);

  // Load edit target only when there is no draft yet for that listing ID
  useEffect(() => {
    if (!isInCreateFlow) {
      prevEditIdRef.current = null;
      return;
    }

    const prevEditId = prevEditIdRef.current;
    prevEditIdRef.current = editId;

    if (!editId) {
      if (prevEditId) {
        reset();
      }
      return;
    }

    // Keep unsaved changes when returning from /create-listing/review?edit=ID
    if (editingId && String(editingId) === String(editId)) {
      return;
    }

    const numId = parseInt(editId, 10);
    if (isNaN(numId)) {
      setEditError('Invalid listing ID. Please go back to My Listings and try again.');
      return;
    }

    let cancelled = false;
    (async () => {
      const item = await getListing(numId);
      if (cancelled) return;

      if (!item) {
        setEditError('This listing could not be found. It may have been deleted.');
        return;
      }

      const currentUserId = user?.id;
      const sellerId = item.seller?.id ?? item.sellerId;
      if (currentUserId && sellerId && String(currentUserId) !== String(sellerId)) {
        setEditError('You do not have permission to edit this listing.');
        return;
      }

      setEditError(null);
      loadListingDetails(item);
    })();

    return () => {
      cancelled = true;
    };
  }, [isInCreateFlow, editId, user?.id, editingId, reset, loadListingDetails]);

  const say = (m) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 3000);
  };

  const field = (k) => ({
    value: f[k],
    onChange: (e) => {
      const val = e.target.value;
      setF((prev) => ({ ...prev, [k]: val }));
      if (bad[k]) {
        setBad((prev) => ({ ...prev, [k]: false }));
      }
    },
  });

  const handlePriceChange = (e) => {
    const raw = e.target.value.replace(/,/g, '');
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      const parts = raw.split('.');
      const intPart = parts[0] ? Number(parts[0]).toLocaleString('en-PH') : '';
      const formatted = parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
      setF((prev) => ({ ...prev, price: formatted }));
      if (bad.price) {
        setBad((prev) => ({ ...prev, price: false }));
      }
    }
  };

  const toggleDay = (dayNum) => {
    if (selectedDays.includes(dayNum)) {
      setSelectedDays(selectedDays.filter((d) => d !== dayNum));
    } else {
      setSelectedDays([...selectedDays, dayNum].sort((a, b) => a - b));
    }
  };

  const scheduleSummary = useMemo(() => {
    const formatTime = (t) => {
      const opt = TIME_OPTIONS.find((o) => o.value === t);
      return opt ? opt.label : t;
    };

    const dayLabels = WEEKDAYS.filter((w) => selectedDays.includes(w.day)).map((w) => w.label);
    const daysText = dayLabels.length > 0 ? dayLabels.join(', ') : 'Any day (Default)';
    const timeText = `${formatTime(startTime)} to ${formatTime(endTime)}`;
    const locText = preferredLocation.trim() || 'On-campus';

    return `${daysText} · ${timeText} · ${locText}`;
  }, [selectedDays, startTime, endTime, preferredLocation]);

  const addFiles = (list) => {
    if (!list || list.length === 0) return;
    if (list.length > 1) {
      say('Only 1 image is allowed for a listing.');
      return;
    }
    const x = list[0];
    if (!x.type.startsWith('image/')) {
      say('Please select an image file (PNG, JPG, or WEBP).');
      return;
    }
    if (x.size > MAX_MB * 1024 * 1024) {
      say(x.name + ' is over 5MB limit.');
      return;
    }
    replaceSelectedFile(x);
    setExistingImages([]);
    if (bad.photo) {
      setBad((prev) => ({ ...prev, photo: false }));
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const getValidationMap = (publish) => {
    const locTrimmed = preferredLocation.trim();
    const locInvalid = locTrimmed.length > 0 && (locTrimmed.length < 3 || locTrimmed.length > 100);
    const timeInvalid = endTime <= startTime;
    const numPrice = Number(String(f.price).replace(/,/g, ''));
    const totalImages = files.length + existingImages.length;

    return {
      locInvalid,
      timeInvalid,
      b: {
        title: f.title.trim().length < (publish ? 5 : 1),
        category: publish && (!f.category || !CATEGORIES.includes(f.category)),
        price: publish && type === 'For Sale' && !(numPrice > 0),
        photo: publish && totalImages !== 1,
        preferredLocation: locInvalid,
        timeWindow: timeInvalid,
      },
    };
  };

  const canReview = useMemo(() => {
    const { b } = getValidationMap(true);
    return !Object.values(b).some(Boolean);
  }, [f, type, files, existingImages, preferredLocation, startTime, endTime]);

  const validate = (publish) => {
    const { locInvalid, timeInvalid, b } = getValidationMap(publish);
    setBad(b);

    if (locInvalid) {
      say('Preferred meetup place must be between 3 and 100 characters.');
      return false;
    }
    if (timeInvalid) {
      say('Available end time must be after start time.');
      return false;
    }

    return !Object.values(b).some(Boolean);
  };

  const activeEditId = editId || (editingId ? String(editingId) : null);

  const handleReviewListing = (e) => {
    if (e) e.preventDefault();
    if (!validate(true)) {
      say('Please complete the required fields marked in red.');
      return;
    }
    setSubmitError('');
    setReviewReady(true);
    const reviewUrl = activeEditId
      ? `/create-listing/review?edit=${encodeURIComponent(activeEditId)}`
      : '/create-listing/review';
    nav(reviewUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToEdit = () => {
    setSubmitError('');
    const editUrl = activeEditId
      ? `/create-listing?edit=${encodeURIComponent(activeEditId)}`
      : '/create-listing';
    nav(editUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    reset();
    if (editId) {
      nav('/create-listing', { replace: true });
    }
  };

  const submit = async (status) => {
    if (submitLockRef.current || uploading || successModal) return;

    if (!validate(status === 'active')) {
      return say('Please complete the required fields marked in red.');
    }

    submitLockRef.current = true;
    setUploading(true);
    setSubmitError('');

    try {
      let uploadedUrls = [];
      if (files.length > 0) {
        const selectedFile = files[0];
        const cachedUrl = uploadedFileCacheRef.current.get(selectedFile);
        if (cachedUrl) {
          uploadedUrls = [cachedUrl];
        } else {
          uploadedUrls = await uploadImages(files);
          if (!Array.isArray(uploadedUrls) || uploadedUrls.length === 0 || !uploadedUrls[0]) {
            throw new Error('Image upload failed. Please try uploading your photo again.');
          }
          uploadedFileCacheRef.current.set(selectedFile, uploadedUrls[0]);
        }
      }

      const combinedImages = files.length > 0 ? uploadedUrls.slice(0, 1) : existingImages.slice(0, 1);

      const item = {
        ...(editingId ? { id: Number(editingId) } : {}),
        status,
        title: f.title.trim(),
        category: f.category,
        college: f.college,
        campus: f.campus || user?.campus || 'Meneses Campus',
        condition: f.condition,
        description: f.desc.trim(),
        type,
        price: type === 'Giveaway' ? 0 : Number(String(f.price).replace(/,/g, '')) || 0,
        images: combinedImages.length > 0 ? combinedImages : [],
        preferredLocation: preferredLocation.trim() || null,
        schedule: selectedDays.length > 0 ? {
          days: selectedDays,
          startTime,
          endTime,
        } : null,
        seller: user?.name || 'Juan Dela Cruz',
        createdAt: new Date().toISOString(),
      };

      const wasEditing = !!editingId;
      const result = await upsertListing(item);
      if (!result?.ok) {
        const errMsg = result?.error || 'Failed to save listing. Please check your connection and try again.';
        setSubmitError(errMsg);
        say(errMsg);
        return;
      }

      notifyListingsUpdated(); // refresh Marketplace, Profile, MyListings without manual reload

      if (status === 'draft') {
        reset();
        await refresh();
        say('Draft saved to My Listings.');
        return;
      }

      const savedId = result?.data?.id ?? (wasEditing ? editingId : null);
      setSuccessModal({ isEdit: wasEditing, listingId: savedId });
    } catch (err) {
      const errMsg = err?.message || 'Failed to upload photo or save listing. Please try again.';
      setSubmitError(errMsg);
      say(errMsg);
    } finally {
      submitLockRef.current = false;
      setUploading(false);
    }
  };

  const leaveSuccessModal = (targetPath) => {
    reset();
    nav(targetPath);
  };

  const act = async (p, a) => {
    if (a === 'del') {
      if (!window.confirm(`Delete "${p.title}"?`)) return;
      await removeListing(p.id);
      say('Listing removed.');
    } else if (a === 'sold') {
      await setListingStatus(p.id, p.status === 'sold' ? 'active' : 'sold');
      say(p.status === 'sold' ? 'Listing marked as active.' : 'Listing marked as completed/sold.');
    } else {
      nav(`/create-listing?edit=${p.id}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    refresh();
  };

  const urls = blobPreviewUrl ? [blobPreviewUrl] : [];
  const previewImage = blobPreviewUrl || existingImages[0];
  const reviewPreviewItem = {
    title: f.title.trim(),
    category: f.category,
    college: f.college,
    campus: f.campus || user?.campus || 'Meneses Campus',
    condition: f.condition,
    description: f.desc.trim(),
    type,
    price: type === 'Giveaway' ? 0 : Number(String(f.price).replace(/,/g, '')) || 0,
    images: previewImage ? [previewImage] : [],
    preferredLocation: preferredLocation.trim() || null,
    seller: user?.name || 'Juan Dela Cruz',
  };

  const value = {
    user,
    f,
    type,
    setType,
    files,
    clearSelectedFile: () => replaceSelectedFile(null),
    existingImages,
    setExistingImages,
    bad,
    setBad,
    posts,
    editingId,
    editId,
    activeEditId,
    isReviewRoute,
    toast,
    over,
    setOver,
    uploading,
    reviewReady,
    canReview,
    submitError,
    successModal,
    editError,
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
    reviewPreviewItem,
    scheduleSummary,
    field,
    handlePriceChange,
    toggleDay,
    addFiles,
    handleReviewListing,
    handleBackToEdit,
    handleCancelEdit,
    submit,
    leaveSuccessModal,
    act,
  };

  return (
    <CreateListingContext.Provider value={value}>
      {children}
    </CreateListingContext.Provider>
  );
}
