import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NotificationContext } from '../contexts/NotificationContext';
import { validateLoginForm } from '../utils/validation';
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  Building2,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

export function Login() {
  const navigate = useNavigate();
  const { login, loginDemo } = useAuth();
  const notify = useContext(NotificationContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingRole, setLoadingRole] = useState(null);

  const loading = loadingRole !== null;

  const redirectByRole = (role) => {
    const normalizedRole = role?.toLowerCase();
    if (normalizedRole === 'admin') navigate('/admin');
    else if (normalizedRole === 'perusahaan') navigate('/perusahaan');
    else navigate('/pencari-kerja');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const cleanEmail = email.trim();
    const validation = validateLoginForm({ email: cleanEmail, password });
    if (!validation.isValid) {
      setErrors(validation.errors);
      notify?.error('Mohon periksa kembali email dan kata sandi Anda.');
      return;
    }

    setErrors({});
    setLoadingRole('form');
    try {
      const user = await login(cleanEmail, password);
      notify?.success(`Selamat datang kembali, ${user.name}!`);
      redirectByRole(user.role);
    } catch (err) {
      const msg = err.message || 'Gagal masuk. Periksa email dan kata sandi Anda.';
      setServerError(msg);
      notify?.error(msg);
    } finally {
      setLoadingRole(null);
    }
  };

  const handleDemoLogin = async (role) => {
    if (loading) return;
    setServerError('');
    setErrors({});
    setLoadingRole(role);
    try {
      await loginDemo(role);
      notify?.success(`Login demo sebagai ${role} berhasil!`);
      redirectByRole(role);
    } catch (err) {
      const msg = err.message || 'Gagal melakukan login demo.';
      setServerError(msg);
      notify?.error(msg);
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="auth-layout">
      {/* Left Branding Showcase */}
      <div className="auth-brand-panel">
        <div className="auth-brand-logo">
          <div className="auth-brand-icon">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="auth-brand-name">SiKarir</h2>
            <div className="auth-brand-tagline">
              Sistem Pemantauan Karir &amp; Smart Matching
            </div>
          </div>
        </div>

        <div className="auth-brand-content">
          <div className="auth-brand-badge">
            <Sparkles size={14} /> Solusi Penyerapan Tenaga Kerja Nasional
          </div>
          <h1 className="auth-brand-title">
            Akselerasi Karir &amp; Temukan Talenta Terbaik dengan AI.
          </h1>
          <p className="auth-brand-desc">
            Pantau penyerapan kerja, sinkronisasi profil kompetensi, dan temukan kecocokan lowongan secara akurat dengan algoritma pencocokan multi-faktor.
          </p>

          <div className="auth-brand-highlights">
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">AI Match</div>
              <div className="auth-brand-stat-label">Skoring Multi-Faktor</div>
            </div>
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">ATS Ready</div>
              <div className="auth-brand-stat-label">Generator CV Otomatis</div>
            </div>
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">Real-Time</div>
              <div className="auth-brand-stat-label">Tracking Status Lamaran</div>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          © 2026 Sistem Pemantauan Karir. Seluruh Hak Cipta Dilindungi.
        </div>
      </div>

      {/* Right Login Card */}
      <div className="auth-form-panel">
        <div className="auth-card-wrapper">
          {/* Mobile Brand Header */}
          <div className="auth-mobile-header">
            <div className="auth-brand-logo">
              <div className="auth-brand-icon auth-brand-icon--mobile">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="auth-mobile-name">SiKarir</h2>
                <div className="auth-mobile-tagline">Sistem Pemantauan Karir</div>
              </div>
            </div>
          </div>

          <h2 className="auth-title">Masuk ke Akun</h2>
          <p className="auth-subtitle">
            Masukkan kredensial akun Anda atau gunakan akses demo cepat untuk mengakses dashboard.
          </p>

          {/* Quick Demo Logins */}
          <div>
            <div className="auth-demo-label">Masuk Cepat (Akses Demo 1-Klik):</div>
            <div className="auth-demo-grid">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('admin')}
                className="auth-demo-btn"
              >
                <ShieldCheck size={18} className="auth-demo-icon--admin" />
                <span>{loadingRole === 'admin' ? 'Memuat...' : 'Admin'}</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('PencariKerja')}
                className="auth-demo-btn"
              >
                <User size={18} className="auth-demo-icon--seeker" />
                <span>{loadingRole === 'PencariKerja' ? 'Memuat...' : 'Pencari Kerja'}</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('Perusahaan')}
                className="auth-demo-btn"
              >
                <Building2 size={18} className="auth-demo-icon--company" />
                <span>{loadingRole === 'Perusahaan' ? 'Memuat...' : 'Perusahaan'}</span>
              </button>
            </div>
          </div>

          <div className="auth-divider">
            <div className="auth-divider-line" />
            <span className="auth-divider-text">atau masuk dengan email</span>
            <div className="auth-divider-line" />
          </div>

          {serverError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Alamat Email <span className="required">*</span>
              </label>
              <div className="auth-input-wrap">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  className={`form-input auth-input-with-icon ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="nama@email.com"
                  value={email}
                  disabled={loading}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (serverError) setServerError('');
                  }}
                />
              </div>
              {errors.email && <span className="form-error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <div className="auth-label-row">
                <label className="form-label" htmlFor="login-password">
                  Kata Sandi <span className="required">*</span>
                </label>
                <Link to="/lupa-password" className="auth-forgot-link">
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className={`form-input auth-input-with-toggle ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="••••••••"
                  value={password}
                  disabled={loading}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    if (serverError) setServerError('');
                  }}
                />
                <button
                  type="button"
                  disabled={loading}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="auth-password-toggle"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error-text">{errors.password}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full mt-4 auth-submit-btn"
            >
              <span>{loadingRole === 'form' ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-footer-text">
            Belum memiliki akun?{' '}
            <Link to="/register" className="auth-footer-link">
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
