
import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../supabase';
import { LabourJob } from '../../types';

interface LabourApplication {
  id: string;
  job_id: string;
  worker_id: string;
  application_status: 'pending' | 'accepted' | 'rejected';
  applied_at: string;
}

interface ApplicantProfile {
  user_id: string;
  full_name: string | null;
  location: string | null;
}

const FarmLabourView: React.FC = () => {
  const { currentUser, isAuthLoading } = useApp();

  const [jobs, setJobs] = useState<LabourJob[]>([]);
  const [myJobs, setMyJobs] = useState<LabourJob[]>([]);
  const [applications, setApplications] = useState<LabourApplication[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [applicantProfiles, setApplicantProfiles] =
    useState<Record<string, ApplicantProfile>>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [updatingApplicationId, setUpdatingApplicationId] =
    useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'find' | 'manage'>('find');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    work_type: '',
    location: '',
    workers_required: '1',
    wage_per_day: '',
    work_date: '',
    duration: '',
    details: '',
  });

  const isGuest = !currentUser || currentUser.isGuest;

  // Load available jobs
  const loadJobs = async () => {
    if (!currentUser || currentUser.isGuest) return;

    const { data, error: fetchError } = await supabase
      .from('farm_labour_jobs')
      .select('*')
      .eq('status', 'open')
      .order('work_date', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setJobs((data || []) as LabourJob[]);
    }
  };

  // Load farmer's jobs, applications and applicant profiles
  const loadMyJobs = async () => {
    if (!currentUser || currentUser.isGuest) return;

    const { data, error: fetchError } = await supabase
      .from('farm_labour_jobs')
      .select('*')
      .eq('farmer_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }

    const farmerJobs = (data || []) as LabourJob[];
    setMyJobs(farmerJobs);

    if (farmerJobs.length === 0) {
      setApplications([]);
      setApplicantProfiles({});
      return;
    }

    const jobIds = farmerJobs.map((job) => job.id);

    const { data: applicationData, error: applicationError } =
      await supabase
        .from('farm_labour_applications')
        .select('*')
        .in('job_id', jobIds)
        .order('applied_at', { ascending: false });

    if (applicationError) {
      setError(applicationError.message);
      return;
    }

    const applicationRows =
      (applicationData || []) as LabourApplication[];

    setApplications(applicationRows);

    // Get unique worker IDs
    const workerIds = [
      ...new Set(applicationRows.map((application) => application.worker_id)),
    ];

    if (workerIds.length === 0) {
      setApplicantProfiles({});
      return;
    }

    // Fetch names and locations from user_profiles
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('user_id, full_name, location')
      .in('user_id', workerIds);

    if (profileError) {
      setError(
        'Applications loaded, but applicant profiles could not be loaded: ' +
          profileError.message
      );
      setApplicantProfiles({});
      return;
    }

    const profileMap: Record<string, ApplicantProfile> = {};

    (profileData || []).forEach((profile) => {
      profileMap[profile.user_id] = profile as ApplicantProfile;
    });

    setApplicantProfiles(profileMap);
  };

  // Load jobs the current worker has applied for
  const loadMyApplications = async () => {
    if (!currentUser || currentUser.isGuest) return;

    const { data, error: applicationError } = await supabase
      .from('farm_labour_applications')
      .select('job_id')
      .eq('worker_id', currentUser.id);

    if (applicationError) {
      setError(applicationError.message);
    } else {
      setAppliedJobIds((data || []).map((item) => item.job_id));
    }
  };

  const refreshData = async () => {
    setLoading(true);
    setError('');

    await Promise.all([
      loadJobs(),
      loadMyJobs(),
      loadMyApplications(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    if (isAuthLoading) return;

    if (isGuest) {
      setLoading(false);
      return;
    }

    void refreshData();
  }, [currentUser?.id, currentUser?.isGuest, isAuthLoading]);

  // Post a new labour requirement
  const handlePostJob = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!currentUser || currentUser.isGuest) return;

    setSaving(true);
    setError('');
    setSuccess('');

    const { error: insertError } = await supabase
      .from('farm_labour_jobs')
      .insert({
        farmer_id: currentUser.id,
        work_type: form.work_type.trim(),
        location: form.location.trim(),
        workers_required: Number(form.workers_required),
        wage_per_day: Number(form.wage_per_day),
        work_date: form.work_date,
        duration: form.duration.trim() || null,
        details: form.details.trim() || null,
        status: 'open',
      });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setSuccess('Labour requirement posted successfully!');

    setForm({
      work_type: '',
      location: '',
      workers_required: '1',
      wage_per_day: '',
      work_date: '',
      duration: '',
      details: '',
    });

    setShowForm(false);
    await refreshData();
    setSaving(false);
  };

  // Apply for a job
  const handleApply = async (jobId: string) => {
    if (!currentUser || currentUser.isGuest) return;

    setApplyingJobId(jobId);
    setError('');
    setSuccess('');

    const { error: applyError } = await supabase
      .from('farm_labour_applications')
      .insert({
        job_id: jobId,
        worker_id: currentUser.id,
        application_status: 'pending',
      });

    if (applyError) {
      setError(
        applyError.code === '23505'
          ? 'You have already applied for this job.'
          : applyError.message
      );
    } else {
      setAppliedJobIds((previous) => [...previous, jobId]);
      setSuccess('Your application has been submitted successfully!');
    }

    setApplyingJobId(null);
  };

  // Accept or reject an application
  const handleApplicationStatus = async (
    application: LabourApplication,
    newStatus: 'accepted' | 'rejected'
  ) => {
    if (!currentUser || currentUser.isGuest) return;

    setUpdatingApplicationId(application.id);
    setError('');
    setSuccess('');

    const { error: updateError } = await supabase
      .from('farm_labour_applications')
      .update({ application_status: newStatus })
      .eq('id', application.id);

    if (updateError) {
      setError(updateError.message);
      setUpdatingApplicationId(null);
      return;
    }

    if (newStatus === 'accepted') {
      const selectedJob = myJobs.find(
        (job) => job.id === application.job_id
      );

      if (selectedJob) {
        const acceptedCount = applications.filter(
          (item) =>
            item.job_id === application.job_id &&
            item.application_status === 'accepted'
        ).length + 1;

        if (acceptedCount >= selectedJob.workers_required) {
          const { error: jobUpdateError } = await supabase
            .from('farm_labour_jobs')
            .update({ status: 'filled' })
            .eq('id', selectedJob.id);

          if (jobUpdateError) {
            setError(jobUpdateError.message);
          }
        }
      }
    }

    setSuccess(
      newStatus === 'accepted'
        ? 'Worker application accepted!'
        : 'Worker application rejected.'
    );

    await refreshData();
    setUpdatingApplicationId(null);
  };

  if (isAuthLoading) {
    return <p className="p-6">Checking your account...</p>;
  }

  if (isGuest) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
        Please sign in with a registered account to use this feature.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Farm Labour Connect
        </h1>
        <p className="mt-1 text-gray-600">
          Find farm workers or discover available agricultural work.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-lg bg-green-50 p-3 text-green-700">
          {success}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setActiveTab('find')}
          className={`rounded-lg px-5 py-3 font-semibold ${
            activeTab === 'find'
              ? 'bg-green-700 text-white'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          Find Labour
        </button>

        <button
          onClick={() => setActiveTab('manage')}
          className={`rounded-lg px-5 py-3 font-semibold ${
            activeTab === 'manage'
              ? 'bg-green-700 text-white'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          Manage My Jobs ({myJobs.length})
        </button>
      </div>

      {loading ? (
        <p>Loading labour information...</p>
      ) : activeTab === 'find' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              Available Labour Opportunities
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              {showForm ? 'Cancel' : '+ Post Labour Requirement'}
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handlePostJob}
              className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg font-semibold">
                Post a Labour Requirement
              </h3>

              <input
                required
                value={form.work_type}
                onChange={(e) =>
                  setForm({ ...form, work_type: e.target.value })
                }
                placeholder="Type of work, e.g. harvesting"
                className="w-full rounded-lg border p-3"
              />

              <input
                required
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                placeholder="Village, district"
                className="w-full rounded-lg border p-3"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  type="number"
                  min="1"
                  value={form.workers_required}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      workers_required: e.target.value,
                    })
                  }
                  placeholder="Number of workers"
                  className="w-full rounded-lg border p-3"
                />

                <input
                  required
                  type="number"
                  min="1"
                  value={form.wage_per_day}
                  onChange={(e) =>
                    setForm({ ...form, wage_per_day: e.target.value })
                  }
                  placeholder="Daily wage (₹)"
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <label className="block text-sm font-medium text-gray-700">
                Work date
              </label>

              <input
                required
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.work_date}
                onChange={(e) =>
                  setForm({ ...form, work_date: e.target.value })
                }
                className="w-full rounded-lg border p-3"
              />

              <input
                value={form.duration}
                onChange={(e) =>
                  setForm({ ...form, duration: e.target.value })
                }
                placeholder="Duration, e.g. 3 days"
                className="w-full rounded-lg border p-3"
              />

              <textarea
                rows={3}
                value={form.details}
                onChange={(e) =>
                  setForm({ ...form, details: e.target.value })
                }
                placeholder="Additional details"
                className="w-full rounded-lg border p-3"
              />

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Posting...' : 'Submit Labour Requirement'}
              </button>
            </form>
          )}

          {jobs.length === 0 ? (
            <div className="rounded-xl border p-6 text-center">
              No labour jobs available yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {jobs.map((job) => {
                const isOwnJob = job.farmer_id === currentUser?.id;
                const hasApplied = appliedJobIds.includes(job.id);

                return (
                  <div
                    key={job.id}
                    className="rounded-xl border bg-white p-5 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold">
                      {job.work_type}
                    </h3>

                    <p className="mt-2 text-sm text-gray-600">
                      Location: {job.location}
                    </p>
                    <p className="text-sm text-gray-600">
                      Workers required: {job.workers_required}
                    </p>
                    <p className="text-sm text-gray-600">
                      Daily wage: ₹{job.wage_per_day}
                    </p>
                    <p className="text-sm text-gray-600">
                      Work date: {job.work_date}
                    </p>

                    {job.duration && (
                      <p className="text-sm text-gray-600">
                        Duration: {job.duration}
                      </p>
                    )}

                    {job.details && (
                      <p className="mt-3 text-sm text-gray-700">
                        {job.details}
                      </p>
                    )}

                    {isOwnJob ? (
                      <p className="mt-4 text-sm text-gray-500">
                        Your posted job
                      </p>
                    ) : (
                      <button
                        onClick={() => handleApply(job.id)}
                        disabled={
                          hasApplied || applyingJobId === job.id
                        }
                        className="mt-4 w-full rounded-lg bg-green-700 px-4 py-2 font-semibold text-white disabled:bg-gray-400"
                      >
                        {applyingJobId === job.id
                          ? 'Applying...'
                          : hasApplied
                            ? 'Already Applied'
                            : 'Apply for This Job'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold">
            My Posted Jobs and Applications
          </h2>

          {myJobs.length === 0 ? (
            <div className="rounded-xl border p-6 text-center">
              You have not posted any labour requirements yet.
            </div>
          ) : (
            myJobs.map((job) => {
              const jobApplications = applications.filter(
                (application) => application.job_id === job.id
              );

              const acceptedCount = jobApplications.filter(
                (application) =>
                  application.application_status === 'accepted'
              ).length;

              return (
                <div
                  key={job.id}
                  className="space-y-4 rounded-xl border bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {job.work_type}
                      </h3>

                      <p className="text-sm text-gray-600">
                        {job.location} · ₹{job.wage_per_day}/day
                      </p>

                      <p className="text-sm text-gray-600">
                        Work date: {job.work_date}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-800">
                      {job.status}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-gray-700">
                    Accepted workers: {acceptedCount} / {job.workers_required}
                  </p>

                  <div className="border-t pt-4">
                    <h4 className="mb-3 font-semibold">
                      Applications ({jobApplications.length})
                    </h4>

                    {jobApplications.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No workers have applied yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {jobApplications.map((application) => {
                          const profile =
                            applicantProfiles[application.worker_id];

                          return (
                            <div
                              key={application.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4"
                            >
                              <div>
                                <p className="font-semibold text-gray-800">
                                  {profile?.full_name || 'Worker'}
                                </p>

                                <p className="text-sm text-gray-600">
                                  Location: {profile?.location || 'Not provided'}
                                </p>

                                <p className="text-sm text-gray-500">
                                  Applied: {new Date(
                                    application.applied_at
                                  ).toLocaleDateString()}
                                </p>

                                <p className="text-sm capitalize text-gray-600">
                                  Status: {application.application_status}
                                </p>
                              </div>

                              {application.application_status === 'pending' &&
                                job.status === 'open' && (
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() =>
                                        handleApplicationStatus(
                                          application,
                                          'accepted'
                                        )
                                      }
                                      disabled={
                                        updatingApplicationId === application.id ||
                                        acceptedCount >= job.workers_required
                                      }
                                      className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                    >
                                      Accept
                                    </button>

                                    <button
                                      onClick={() =>
                                        handleApplicationStatus(
                                          application,
                                          'rejected'
                                        )
                                      }
                                      disabled={
                                        updatingApplicationId === application.id
                                      }
                                      className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <button
        onClick={() => void refreshData()}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        Refresh information
      </button>
    </div>
  );
};

export default FarmLabourView;
