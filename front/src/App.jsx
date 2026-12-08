import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import Marketplace from './pages/Marketplace';
import ListingDetail from './pages/ListingDetail';
import CreateListingLayout from './components/CreateListingLayout';
import CreatePost from './pages/CreatePost';
import ReviewListing from './pages/ReviewListing';
import MyListings from './pages/MyListings';
import MyClaims from './pages/MyClaims';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';
import { CreateListingProvider } from './context/CreateListingContext';

/**
 * Requires the user to be logged in.
 * If not logged in → redirect to /marketplace (guest browse).
 */
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/marketplace" replace />;
  return children;
}

export default function App() {
  return (
    <CreateListingProvider>
      <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Legacy route redirected to marketplace */}
      <Route path="/complete-profile" element={<Navigate to="/marketplace" replace />} />

      <Route element={<AppLayout />}>
        {/* Public — guests may browse */}
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/listing/:id" element={<ListingDetail />} />
        <Route path="/item/:id" element={<ListingDetail />} />

        {/* Protected — accessible right away even with empty profile */}
        <Route path="/create-listing" element={<ProtectedRoute><CreateListingLayout /></ProtectedRoute>}>
          <Route index element={<CreatePost />} />
          <Route path="review" element={<ReviewListing />} />
        </Route>
        <Route path="/create-post" element={<Navigate to="/create-listing" replace />} />
        <Route path="/my-listings" element={<ProtectedRoute><MyListings /></ProtectedRoute>} />
        <Route path="/my-claims" element={<ProtectedRoute><MyClaims /></ProtectedRoute>} />
        <Route path="/my-requests" element={<Navigate to="/my-claims?view=mine" replace />} />
        <Route path="/incoming-requests" element={<Navigate to="/my-claims?view=incoming" replace />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CreateListingProvider>
  );
}
