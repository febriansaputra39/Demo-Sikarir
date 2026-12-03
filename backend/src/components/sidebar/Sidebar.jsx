import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Building2,
  CheckSquare,
  Cpu,
  Activity,
  BarChart3,
  FileText,
  GraduationCap,
  Award,
  Sparkles,
  Send,
  UserCheck,
  PlusCircle,
  FileSpreadsheet,
  X
} from 'lucide-react';

export function Sidebar({ isOpen = false, onClose }) {
  const { role } = useAuth();

  const adminNav = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Data Lowongan', path: '/admin/lowongan', icon: Briefcase },
    { label: 'Data Pencari Kerja', path: '/admin/pencari-kerja', icon: Users },
    { label: 'Data Perusahaan', path: '/admin/perusahaan', icon: Building2 },
    { label: 'Verifikasi Lowongan', path: '/admin/verifikasi', icon: CheckSquare },
    { label: 'Smart Matching AI', path: '/admin/smart-matching', icon: Cpu },
    { label: 'Pemantauan Karir', path: '/admin/pemantauan', icon: Activity },
    { label: 'Laporan & Statistik', path: '/admin/laporan', icon: BarChart3 }
  ];

  const pencariKerjaNav = [
    { label: 'Dashboard', path: '/pencari-kerja', icon: LayoutDashboard, end: true },
    { label: 'Cari Lowongan', path: '/pencari-kerja/lowongan', icon: Briefcase },
    { label: 'Lamaran Saya', path: '/pencari-kerja/lamaran', icon: Send },
    { label: 'Rekomendasi AI', path: '/pencari-kerja/rekomendasi', icon: Sparkles },
    { label: 'Profil Saya', path: '/pencari-kerja/profil', icon: Users },
    { label: 'Pendidikan', path: '/pencari-kerja/pendidikan', icon: GraduationCap },
    { label: 'Pengalaman Kerja', path: '/pencari-kerja/pengalaman', icon: Briefcase },
    { label: 'Keterampilan', path: '/pencari-kerja/keterampilan', icon: Award },
    { label: 'Aktivitas Karir', path: '/pencari-kerja/aktivitas', icon: Activity },
    { label: 'Generator CV ATS', path: '/pencari-kerja/cv', icon: FileText }
  ];

  const perusahaanNav = [
    { label: 'Dashboard', path: '/perusahaan', icon: LayoutDashboard, end: true },
    { label: 'Pasang Lowongan', path: '/perusahaan/tambah-lowongan', icon: PlusCircle },
    { label: 'Lowongan Saya', path: '/perusahaan/lowongan', icon: Briefcase },
    { label: 'Lamaran Masuk', path: '/perusahaan/lamaran-masuk', icon: FileSpreadsheet },
    { label: 'Kandidat Rekomendasi', path: '/perusahaan/kandidat', icon: UserCheck },
    { label: 'Profil Perusahaan', path: '/perusahaan/profil', icon: Building2 }
  ];

  const getNavLinks = () => {
    if (role === 'admin') return adminNav;
    if (role === 'Perusahaan') return perusahaanNav;
    return pencariKerjaNav;
  };

  const links = getNavLinks();

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`app-sidebar ${isOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="sidebar-brand-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>SiKarir Bontang</div>
              <div style={{ fontSize: '0.68rem', color: '#9bc4b6' }}>Pemantauan Karir • Bontang</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sidebar-close-btn"
            aria-label="Tutup menu navigasi"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-title">Menu Utama</span>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={handleLinkClick}
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div>Sistem Pemantauan Karir & AI Matching Terintegrasi.</div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
