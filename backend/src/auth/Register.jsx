import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NotificationContext } from '../contexts/NotificationContext';
import { validateRegisterForm, checkPasswordStrength } from '../utils/validation';
import {
  Sparkles,
  User,
  Building2,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const notify = useContext(NotificationContext);

  const [role, setRole] = useState('PencariKerja'); // 'PencariKerja' | 'Perusahaan'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = formData.password ? checkPasswordStrength(formData.password) : null;

  const getStrengthBarClass = (index) => {
    if (!passwordStrength || index >= passwordStrength.score) return 'auth-strength-bar';
    if (passwordStrength.score <= 1) return 'auth-strength-bar is-weak';
    if (passwordStrength.score === 2) return 'auth-strength-bar is-medium';
    return 'auth-strength-bar is-strong';
  };

  const handleRoleChange = (selectedRole) => {
    if (loading || role === selectedRole) return;
    setRole(selectedRole);
    setErrors({});
    setServerError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const payload = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      role
    };

    const validation = validateRegisterForm(payload);

    if (!validation.isValid) {
      setErrors(validation.errors);
      notify?.error('Mohon perbaiki data formulir yang belum sesuai.');
      return;
    }

    setLoading(true);
    try {
      const user = await register(payload);
      notify?.success(`Pendaftaran akun ${user.name} berhasil!`);
      if (user.role?.toLowerCase() === 'perusahaan') navigate('/perusahaan');
      else navigate('/pencari-kerja');
    } catch (err) {
      const msg = err.message || 'Pendaftaran gagal. Silakan coba lagi.';
      setServerError(msg);
      notify?.error(msg);
    } finally {
      setLoading(false);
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
            <Sparkles size={14} /> Bergabung dalam Ekosistem Karir Digital
          </div>
          <h1 className="auth-brand-title">
            Bangun Profil Kompetensi &amp; Terhubung dengan Peluang Tepat.
          </h1>
          <p className="auth-brand-desc">
            Daftarkan akun sebagai pencari kerja untuk mendapatkan rekomendasi lowongan berbasis AI, atau sebagai perusahaan untuk menjaring talenta terverifikasi.
          </p>

          <div className="auth-brand-highlights">
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">2 Peran</div>
              <div className="auth-brand-stat-label">Kandidat &amp; HRD</div>
            </div>
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">Terverifikasi</div>
              <div className="auth-brand-stat-label">Lowongan Kurasi Admin</div>
            </div>
            <div className="auth-brand-stat">
              <div className="auth-brand-stat-value">Gratis</div>
              <div className="auth-brand-stat-label">Akses Penuh Platform</div>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          © 2026 Sistem Pemantauan Karir. Seluruh Hak Cipta Dilindungi.
        </div>
      </div>

      {/* Right Register Form Panel */}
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

          <h2 className="auth-title">Buat Akun Baru</h2>
          <p className="auth-subtitle">
            Pilih peran akun yang sesuai dengan kebutuhan Anda.
          </p>

          {/* Role Toggle Cards */}
          <div className="mb-4">
            <div className="auth-demo-label">Daftar Sebagai:</div>
            <div className="auth-role-grid">
              <button
                type="button"
                disabled={loading}
                aria-pressed={role === 'PencariKerja'}
                onClick={() => handleRoleChange('PencariKerja')}
                className={`auth-role-card ${role === 'PencariKerja' ? 'is-active' : ''}`}
              >
                <User size={18} className="auth-demo-icon--seeker" />
                <span>Pencari Kerja</span>
              </button>

              <button
                type="button"
                disabled={loading}
                aria-pressed={role === 'Perusahaan'}
                onClick={() => handleRoleChange('Perusahaan')}
                className={`auth-role-card ${role === 'Perusahaan' ? 'is-active is-company' : ''}`}
              >
                <Building2 size={18} className="auth-demo-icon--company" />
                <span>Perusahaan / HRD</span>
              </button>
            </div>
          </div>

          {serverError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                {role === 'Perusahaan' ? 'Nama Perusahaan / Instansi' : 'Nama Lengkap'}
                <span className="required"> *</span>
              </label>
              <div className="auth-input-wrap">
                {role === 'Perusahaan' ? (
                  <Building2 size={18} className="auth-input-icon" />
                ) : (
                  <User size={18} className="auth-input-icon" />
                )}
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  autoComplete={role === 'Perusahaan' ? 'organization' : 'name'}
                  aria-invalid={Boolean(errors.name)}
                  className={`form-input auth-input-with-icon ${errors.name ? 'is-invalid' : ''}`}
                  placeholder={
                    role === 'Perusahaan'
                      ? 'PT Teknologi Inovasi Mandiri'
                      : 'Nama Lengkap & Gelar'
                  }
                  value={formData.name}
                  disabled={loading}
                  onChange={handleChange}
                />
              </div>
              {errors.name && <span className="form-error-text">{errors.name}</span>}
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Alamat Email <span className="required">*</span>
                </label>
                <div className="auth-input-wrap">
                  <Mail size={18} className="auth-input-icon" />
                  <input
                    id="reg-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    className={`form-input auth-input-with-icon ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="nama@domain.com"
                    value={formData.email}
                    disabled={loading}
                    onChange={handleChange}
                  />
                </div>
                {errors.email && <span className="form-error-text">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">
                  Nomor WhatsApp / HP
                </label>
                <div className="auth-input-wrap">
                  <Phone size={18} className="auth-input-icon" />
                  <input
                    id="reg-phone"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    className={`form-input auth-input-with-icon ${errors.phone ? 'is-invalid' : ''}`}
                    placeholder="08123456789"
                    value={formData.phone}
                    disabled={loading}
                    onChange={handleChange}
                  />
                </div>
                {errors.phone && <span className="form-error-text">{errors.phone}</span>}
              </div>
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Kata Sandi <span className="required">*</span>
                </label>
                <div className="auth-input-wrap">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    className={`form-input auth-input-with-toggle ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Min. 8 karakter"
                    value={formData.password}
                    disabled={loading}
                    onChange={handleChange}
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
                {passwordStrength && (
                  <div className="auth-strength">
                    <div className="auth-strength-bars">
                      {[0, 1, 2, 3].map((idx) => (
                        <div key={idx} className={getStrengthBarClass(idx)} />
                      ))}
                    </div>
                    <div className="auth-strength-text">
                      <span>Kekuatan: <strong>{passwordStrength.message}</strong></span>
                      <span>Huruf besar, kecil &amp; angka</span>
                    </div>
                  </div>
                )}
                {errors.password && <span className="form-error-text">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm-password">
                  Ulangi Kata Sandi <span className="required">*</span>
                </label>
                <div className="auth-input-wrap">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className={`form-input auth-input-with-toggle ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Ulangi kata sandi"
                    value={formData.confirmPassword}
                    disabled={loading}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    disabled={loading}
                    aria-label={
                      showConfirmPassword
                        ? 'Sembunyikan konfirmasi kata sandi'
                        : 'Lihat konfirmasi kata sandi'
                    }
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="auth-password-toggle"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="form-error-text">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full mt-4 auth-submit-btn"
            >
              <span>{loading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="auth-footer-text">
            Sudah memiliki akun?{' '}
            <Link to="/login" className="auth-footer-link">
              Masuk Disini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
