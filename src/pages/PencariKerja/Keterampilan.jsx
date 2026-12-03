import { useState, useEffect, useContext, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { PencariKerjaService } from '../../services/PencariKerjaService';
import { NotificationContext } from '../../contexts/NotificationContext';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { MASTER_SKILLS, SKILL_CATEGORIES } from '../../constants/masterSkills';
import {
  Award,
  Plus,
  Trash2,
  ShieldCheck,
  Clock,
  AlertCircle,
  FileCheck2,
  ExternalLink,
  Search,
  Upload,
  Info
} from 'lucide-react';

const INITIAL_FORM = {
  selectedSkillId: '',
  name: '',
  category: 'Frontend',
  level: 4,
  certificateName: '',
  certificateIssuer: '',
  certificateYear: new Date().getFullYear().toString(),
  portfolioUrl: '',
  notes: '',
  certificateFileName: '',
  certificateFileData: ''
};

export function Keterampilan() {
  const { user } = useAuth();
  const notify = useContext(NotificationContext);

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  // Search in Standard Catalog
  const [catalogSearch, setCatalogSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  // Detail Modal State (Melihat Bukti & Riwayat Verifikasi)
  const [viewingSkill, setViewingSkill] = useState(null);

  const loadSkills = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await PencariKerjaService.getSkills(user.id);
      setSkills(Array.isArray(data) ? data : []);
    } catch {
      notify?.error('Gagal mengambil daftar keahlian.');
      setSkills([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, notify]);

  useEffect(() => {
    if (user?.id) {
      loadSkills();
    } else {
      setLoading(false);
    }
  }, [user?.id, loadSkills]);

  const handleDelete = async (skill) => {
    if (!window.confirm(`Hapus keahlian "${skill.name}" dari profil Anda?`)) return;
    try {
      await PencariKerjaService.deleteSkill(skill.id);
      notify?.success('Keahlian berhasil dihapus.');
      loadSkills();
    } catch {
      notify?.error('Gagal menghapus keahlian.');
    }
  };

  const handleSelectPredefinedSkill = (skillId) => {
    const item = MASTER_SKILLS.find((s) => s.id === skillId);
    if (!item) return;
    setForm((prev) => ({
      ...prev,
      selectedSkillId: item.id,
      name: item.name,
      category: item.category
    }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      notify?.error('Ukuran file maksimal 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        certificateFileName: file.name,
        certificateFileData: reader.result
      }));
      notify?.success(`Dokumen "${file.name}" berhasil dilampirkan.`);
    };
    reader.onerror = () => {
      notify?.error('Gagal membaca file sertifikat.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      notify?.error('Silakan pilih kompetensi / keahlian baku dari daftar terstandar.');
      return;
    }

    const isDuplicate = skills.some(
      (s) => s.name?.toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      notify?.error(`Keahlian "${trimmedName}" sudah ada dalam daftar profil Anda.`);
      return;
    }

    setSubmitting(true);
    try {
      const hasCertificate = Boolean(form.certificateFileData || form.certificateName.trim());
      const hasPortfolio = Boolean(form.portfolioUrl.trim());

      await PencariKerjaService.addSkill(user.id, {
        name: trimmedName,
        category: form.category,
        level: Number(form.level),
        certificateName: form.certificateName.trim(),
        certificateIssuer: form.certificateIssuer.trim(),
        certificateYear: form.certificateYear.trim(),
        certificateFile: form.certificateFileData
          ? { name: form.certificateFileName, dataUrl: form.certificateFileData }
          : null,
        portfolioUrl: form.portfolioUrl.trim(),
        notes: form.notes.trim(),
        // Validasi anti-pemalsuan:
        // Jika melampirkan sertifikat/portofolio resmi -> 'Menunggu Verifikasi'
        // Jika hanya klaim mandiri tanpa bukti -> 'Belum Diverifikasi'
        verificationStatus: hasCertificate || hasPortfolio ? 'Menunggu Verifikasi' : 'Belum Diverifikasi',
        verified: false
      });

      notify?.success(`Keahlian "${trimmedName}" berhasil ditambahkan dan diajukan untuk verifikasi!`);
      setIsModalOpen(false);
      setForm(INITIAL_FORM);
      setCatalogSearch('');
      loadSkills();
    } catch {
      notify?.error('Gagal menambahkan keahlian.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSkills = skills.filter((s) => {
    if (selectedCategory === 'Semua') return true;
    return s.category === selectedCategory;
  });

  // Filter master catalog in modal
  const availableMasterSkills = MASTER_SKILLS.filter((ms) => {
    const matchesSearch = !catalogSearch.trim() ||
      ms.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      ms.category.toLowerCase().includes(catalogSearch.toLowerCase());
    return matchesSearch;
  });

  // Render Verification Badge Helper
  const renderVerificationBadge = (skill) => {
    const status = skill.verificationStatus || (skill.verified ? 'Terverifikasi' : 'Belum Diverifikasi');

    if (status === 'Terverifikasi' || skill.verified) {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            background: '#ecfdf5',
            color: '#059669',
            padding: '2px 8px',
            borderRadius: '9999px',
            border: '1px solid #a7f3d0'
          }}
          title={`Terverifikasi oleh ${skill.verifiedBy || 'Tim Sertifikasi'}`}
        >
          <ShieldCheck size={13} /> Terverifikasi Valid
        </span>
      );
    }

    if (status === 'Menunggu Verifikasi') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            background: '#fffbeb',
            color: '#d97706',
            padding: '2px 8px',
            borderRadius: '9999px',
            border: '1px solid #fde68a'
          }}
          title="Bukti telah dilampirkan, menunggu peninjauan tim verifikator"
        >
          <Clock size={13} /> Menunggu Verifikasi
        </span>
      );
    }

    if (status === 'Ditolak') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.72rem',
            fontWeight: 700,
            background: '#fef2f2',
            color: '#dc2626',
            padding: '2px 8px',
            borderRadius: '9999px',
            border: '1px solid #fecaca'
          }}
          title={skill.verificationNotes || 'Bukti sertifikasi tidak valid'}
        >
          <AlertCircle size={13} /> Bukti Ditolak
        </span>
      );
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '0.72rem',
          fontWeight: 600,
          background: '#f1f5f9',
          color: '#64748b',
          padding: '2px 8px',
          borderRadius: '9999px',
          border: '1px solid #e2e8f0'
        }}
        title="Klaim mandiri belum melampirkan bukti sertifikat/portofolio"
      >
        <AlertCircle size={13} /> Belum Diverifikasi
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header-flex">
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a' }}>
            Kompetensi & Keahlian (Skills)
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.88rem' }}>
            Daftar kompetensi terstandar baku SKKNI/industri dengan validasi sertifikat dan portofolio anti-pemalsuan.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary btn-sm">
          <Plus size={16} /> Tambah Keahlian Terstandar
        </button>
      </div>

      {/* Info Banner Anti-Pemalsuan */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
          border: '1px solid #bbf7d0',
          padding: '12px 16px',
          borderRadius: '10px',
          marginBottom: '20px',
          fontSize: '0.84rem',
          color: '#166534'
        }}
      >
        <ShieldCheck size={24} style={{ flexShrink: 0, color: '#16a34a' }} />
        <div>
          <strong>Sistem Validasi Anti-Pemalsuan Aktif:</strong> Hanya keahlian terstandar baku yang dapat diajukan.
          Keahlian dengan <strong>bukti sertifikat resmi / portofolio</strong> berbobot penuh (100%) pada AI Smart Matching pencarian kerja dan diprioritaskan oleh perusahaan.
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          Memuat daftar keahlian terverifikasi...
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          title="Belum Ada Keahlian Ditambahkan"
          description="Pilih keahlian dari katalog terstandar dan lampirkan bukti valid untuk memaksimalkan skor AI."
          actionText="Tambah Keahlian Terstandar"
          onAction={() => setIsModalOpen(true)}
          icon={Award}
        />
      ) : filteredSkills.length === 0 ? (
        <EmptyState
          title={`Tidak Ada Keahlian di Kategori "${selectedCategory}"`}
          description="Pilih kategori lain atau tambahkan keahlian baru untuk kategori ini."
          actionText="Tambah Keahlian"
          onAction={() => {
            setForm((prev) => ({ ...prev, category: selectedCategory }));
            setIsModalOpen(true);
          }}
          icon={Award}
        />
      ) : (
        <div className="grid grid-cols-3">
          {filteredSkills.map((skill) => {
            const isVerified = skill.verificationStatus === 'Terverifikasi' || skill.verified;
            return (
              <div
                key={skill.id}
                className="card card-hoverable"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderLeft: isVerified ? '4px solid #10b981' : '4px solid #e2e8f0'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, paddingRight: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
                          {skill.name}
                        </h4>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                        <Badge variant="info">{skill.category}</Badge>
                        {renderVerificationBadge(skill)}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(skill)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '4px' }}
                      title="Hapus"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Rating level */}
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', marginBottom: '6px' }}>
                      <span>Tingkat Kemahiran:</span>
                      <span style={{ fontWeight: 700, color: isVerified ? '#059669' : '#4f46e5' }}>
                        {skill.level} / 5
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <div
                          key={lvl}
                          style={{
                            flex: 1,
                            height: '6px',
                            borderRadius: '4px',
                            background: lvl <= skill.level ? (isVerified ? '#10b981' : '#4f46e5') : '#e2e8f0'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Ringkasan Bukti Lampiran */}
                  <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px dashed #e2e8f0', fontSize: '0.78rem', color: '#64748b' }}>
                    {skill.certificateName ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                        <FileCheck2 size={13} color="#059669" />
                        <span style={{ fontWeight: 600, color: '#334155' }}>{skill.certificateName}</span>
                        {skill.certificateYear && <span>({skill.certificateYear})</span>}
                      </div>
                    ) : skill.portfolioUrl ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                        <ExternalLink size={13} color="#2563eb" />
                        <a
                          href={skill.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: '#2563eb', textDecoration: 'underline' }}
                        >
                          Bukti Portofolio Terlampir
                        </a>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#94a3b8' }}>
                        <Info size={13} />
                        <span>Klaim mandiri (Belum ada berkas sertifikat)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tombol Lihat Detail Bukti */}
                <div style={{ marginTop: '14px' }}>
                  <button
                    type="button"
                    onClick={() => setViewingSkill(skill)}
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.78rem' }}
                  >
                    <Info size={14} /> Lihat Rincian Validasi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Detail / Rincian Validasi Skill */}
      <Modal
        isOpen={Boolean(viewingSkill)}
        onClose={() => setViewingSkill(null)}
        title="Rincian Validasi & Keabsahan Keahlian"
      >
        {viewingSkill && (
          <div style={{ fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  {viewingSkill.name}
                </h3>
                <span style={{ color: '#64748b', fontSize: '0.82rem' }}>Kategori: {viewingSkill.category}</span>
              </div>
              {renderVerificationBadge(viewingSkill)}
            </div>

            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: '#64748b' }}>Tingkat Kemahiran:</span>
                  <div style={{ fontWeight: 700, color: '#1e293b' }}>{viewingSkill.level} dari 5 (Skala Kemahiran)</div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Status Keabsahan:</span>
                  <div style={{ fontWeight: 700, color: '#1e293b' }}>{viewingSkill.verificationStatus || 'Terverifikasi'}</div>
                </div>
                {viewingSkill.verifiedBy && (
                  <div>
                    <span style={{ color: '#64748b' }}>Diverifikasi Oleh:</span>
                    <div style={{ fontWeight: 700, color: '#059669' }}>{viewingSkill.verifiedBy}</div>
                  </div>
                )}
                {viewingSkill.verifiedAt && (
                  <div>
                    <span style={{ color: '#64748b' }}>Tanggal Verifikasi:</span>
                    <div style={{ fontWeight: 600, color: '#1e293b' }}>
                      {new Date(viewingSkill.verifiedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bukti Sertifikat */}
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                Bukti Dokumen & Sertifikasi
              </h4>
              {viewingSkill.certificateName ? (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px' }}>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{viewingSkill.certificateName}</div>
                  <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '2px' }}>
                    Penerbit: {viewingSkill.certificateIssuer || '-'} | Tahun: {viewingSkill.certificateYear || '-'}
                  </div>
                  {viewingSkill.certificateFile?.dataUrl && (
                    <div style={{ marginTop: '10px' }}>
                      <a
                        href={viewingSkill.certificateFile.dataUrl}
                        download={viewingSkill.certificateFile.name || 'sertifikat.pdf'}
                        className="btn btn-secondary btn-sm"
                      >
                        <FileCheck2 size={14} /> Unduh Berkas Sertifikat
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.82rem' }}>
                  Belum melampirkan berkas sertifikat resmi.
                </div>
              )}
            </div>

            {/* Tautan Portofolio / Repositori */}
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                Tautan Portofolio / Repositori Proyek
              </h4>
              {viewingSkill.portfolioUrl ? (
                <a
                  href={viewingSkill.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#2563eb',
                    fontWeight: 600,
                    textDecoration: 'underline'
                  }}
                >
                  <ExternalLink size={14} /> {viewingSkill.portfolioUrl}
                </a>
              ) : (
                <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.82rem' }}>
                  Tidak ada tautan portofolio terlampir.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button type="button" onClick={() => setViewingSkill(null)} className="btn btn-secondary">
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Tambah Keahlian Terstandar (Anti-Pemalsuan) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !submitting && setIsModalOpen(false)}
        title="Tambah Kompetensi Terstandar Baku (Anti-Pemalsuan)"
      >
        <form onSubmit={handleSubmit}>
          {/* Langkah 1: Pilih dari Master Catalog Standar */}
          <div className="form-group">
            <label className="form-label">
              1. Pilih Kompetensi Baku (Standar SKKNI & Industri) <span className="required">*</span>
            </label>
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Cari keahlian resmi (contoh: React, SQL, Figma, Python, Git)..."
                style={{ paddingLeft: '36px' }}
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
              />
            </div>

            {/* Quick Picker List */}
            <div
              style={{
                maxHeight: '160px',
                overflowY: 'auto',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '6px',
                background: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}
            >
              {availableMasterSkills.length === 0 ? (
                <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
                  Tidak ditemukan keahlian standar dengan kata kunci tersebut.
                </div>
              ) : (
                availableMasterSkills.map((ms) => {
                  const isSelected = form.name === ms.name;
                  return (
                    <div
                      key={ms.id}
                      onClick={() => handleSelectPredefinedSkill(ms.id)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: isSelected ? '#e0e7ff' : '#ffffff',
                        border: isSelected ? '1px solid #6366f1' : '1px solid #f1f5f9',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.88rem', color: isSelected ? '#4338ca' : '#1e293b' }}>
                          {ms.name}
                        </strong>
                        <span style={{ fontSize: '0.74rem', color: '#64748b', marginLeft: '8px' }}>
                          ({ms.category})
                        </span>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{ms.description}</div>
                      </div>
                      {isSelected && <Badge variant="primary">Terpilih</Badge>}
                    </div>
                  );
                })
              )}
            </div>
            {form.name && (
              <div style={{ marginTop: '6px', fontSize: '0.82rem', color: '#059669', fontWeight: 600 }}>
                ✓ Terpilih: {form.name} ({form.category})
              </div>
            )}
          </div>

          <div className="grid grid-cols-2">
            <div className="form-group">
              <label className="form-label">Kategori Bidang</label>
              <input
                type="text"
                className="form-input"
                value={form.category}
                readOnly
                style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
              />
              <span className="form-hint">Otomatis terkunci sesuai standar baku kompetensi.</span>
            </div>

            <div className="form-group">
              <label className="form-label">Tingkat Kemahiran (1-5)</label>
              <select
                className="form-select"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
              >
                <option value="1">1 - Pemula (Beginner)</option>
                <option value="2">2 - Dasar (Elementary)</option>
                <option value="3">3 - Menengah (Intermediate)</option>
                <option value="4">4 - Mahir (Advanced)</option>
                <option value="5">5 - Ahli (Expert)</option>
              </select>
            </div>
          </div>

          {/* Langkah 2: Bukti & Sertifikasi Anti-Pemalsuan */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '14px',
              marginTop: '10px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <ShieldCheck size={18} color="#4f46e5" />
              <strong style={{ fontSize: '0.88rem', color: '#1e293b' }}>
                2. Lampiran Bukti Otentik (Mencegah Pemalsuan Data)
              </strong>
            </div>
            <p style={{ fontSize: '0.76rem', color: '#64748b', marginBottom: '12px' }}>
              Lampirkan sertifikat resmi dari lembaga bersertifikasi atau tautan repositori/portofolio asli.
              Keahlian dengan bukti otentik akan langsung diverifikasi dan diprioritaskan pada algoritma pencocokan lowongan.
            </p>

            <div className="grid grid-cols-2">
              <div className="form-group">
                <label className="form-label">Nama Sertifikat / Lisensi</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contoh: BNSP Front End Specialist, AWS Certified..."
                  value={form.certificateName}
                  onChange={(e) => setForm({ ...form, certificateName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Lembaga Penerbit Sertifikat</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contoh: BNSP, Dicoding, Coursera, Google..."
                  value={form.certificateIssuer}
                  onChange={(e) => setForm({ ...form, certificateIssuer: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2">
              <div className="form-group">
                <label className="form-label">Tahun Terbit Sertifikat</label>
                <input
                  type="number"
                  className="form-input"
                  min="2010"
                  max={new Date().getFullYear()}
                  value={form.certificateYear}
                  onChange={(e) => setForm({ ...form, certificateYear: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Unggah Bukti Dokumen (PDF / JPG / PNG)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label
                    className="btn btn-secondary btn-sm"
                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Upload size={14} /> Pilih File
                    <input
                      type="file"
                      accept=".pdf,image/png,image/jpeg"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <span style={{ fontSize: '0.76rem', color: form.certificateFileName ? '#059669' : '#64748b' }}>
                    {form.certificateFileName || 'Belum ada file dipilih (Maks 3MB)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tautan Portofolio / Repositori Proyek (GitHub, Figma, URL Demo)</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://github.com/username/project atau https://figma.com/..."
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || !form.name}>
              {submitting ? 'Menyimpan & Memvalidasi...' : 'Simpan & Ajukan Verifikasi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Keterampilan;
