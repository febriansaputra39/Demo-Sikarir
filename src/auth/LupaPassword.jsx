import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { NotificationContext } from '../contexts/NotificationContext';
import { isValidEmail } from '../utils/validation';
import { Mail, Lock, ArrowLeft, KeyRound, Eye, EyeOff, AlertCircle, Info } from 'lucide-react';

export function LupaPassword() {
  const navigate = useNavigate();
  const notify = useContext(NotificationContext);

  const [step, setStep] = useState(1); // 1 = Request, 2 = Enter Token/OTP & New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devResetToken, setDevResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      const msg = 'Mohon masukkan alamat email yang valid.';
      setErrorMsg(msg);
      notify?.error(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(cleanEmail);
      if (res && typeof res.resetToken === 'string' && res.resetToken.trim()) {
        setDevResetToken(res.resetToken.trim());
        setOtp(res.resetToken.trim());
      }
      notify?.success('Instruksi reset kata sandi telah dikirimkan ke email Anda.');
      setStep(2);
    } catch (err) {
      const msg = err.message || 'Gagal mengirim instruksi reset kata sandi.';
      setErrorMsg(msg);
      notify?.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanToken = otp.trim();
    if (!cleanToken) {
      const msg = 'Mohon masukkan token atau kode verifikasi reset kata sandi.';
      setErrorMsg(msg);
      notify?.error(msg);
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      const msg = 'Kata sandi baru minimal harus 8 karakter.';
      setErrorMsg(msg);
      notify?.error(msg);
      return;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      const msg = 'Kata sandi baru harus memuat huruf besar, huruf kecil, dan angka.';
      setErrorMsg(msg);
      notify?.error(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = 'Konfirmasi kata sandi tidak cocok.';
      setErrorMsg(msg);
      notify?.error(msg);
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(email.trim(), newPassword, cleanToken);
      notify?.success('Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru.');
      navigate('/login');
    } catch (err) {
      const msg = err.message || 'Gagal mereset kata sandi.';
      setErrorMsg(msg);
      notify?.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-reset-layout">
      <div className="card auth-reset-card">
        <Link to="/login" className="auth-back-link">
          <ArrowLeft size={16} /> Kembali ke Halaman Masuk
        </Link>

        <div className="auth-reset-header">
          <div className="auth-reset-icon">
            <KeyRound size={24} />
          </div>
          <h2 className="auth-title" style={{ fontSize: '1.45rem' }}>
            {step === 1 ? 'Pemulihan Kata Sandi' : 'Buat Kata Sandi Baru'}
          </h2>
          <p className="auth-subtitle" style={{ marginBottom: 0 }}>
            {step === 1
              ? 'Masukkan alamat email yang terdaftar untuk menerima kode verifikasi pemulihan.'
              : `Masukkan token verifikasi dan kata sandi baru untuk akun ${email.trim()}.`}
          </p>
        </div>

        {errorMsg && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === 2 && devResetToken && (
          <div className="auth-alert auth-alert--info">
            <Info size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>
              Token verifikasi mode pengembangan telah terisi otomatis.
            </span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-email">
                Alamat Email Terdaftar <span className="required">*</span>
              </label>
              <div className="auth-input-wrap">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  className="form-input auth-input-with-icon"
                  placeholder="nama@email.com"
                  value={email}
                  disabled={loading}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full mt-4 auth-submit-btn"
            >
              {loading ? 'Mengirim Instruksi...' : 'Kirim Kode Verifikasi'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-otp">
                Token / Kode Verifikasi <span className="required">*</span>
              </label>
              <input
                id="reset-otp"
                type="text"
                className="form-input"
                placeholder="Masukkan token verifikasi"
                value={otp}
                disabled={loading}
                onChange={(e) => {
                  setOtp(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reset-new-password">
                Kata Sandi Baru <span className="required">*</span>
              </label>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="reset-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="form-input auth-input-with-toggle"
                  placeholder="Min. 8 karakter (huruf besar, kecil, angka)"
                  value={newPassword}
                  disabled={loading}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
                <button
                  type="button"
                  disabled={loading}
                  aria-label={showNewPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="auth-password-toggle"
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reset-confirm-password">
                Konfirmasi Kata Sandi Baru <span className="required">*</span>
              </label>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="form-input auth-input-with-toggle"
                  placeholder="Ulangi kata sandi baru"
                  value={confirmPassword}
                  disabled={loading}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
                <button
                  type="button"
                  disabled={loading}
                  aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="auth-password-toggle"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full mt-4 auth-submit-btn"
            >
              {loading ? 'Menyimpan Kata Sandi...' : 'Simpan Kata Sandi Baru'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default LupaPassword;
