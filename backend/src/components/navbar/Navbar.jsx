import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, ChevronDown, Sparkles, User, Briefcase, ShieldCheck, Menu, Check } from 'lucide-react';

const INITIAL_NOTIFICATIONS = [
  { id: 1, title: 'Lamaran baru masuk', time: '10 menit lalu', unread: true },
  { id: 2, title: 'Lowongan Anda berhasil diverifikasi', time: '1 jam lalu', unread: true },
  { id: 3, title: 'Hasil Smart Matching diperbarui', time: '1 hari lalu', unread: false }
];

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Administrator', icon: ShieldCheck, color: 'var(--danger-600)', path: '/admin' },
  { value: 'PencariKerja', label: 'Pencari Kerja', icon: User, color: 'var(--primary-600)', path: '/pencari-kerja' },
  { value: 'Perusahaan', label: 'Perusahaan (HRD)', icon: Briefcase, color: 'var(--info-600)', path: '/perusahaan' }
];

export function Navbar({ onToggleSidebar }) {
  const { user, role, logout, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const roleMenuRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (!showRoleMenu && !showNotifications) return;

    const handleClickOutside = (event) => {
      if (showRoleMenu && roleMenuRef.current && !roleMenuRef.current.contains(event.target)) {
        setShowRoleMenu(false);
      }
      if (showNotifications && notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowRoleMenu(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showRoleMenu, showNotifications]);

  const handleRoleSwitch = async (option) => {
    setShowRoleMenu(false);
    await loginDemo(option.value);
    navigate(option.path);
  };

  const handleMarkAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'admin':
        return <span className="navbar-brand-badge navbar-brand-badge--admin">Admin</span>;
      case 'Perusahaan':
        return <span className="navbar-brand-badge navbar-brand-badge--company">Perusahaan</span>;
      default:
        return <span className="navbar-brand-badge">Pencari Kerja</span>;
    }
  };

  return (
    <header className="app-navbar">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="navbar-menu-btn"
          aria-label="Buka menu navigasi"
        >
          <Menu size={18} aria-hidden="true" />
        </button>

        <div className="navbar-brand">
          <div className="navbar-brand-icon" aria-hidden="true">
            <Sparkles size={16} />
          </div>
          <span className="navbar-brand-text">SiKarir</span>
        </div>
        {getRoleBadge()}
      </div>

      <div className="navbar-actions">
        {/* Quick Role Switcher */}
        <div className="navbar-popover-wrap" ref={roleMenuRef}>
          <button
            type="button"
            onClick={() => {
              setShowRoleMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="btn btn-secondary btn-sm navbar-role-btn"
            title="Ganti peran untuk pengujian langsung"
            aria-haspopup="menu"
            aria-expanded={showRoleMenu}
          >
            <span className="navbar-role-text-full">
              Uji Peran: <strong>{role || 'PencariKerja'}</strong>
            </span>
            <span className="navbar-role-text-mobile">
              <strong>{role === 'Perusahaan' ? 'PT' : role === 'admin' ? 'Adm' : 'PK'}</strong>
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`navbar-role-chevron ${showRoleMenu ? 'is-open' : ''}`}
            />
          </button>

          {showRoleMenu && (
            <div className="navbar-popover navbar-popover--menu" role="menu" aria-label="Pilih peran demo">
              <div className="navbar-dropdown-label">Pilih Peran Demo</div>
              {ROLE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = (role || 'PencariKerja') === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitem"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleRoleSwitch(option)}
                    className={`navbar-dropdown-item ${isActive ? 'is-active' : ''}`}
                  >
                    <span className="navbar-dropdown-item-content">
                      <Icon size={16} color={option.color} aria-hidden="true" />
                      <span>{option.label}</span>
                    </span>
                    {isActive && <Check size={14} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="navbar-popover-wrap" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowRoleMenu(false);
            }}
            className="navbar-notif-btn"
            aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
            aria-haspopup="dialog"
            aria-expanded={showNotifications}
          >
            <Bell size={16} aria-hidden="true" />
            {unreadCount > 0 && <span className="navbar-notif-dot" aria-hidden="true" />}
          </button>

          {showNotifications && (
            <div
              className="navbar-popover navbar-popover--notif"
              role="dialog"
              aria-label="Daftar pemberitahuan"
            >
              <div className="navbar-notif-header">
                <span className="navbar-notif-heading">Pemberitahuan</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="navbar-notif-mark-btn"
                  >
                    Tandai dibaca
                  </button>
                )}
              </div>
              <div className="navbar-notif-list">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleMarkAsRead(n.id)}
                    className={`navbar-notif-item ${n.unread ? 'is-unread' : ''}`}
                  >
                    <div className="navbar-notif-title">{n.title}</div>
                    <div className="navbar-notif-time">{n.time}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill & Logout */}
        <div className="flex items-center gap-2">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt={user?.name || 'User'}
            className="navbar-user-avatar"
          />
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.name || 'Tamu'}</span>
            <span className="navbar-user-email">{user?.email || 'user@example.com'}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="navbar-logout-btn"
            title="Keluar dari akun"
            aria-label="Keluar"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
