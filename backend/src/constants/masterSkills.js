/**
 * Master Data Kompetensi & Keahlian Terstandar (SKKNI & Industri Standar)
 * Digunakan untuk mencegah pemalsuan dan standardisasi input skill oleh pencari kerja.
 */

export const MASTER_SKILLS = [
  // Frontend
  { id: 'sk_fe_1', name: 'React', category: 'Frontend', description: 'Library JavaScript untuk pengembangan antarmuka web modern' },
  { id: 'sk_fe_2', name: 'JavaScript', category: 'Frontend', description: 'Bahasa pemrograman fundamental web' },
  { id: 'sk_fe_3', name: 'TypeScript', category: 'Frontend', description: 'Superset bertipe statis untuk JavaScript' },
  { id: 'sk_fe_4', name: 'CSS3 / Vanilla CSS', category: 'Frontend', description: 'Cascading Style Sheets untuk styling halaman web' },
  { id: 'sk_fe_5', name: 'HTML5', category: 'Frontend', description: 'Struktur dasar dokumen web semantik' },
  { id: 'sk_fe_6', name: 'Vue.js', category: 'Frontend', description: 'Progressive framework JavaScript' },
  { id: 'sk_fe_7', name: 'Tailwind CSS', category: 'Frontend', description: 'Utility-first CSS framework modern' },
  { id: 'sk_fe_8', name: 'Next.js', category: 'Frontend', description: 'React framework untuk SSR dan Static Generation' },
  { id: 'sk_fe_9', name: 'Redux / State Management', category: 'Frontend', description: 'Pengelolaan state global aplikasi web' },

  // Backend
  { id: 'sk_be_1', name: 'Node.js', category: 'Backend', description: 'Runtime JavaScript di sisi server' },
  { id: 'sk_be_2', name: 'REST API', category: 'Backend', description: 'Arsitektur komunikasi data antarlayanan' },
  { id: 'sk_be_3', name: 'Express.js', category: 'Backend', description: 'Framework minimalis untuk backend Node.js' },
  { id: 'sk_be_4', name: 'PHP / Laravel', category: 'Backend', description: 'Framework PHP untuk sistem enterprise' },
  { id: 'sk_be_5', name: 'Python (Django / FastAPI)', category: 'Backend', description: 'Backend service dan otomatisasi berbasis Python' },
  { id: 'sk_be_6', name: 'Go (Golang)', category: 'Backend', description: 'Bahasa pemrograman backend performa tinggi' },
  { id: 'sk_be_7', name: 'GraphQL', category: 'Backend', description: 'Query language untuk API modern' },
  { id: 'sk_be_8', name: 'Java Spring Boot', category: 'Backend', description: 'Framework enterprise untuk Java' },

  // Database
  { id: 'sk_db_1', name: 'SQL', category: 'Database', description: 'Bahasa kueri standar basis data relasional' },
  { id: 'sk_db_2', name: 'MySQL', category: 'Database', description: 'Relational Database Management System populer' },
  { id: 'sk_db_3', name: 'PostgreSQL', category: 'Database', description: 'RDBMS tingkat lanjut berbasis objek-relasional' },
  { id: 'sk_db_4', name: 'MongoDB', category: 'Database', description: 'Basis data dokumen NoSQL' },
  { id: 'sk_db_5', name: 'Redis', category: 'Database', description: 'In-memory data structure store dan caching' },

  // Mobile
  { id: 'sk_mb_1', name: 'React Native', category: 'Mobile', description: 'Framework pengembangan aplikasi mobile cross-platform' },
  { id: 'sk_mb_2', name: 'Flutter', category: 'Mobile', description: 'UI toolkit multiplatform dari Google' },
  { id: 'sk_mb_3', name: 'Android Kotlin', category: 'Mobile', description: 'Bahasa resmi pengembangan native Android' },
  { id: 'sk_mb_4', name: 'iOS Swift', category: 'Mobile', description: 'Bahasa resmi pengembangan native iOS' },

  // UI/UX
  { id: 'sk_ui_1', name: 'Figma', category: 'UI/UX', description: 'Alat kolaboratif untuk desain antarmuka dan prototipe' },
  { id: 'sk_ui_2', name: 'UI/UX Design', category: 'UI/UX', description: 'Prinsip desain antarmuka dan pengalaman pengguna' },
  { id: 'sk_ui_3', name: 'Wireframing & Prototyping', category: 'UI/UX', description: 'Pembuatan kerangka dan simulasi interaksi produk' },
  { id: 'sk_ui_4', name: 'Design System', category: 'UI/UX', description: 'Standar komponen dan panduan gaya desain terpadu' },
  { id: 'sk_ui_5', name: 'Usability Testing', category: 'UI/UX', description: 'Metode pengujian kemudahan penggunaan aplikasi' },

  // Tools & DevOps
  { id: 'sk_tl_1', name: 'Git & GitHub', category: 'Tools', description: 'Version control system dan kolaborasi repositori' },
  { id: 'sk_tl_2', name: 'Docker', category: 'Tools', description: 'Platform kontainerisasi aplikasi' },
  { id: 'sk_tl_3', name: 'CI/CD Pipeline', category: 'Tools', description: 'Automasi pengujian dan deployment berkelanjutan' },
  { id: 'sk_tl_4', name: 'Linux OS & Terminal', category: 'Tools', description: 'Administrasi sistem dan command line interface' },
  { id: 'sk_tl_5', name: 'Postman', category: 'Tools', description: 'Platform pengujian dan dokumentasi API' },

  // Soft Skills
  { id: 'sk_sf_1', name: 'Komunikasi & Presentasi', category: 'Soft Skills', description: 'Kemampuan menyampaikan ide dan presentasi efektif' },
  { id: 'sk_sf_2', name: 'Kerjasama Tim (Teamwork)', category: 'Soft Skills', description: 'Kolaborasi efektif dalam tim lintas disiplin' },
  { id: 'sk_sf_3', name: 'Problem Solving & Analisis', category: 'Soft Skills', description: 'Kemampuan pemecahan masalah secara logis dan kritis' },
  { id: 'sk_sf_4', name: 'Manajemen Waktu', category: 'Soft Skills', description: 'Perencanaan dan ketepatan tenggat waktu kerja' },
  { id: 'sk_sf_5', name: 'Adaptabilitas & Pembelajar Cepat', category: 'Soft Skills', description: 'Kemampuan adaptasi teknologi dan metode baru' }
];

export const SKILL_CATEGORIES = [
  'Semua',
  'Frontend',
  'Backend',
  'Database',
  'Mobile',
  'UI/UX',
  'Tools',
  'Soft Skills'
];

/**
 * Filter skills based on query and/or category
 */
export function searchMasterSkills(query = '', category = 'Semua') {
  const cleanQ = query.trim().toLowerCase();
  return MASTER_SKILLS.filter(skill => {
    const matchesCategory = category === 'Semua' || skill.category === category;
    const matchesQuery = !cleanQ ||
      skill.name.toLowerCase().includes(cleanQ) ||
      skill.description.toLowerCase().includes(cleanQ);
    return matchesCategory && matchesQuery;
  });
}
