import { useEffect, useState, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Menu,
  X,
  Plus,
  Store,
  ClipboardList,
  Handshake,
  User,
  Building,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  ShieldCheck,
  BookOpen,
  Laptop
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUnreadNotificationCount } from '../lib/api';
import CountBadge from './CountBadge';
import { useClaimCounts } from '../hooks/useClaimCounts';
import Brand from './Brand';
import Avatar from './Avatar';
import ErrorBoundary from './ErrorBoundary';
import NotificationDropdown from './NotificationDropdown';

// Left sidebar navigation — all links for logged-in users
const LINKS = [
  { label: 'Marketplace', icon: Store, to: '/marketplace' },
  { label: 'My Listings', icon: ClipboardList, to: '/my-listings' },
  { label: 'My Claims', icon: Handshake, to: '/my-claims' },
  { label: 'Profile', icon: User, to: '/profile' },
];

// Navigation links visible to guests (browse only)
const GUEST_LINKS = [
  { label: 'Marketplace', icon: Store, to: '/marketplace' },
];

const readCollapsed = () => {
  try { return localStorage.getItem('sb_collapsed') === '1'; } catch { return false; }
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { totalCount: claimsTotalCount, incomingCount: listingsIncomingCount } = useClaimCounts();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const [collapsed, setCollapsed] = useState(readCollapsed); // desktop: icons only
  const [drawer, setDrawer] = useState(false);               // for phone: slide-in menu
  const [hubModal, setHubModal] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  // Sync search input with URL search
  const [topSearch, setTopSearch] = useState(searchParams.get('q') || '');

  useEffect(() => {
    setTopSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => { setDrawer(false); setNotifOpen(false); }, [pathname]); // close drawer & dropdown after navigating
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawer(false);
        setHubModal(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Poll unread notification count every ~30s (paused when tab is hidden)
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const pollUnread = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        return; // Pause polling when tab is hidden
      }
      getUnreadNotificationCount().then((count) => setUnreadCount(count));
    };

    pollUnread();
    const interval = setInterval(pollUnread, 30000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        pollUnread(); // Refresh immediately when user returns to tab
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', onClickOutside);
    }
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [notifOpen]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('sb_collapsed', next ? '1' : '0'); } catch { /* ignore */ }
  };

  const isCurrent = (to) => pathname === to;
  const onCreatePage =
    pathname === '/create-listing' ||
    pathname.startsWith('/create-listing/') ||
    pathname === '/create-post';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = topSearch.trim();
    if (trimmed) {
      nav(`/marketplace?q=${encodeURIComponent(trimmed)}`);
    } else {
      nav('/marketplace');
    }
  };

  const handleClearSearch = () => {
    setTopSearch('');
    if (pathname === '/marketplace') {
      nav('/marketplace');
    }
  };

  const out = (e) => {
    e.preventDefault();
    logout();
    nav('/login?logout=true');
  };

  // Which nav links to show depends on auth state
  const navLinks = user ? LINKS : GUEST_LINKS;

  return (
    <div className="main-tab">
      <aside className={'sidebar' + (collapsed ? ' collapsed' : '') + (drawer ? ' open' : '')}>
        <div className="sidebar-top">
          <div className="logo"><Brand /></div>

          {/* Create Listing button — only visible to logged-in users */}
          {user && (
            <button
              className={'create-btn' + (onCreatePage ? ' active' : '')}
              onClick={() => nav('/create-listing')}
              title="Create Listing"
            >
              <Plus size={18} strokeWidth={2.5} />
              <span className="sb-label">Create Listing</span>
            </button>
          )}

          {/* Functional Sidebar Navigation */}
          <nav className="navigation">
            {navLinks.map((l) => {
              const IconComp = l.icon;
              const badgeCount =
                l.label === 'My Claims'
                  ? claimsTotalCount
                  : l.label === 'My Listings'
                  ? listingsIncomingCount
                  : 0;

              return (
                <Link
                  key={l.label}
                  to={l.to}
                  title={l.label}
                  className={isCurrent(l.to) ? 'active' : ''}
                  aria-current={isCurrent(l.to) ? 'page' : undefined}
                >
                  <div className="sb-nav-icon-wrap">
                    <IconComp size={18} className="sb-nav-icon" />
                    <CountBadge count={badgeCount} className="sb-badge-collapsed" />
                  </div>
                  <span className="sb-label">{l.label}</span>
                  <CountBadge count={badgeCount} className="sb-badge-expanded" />
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          {/* User profile section — only visible to logged-in users */}
          {user ? (
            <>
              <div
                className="student-info"
                title="Click to view profile"
                onClick={() => nav('/profile')}
                style={{ cursor: 'pointer' }}
              >
                <Avatar name={user.name || '?'} size="md" />
                <div className="sb-label">
                  <strong>{user.name || '—'}</strong>
                  <small>{user.campus || 'Campus not set'}</small>
                </div>
              </div>

              <div className="sidebar-links">
                <button
                  type="button"
                  className="sb-text-btn"
                  title="BulSU Meneses Campus Hub"
                  onClick={() => setHubModal(true)}
                >
                  <Building size={16} />
                  <span className="sb-label">Campus Hub</span>
                </button>
                <a href="/login" title="Logout" onClick={out}>
                  <LogOut size={16} />
                  <span className="sb-label">Logout</span>
                </a>
              </div>
            </>
          ) : (
            /* Guest: show Campus Hub info + Log In link */
            <div className="sidebar-links">
              <button
                type="button"
                className="sb-text-btn"
                title="BulSU Meneses Campus Hub"
                onClick={() => setHubModal(true)}
              >
                <Building size={16} />
                <span className="sb-label">Campus Hub</span>
              </button>
              <Link to="/login" className="sb-guest-login-link">
                <LogOut size={16} />
                <span className="sb-label">Log In</span>
              </Link>
            </div>
          )}

          <button
            className="sb-collapse"
            onClick={toggleCollapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar width"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            <span className="sb-label">{collapsed ? 'Expand' : 'Collapse'}</span>
          </button>
        </div>
      </aside>

      {drawer && <div className="sb-backdrop" onClick={() => setDrawer(false)}></div>}

      <main className="main-content">
        <header className="topbar">
          <div className="top-left">
            <button
              className="sb-burger"
              aria-label="Open menu"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
            >
              <Menu size={22} />
            </button>
          </div>

          <form className="top-search" onSubmit={handleSearchSubmit} role="search">
            <Search size={16} className="top-search-icon" />
            <input
              type="search"
              value={topSearch}
              onChange={(e) => {
                setTopSearch(e.target.value);
                if (pathname === '/marketplace') {
                  nav(`/marketplace${e.target.value ? `?q=${encodeURIComponent(e.target.value)}` : ''}`, { replace: true });
                }
              }}
              placeholder="Search textbooks, uniforms, course supplies, calculators..."
              aria-label="Search campus listings"
            />
            {topSearch && (
              <button
                type="button"
                className="top-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search input"
              >
                <X size={14} />
              </button>
            )}
          </form>

          <div className="top-right">
            {user ? (
              /* Logged-in: show notification bell + user profile chip */
              <>
                <div className="notification-wrapper" ref={notifRef}>
                  <button
                    type="button"
                    className={'notification-button' + (notifOpen ? ' active' : '')}
                    title="Notifications"
                    aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
                    aria-expanded={notifOpen}
                    onClick={() => setNotifOpen((prev) => !prev)}
                  >
                    <Bell size={19} />
                    {unreadCount > 0 && (
                      <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                    )}
                  </button>
                  {notifOpen && (
                    <NotificationDropdown
                      onClose={() => setNotifOpen(false)}
                      unreadCount={unreadCount}
                      onUnreadCountChange={setUnreadCount}
                    />
                  )}
                </div>
                <div
                  className="user-profile"
                  onClick={() => nav('/profile')}
                  style={{ cursor: 'pointer' }}
                  title="View Student Profile"
                >
                  <Avatar name={user.name || '?'} size="md" />
                  <div className="profile-details">
                    <strong>{user.name || '—'}</strong>
                    <small>{user.campus || 'Campus not set'}</small>
                  </div>
                </div>
              </>
            ) : (
              /* Guest: single Log In button, matching the site's primary button style */
              <Link to="/login" className="topbar-guest-login">
                Log In
              </Link>
            )}
          </div>
        </header>

        <ErrorBoundary key={onCreatePage ? '/create-listing' : pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Campus Hub Modal */}
      {hubModal && (
        <div className="modal-backdrop" onClick={() => setHubModal(false)}>
          <div className="modal-card campus-hub-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="campus-badge">CAMPUS DIRECTORY</span>
                <h3>BulSU Meneses Campus Hub</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setHubModal(false)} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p>BulSU Meneses Campus (Matungao, Bulakan, Bulacan) designated safe trading zones &amp; key contacts:</p>
              <div className="hub-zones">
                <div className="hub-zone-item">
                  <Building size={20} color="#7b1113" />
                  <div>
                    <strong>Canteen</strong>
                    <small>Primary student meetup spot with tables and chairs.</small>
                  </div>
                </div>
                <div className="hub-zone-item">
                  <BookOpen size={20} color="#7b1113" />
                  <div>
                    <strong>Campus Library Lobby (2nd Floor)</strong>
                    <small>Quiet, secure area for inspecting academic books and supplies.</small>
                  </div>
                </div>
                <div className="hub-zone-item">
                  <Laptop size={20} color="#7b1113" />
                  <div>
                    <strong>IT, BIT & HM Department Hallways</strong>
                    <small>Convenient for course materials, lab uniforms, culinary tools, and tech supplies.</small>
                  </div>
                </div>
              </div>
              <div className="hub-help">
                <ShieldCheck size={18} color="#15803d" />
                <small>BulSU TradeSpace Support Team: <strong>+63 908-240-3711</strong> &middot;Mon-Sat 7:00 AM - 6:00 PM</small>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-primary" onClick={() => setHubModal(false)}>Close Hub</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
