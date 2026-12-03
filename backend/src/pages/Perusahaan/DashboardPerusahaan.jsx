import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PerusahaanService } from '../../services/PerusahaanService';
import { applicationService } from '../../services/applicationService';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import { formatIndonesianDate } from '../../utils/formatDate';
import {
  Briefcase,
  Users,
  Calendar,
  CheckCircle,
  PlusCircle,
  ArrowRight,
  UserCheck
} from 'lucide-react';

export function DashboardPerusahaan() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    activeJobs: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingReview: 0,
    scheduledInterviews: 0,
    acceptedCandidates: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);

  const loadStats = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await PerusahaanService.getDashboardStats(user.id);
      setStats(data);

      const apps = await applicationService.getCompanyApplications(user.id);
      setRecentApplications(Array.isArray(apps) ? apps.slice(0, 5) : []);
    } catch (err) {
      console.error('Failed to load employer stats:', err);
    }
  }, [user?.id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header-flex">
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Portal Rekrutmen — {user?.name || 'Perusahaan'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Kelola pembukaan lowongan kerja, review kandidat pelamar, dan jadwalkan sesi wawancara terpadu.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => navigate('/perusahaan/tambah-lowongan')} className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Pasang Lowongan Baru
          </button>
          <button onClick={() => navigate('/perusahaan/kandidat')} className="btn btn-secondary btn-sm">
            <UserCheck size={16} /> Cari Talenta Rekomendasi
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 mb-6">
        <StatCard
          title="Lowongan Aktif"
          value={stats.activeJobs}
          icon={Briefcase}
          subtext={`Dari total ${stats.totalJobs} lowongan`}
          iconBg="var(--primary-50)"
          iconColor="var(--primary-600)"
        />
        <StatCard
          title="Total Lamaran Masuk"
          value={stats.totalApplications}
          icon={Users}
          trend="+8 kandidat baru"
          trendType="positive"
          iconBg="var(--success-50)"
          iconColor="var(--success-600)"
        />
        <StatCard
          title="Jadwal Wawancara"
          value={stats.scheduledInterviews}
          icon={Calendar}
          subtext="Interview terjadwal"
          iconBg="var(--warning-50)"
          iconColor="var(--warning-600)"
        />
        <StatCard
          title="Kandidat Diterima"
          value={stats.acceptedCandidates}
          icon={CheckCircle}
          subtext="Penawaran disetujui"
          iconBg="var(--info-50)"
          iconColor="var(--info-600)"
        />
      </div>

      {/* Action banner */}
      <div className="smart-match-banner mb-6">
        <div>
          <h3 className="smart-match-banner-title">
            Temukan Talenta Berkompeten Tinggi dengan Smart Matching
          </h3>
          <p className="smart-match-banner-desc">
            Sistem kami telah memfilter kandidat yang memiliki keterampilan dan portofolio sesuai kebutuhan perusahaan Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/perusahaan/kandidat')}
          className="smart-match-banner-btn"
        >
          <span>Eksplorasi Rekomendasi AI</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Recent Applications Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Users size={20} color="var(--primary-600)" />
            <span>Kandidat Pelamar Terbaru</span>
          </h3>
          <button onClick={() => navigate('/perusahaan/lamaran-masuk')} className="btn btn-secondary btn-sm">
            Buka Pelamar Penuh
          </button>
        </div>

        {recentApplications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-subtle)', fontSize: '0.88rem' }}>
            Belum ada berkas lamaran yang masuk untuk lowongan perusahaan Anda.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table-custom">
              <thead>
                <tr>
                  <th>Nama Pelamar</th>
                  <th>Posisi yang Dilamar</th>
                  <th>Skor Kecocokan AI</th>
                  <th>Status Lamaran</th>
                  <th>Tanggal Pengajuan</th>
                  <th style={{ textAlign: 'center' }}>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {recentApplications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{app.applicantName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.applicantEmail}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.jobTitle}</div>
                    </td>
                    <td>
                      <Badge variant={(app.matchScore || 0) >= 80 ? 'success' : 'primary'} dot>
                        {app.matchScore ?? 0}% Match
                      </Badge>
                    </td>
                    <td>
                      <Badge variant="info">{app.status}</Badge>
                    </td>
                    <td>{formatIndonesianDate(app.appliedAt)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => navigate('/perusahaan/lamaran-masuk')}
                        className="btn btn-primary btn-sm"
                      >
                        Tinjau Berkas
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPerusahaan;