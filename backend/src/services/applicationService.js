/**
 * Application Service
 * Tracks job applications, interview scheduling, ATS stage transitions, and activity logs.
 * Integrates directly with backend (/api/applications) with resilient offline fallback.
 */

import { api } from './api';

export const applicationService = {
  /**
   * Submit job application
   * @param {object} payload
   */
  async applyJob(payload) {
    try {
      // Backend: POST /api/applications/apply (roleMiddleware PencariKerja)
      const serverRes = await api.post('/applications/apply', payload);
      if (serverRes && serverRes.id) {
        api.addItem('applications', serverRes);
        return serverRes;
      }
    } catch (err) {
      if (err.status) throw err;
    }

    await new Promise(resolve => setTimeout(resolve, 150));
    const applications = api.getCollection('applications');
    const alreadyApplied = applications.some(
      a => a.jobId === payload.jobId && a.applicantId === payload.applicantId
    );

    if (alreadyApplied) {
      throw new Error('Anda sudah pernah mengajukan lamaran untuk lowongan ini.');
    }

    const newApp = api.addItem('applications', {
      jobId: payload.jobId,
      jobTitle: payload.jobTitle,
      companyId: payload.companyId,
      companyName: payload.companyName,
      applicantId: payload.applicantId,
      applicantName: payload.applicantName,
      applicantEmail: payload.applicantEmail,
      applicantPhone: payload.applicantPhone || '',
      matchScore: payload.matchScore || 85,
      coverLetter: payload.coverLetter || '',
      status: 'Terkirim',
      appliedAt: new Date().toISOString(),
      timeline: [
        {
          status: 'Terkirim',
          timestamp: new Date().toISOString(),
          note: 'Lamaran berhasil dikirimkan ke tim rekrutmen.'
        }
      ]
    });

    // Increment applicant count on job
    const job = api.getCollection('jobs').find(j => j.id === payload.jobId);
    if (job) {
      api.updateItem('jobs', job.id, {
        applicantCount: (job.applicantCount || 0) + 1
      });
    }

    return newApp;
  },

  /**
   * Get applications submitted by job seeker
   * Backend route: GET /api/applications/my-applications (uses req.user.id from JWT)
   * @param {string} applicantId - still accepted for local fallback
   */
  async getMyApplications(applicantId) {
    try {
      // Backend uses JWT to identify the user; no need to pass id in URL
      const serverRes = await api.get('/applications/my-applications');
      if (Array.isArray(serverRes)) return serverRes;
    } catch {
      // Fallback to local storage
    }

    await new Promise(resolve => setTimeout(resolve, 100));
    const all = api.getCollection('applications');
    return all.filter(a => a.applicantId === applicantId);
  },

  /**
   * Get applications received by employer
   * Backend route: GET /api/applications/company (uses req.user.id from JWT for Perusahaan)
   * @param {string} companyId (optional, used for local fallback / admin query)
   * @param {string} jobId (optional)
   */
  async getCompanyApplications(companyId = null, jobId = null) {
    try {
      const qp = new URLSearchParams();
      if (companyId) qp.set('companyId', companyId);
      if (jobId && jobId !== 'Semua') qp.set('jobId', jobId);

      const qs = qp.toString();
      const serverRes = await api.get(`/applications/company${qs ? `?${qs}` : ''}`);
      if (Array.isArray(serverRes)) return serverRes;
    } catch {
      // Fallback to local storage
    }

    await new Promise(resolve => setTimeout(resolve, 100));
    let all = api.getCollection('applications');

    if (companyId) {
      const companyJobIds = api.getCollection('jobs')
        .filter(j => j.companyId === companyId)
        .map(j => j.id);

      all = all.filter(a => companyJobIds.includes(a.jobId) || a.companyId === companyId);
    }

    if (jobId && jobId !== 'Semua') {
      all = all.filter(a => a.jobId === jobId);
    }

    return all;
  },

  /**
   * Update application status with timeline note
   * Backend route: PATCH /api/applications/:id/status
   * @param {string} applicationId
   * @param {string} newStatus
   * @param {string} note
   * @param {string} interviewDate (optional)
   */
  async updateStatus(applicationId, newStatus, note = '', interviewDate = null) {
    try {
      const serverRes = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
        note,
        interviewDate
      });
      if (serverRes) {
        api.updateItem('applications', applicationId, serverRes);
        return serverRes;
      }
    } catch (err) {
      if (err.status) throw err;
    }

    await new Promise(resolve => setTimeout(resolve, 150));
    const app = api.getCollection('applications').find(a => a.id === applicationId);
    if (!app) throw new Error('Lamaran tidak ditemukan.');

    const timeline = app.timeline || [];
    timeline.push({
      status: newStatus,
      timestamp: new Date().toISOString(),
      note: note || `Status diperbarui menjadi ${newStatus}`
    });

    const updates = {
      status: newStatus,
      timeline,
      ...(interviewDate ? { interviewDate } : {})
    };

    return api.updateItem('applications', applicationId, updates);
  },

  /**
   * Withdraw an application by applicant
   * Backend route: PATCH /api/applications/:id/withdraw
   * @param {string} applicationId
   */
  async withdrawApplication(applicationId) {
    try {
      const serverRes = await api.patch(`/applications/${applicationId}/withdraw`, {});
      if (serverRes) {
        api.updateItem('applications', applicationId, { status: 'Ditarik' });
        return serverRes;
      }
    } catch {
      // Fallback
    }
    return this.updateStatus(applicationId, 'Ditolak', 'Lamaran dibatalkan oleh pencari kerja.');
  }
};

export default applicationService;
