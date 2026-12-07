import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, LogOut, LogIn, UserPlus, Trash2, Plus, MapPin, DollarSign, Building } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';


function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showJobForm, setShowJobForm] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeTab, setActiveTab] = useState('browse');

  const [loginForm, setLoginForm] = useState({ email: '', password: '', role: 'jobseeker' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', role: 'jobseeker' });
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', salary: '', description: '', requirements: ''
  });
  const [applicationForm, setApplicationForm] = useState({
    email: '', resume: '', address: '', collegeName: '', collegeStartYear: '', collegeEndYear: ''
  });

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
  };

  // Axios config with token
  const getAxiosConfig = () => ({
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  // Fetch user data and jobs on mount
  useEffect(() => {
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
      fetchJobs();
      if (userData?.role === 'jobseeker') {
        fetchMyApplications();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      showAlert('Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const response = await axios.get(`${API_URL}/applications/my-applications`, getAxiosConfig());
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleLogin = async () => {
    if (!loginForm.email || !loginForm.password) {
      showAlert('Please fill all fields', 'error');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/auth/login`, loginForm);
      const { token: newToken, user: userData } = response.data;
      
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      setShowLogin(false);
      setLoginForm({ email: '', password: '', role: 'jobseeker' });
      showAlert(`Welcome back, ${userData.name}!`);
      
      // Fetch fresh data
      await fetchJobs();
      if (userData.role === 'jobseeker') {
        await fetchMyApplications();
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerForm.name || !registerForm.email || !registerForm.password) {
      showAlert('Please fill all fields', 'error');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/auth/register`, registerForm);
      const { token: newToken, user: userData } = response.data;
      
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      setShowRegister(false);
      setRegisterForm({ name: '', email: '', password: '', role: 'jobseeker' });
      showAlert('Registration successful!');
      
      await fetchJobs();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async () => {
    if (!jobForm.title || !jobForm.company || !jobForm.location) {
      showAlert('Please fill all required fields', 'error');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/jobs`, jobForm, getAxiosConfig());
      setJobs([response.data, ...jobs]);
      setShowJobForm(false);
      setJobForm({ title: '', company: '', location: '', salary: '', description: '', requirements: '' });
      showAlert('Job posted successfully!');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to post job', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${API_URL}/jobs/${jobId}`, getAxiosConfig());
      setJobs(jobs.filter(job => job._id !== jobId));
      showAlert('Job deleted successfully!');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to delete job', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!applicationForm.email || !applicationForm.resume || !applicationForm.address || !applicationForm.collegeName) {
      showAlert('Please fill all required fields', 'error');
      return;
    }

    try {
      setLoading(true);
      const applicationData = {
        jobId: selectedJob._id,
        ...applicationForm
      };
      const response = await axios.post(`${API_URL}/applications`, applicationData, getAxiosConfig());
      setApplications([response.data, ...applications]);
      setShowApplyForm(false);
      setSelectedJob(null);
      setApplicationForm({ email: '', resume: '', address: '', collegeName: '', collegeStartYear: '', collegeEndYear: '' });
      showAlert('Application submitted successfully!');
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to submit application', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setJobs([]);
    setApplications([]);
    setActiveTab('browse');
    showAlert('Logged out successfully!');
  };

  const myPostedJobs = user?.role === 'recruiter' 
    ? jobs.filter(job => job.postedBy?._id === user.id || job.postedBy === user.id) 
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Briefcase size={28} />
              <span className="text-xl font-bold">DreamDesk</span>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <span className="bg-white text-blue-600 px-4 py-1 rounded-full text-sm font-semibold">
                    {user.role === 'recruiter' ? 'Recruiter' : 'Job Seeker'}: {user.name || user.email}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 hover:bg-blue-700 px-3 py-2 rounded"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowLogin(true)}
                    className="flex items-center space-x-1 hover:bg-blue-700 px-3 py-2 rounded"
                  >
                    <LogIn size={18} />
                    <span>Login</span>
                  </button>
                  <button
                    onClick={() => setShowRegister(true)}
                    className="flex items-center space-x-1 bg-white text-blue-600 hover:bg-gray-100 px-4 py-2 rounded font-semibold"
                  >
                    <UserPlus size={18} />
                    <span>Register</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {alert.show && (
        <div className={`mx-4 mt-4 p-4 rounded-lg ${alert.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {alert.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user ? (
          <div className="text-center py-20">
            <Briefcase size={100} className="mx-auto text-blue-600 mb-6" />
            <h1 className="text-5xl font-bold text-gray-900 mb-4">Welcome to DreamDesk</h1>
            <p className="text-xl text-gray-600 mb-8">Find your dream job or hire top talent</p>
            <div className="space-x-4">
              <button
                onClick={() => setShowLogin(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700"
              >
                Login
              </button>
              <button
                onClick={() => setShowRegister(true)}
                className="bg-white text-blue-600 border-2 border-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50"
              >
                Register
              </button>
            </div>
          </div>
        ) : (
          <>
            {user.role === 'recruiter' && (
              <div className="mb-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 inline-flex">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-6 py-2 rounded-md font-medium ${activeTab === 'all' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    All Jobs
                  </button>
                  <button
                    onClick={() => setActiveTab('myJobs')}
                    className={`px-6 py-2 rounded-md font-medium ${activeTab === 'myJobs' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    My Posted Jobs
                  </button>
                </div>
              </div>
            )}

            {user.role === 'jobseeker' && (
              <div className="mb-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 inline-flex">
                  <button
                    onClick={() => setActiveTab('browse')}
                    className={`px-6 py-2 rounded-md font-medium ${activeTab === 'browse' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    Browse Jobs
                  </button>
                  <button
                    onClick={() => setActiveTab('applications')}
                    className={`px-6 py-2 rounded-md font-medium ${activeTab === 'applications' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    My Applications
                  </button>
                </div>
              </div>
            )}

            {user.role === 'recruiter' && activeTab === 'all' && (
              <div className="mb-6 text-right">
                <button
                  onClick={() => setShowJobForm(true)}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 inline-flex items-center space-x-2 disabled:opacity-50"
                >
                  <Plus size={20} />
                  <span>Post New Job</span>
                </button>
              </div>
            )}

            {loading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}

            {!loading && ((user.role === 'recruiter' && activeTab === 'all') || (user.role === 'jobseeker' && activeTab === 'browse')) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {jobs.length === 0 ? (
                  <div className="col-span-2 text-center py-12 text-gray-500">
                    No jobs available at the moment
                  </div>
                ) : (
                  jobs.map(job => (
                    <div key={job._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h3>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-gray-600">
                          <Building size={18} className="mr-2" />
                          <span>{job.company}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <MapPin size={18} className="mr-2" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <DollarSign size={18} className="mr-2" />
                          <span>{job.salary}</span>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-3">{job.description}</p>
                      <div className="mb-4">
                        <span className="font-semibold text-gray-700">Requirements: </span>
                        <span className="text-gray-600">{job.requirements}</span>
                      </div>
                      <div className="flex space-x-2">
                        {user.role === 'jobseeker' && (
                          <button
                            onClick={() => {
                              setSelectedJob(job);
                              setShowApplyForm(true);
                            }}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-semibold"
                          >
                            Apply Now
                          </button>
                        )}
                        {user.role === 'recruiter' && (job.postedBy?._id === user.id || job.postedBy === user.id) && (
                          <button
                            onClick={() => handleDeleteJob(job._id)}
                            disabled={loading}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 inline-flex items-center space-x-1 disabled:opacity-50"
                          >
                            <Trash2 size={18} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {user.role === 'recruiter' && activeTab === 'myJobs' && !loading && (
              <div>
                {myPostedJobs.length === 0 ? (
                  <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <h3 className="text-xl font-semibold text-gray-700 mb-4">You haven't posted any jobs yet</h3>
                    <button
                      onClick={() => setShowJobForm(true)}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 inline-flex items-center space-x-2"
                    >
                      <Plus size={20} />
                      <span>Post Your First Job</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {myPostedJobs.map(job => (
                      <div key={job._id} className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h3>
                        <p className="text-gray-600 mb-3">{job.company} • {job.location}</p>
                        <p className="text-gray-700 mb-4">{job.description}</p>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          disabled={loading}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 inline-flex items-center space-x-1 disabled:opacity-50"
                        >
                          <Trash2 size={18} />
                          <span>Delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {user.role === 'jobseeker' && activeTab === 'applications' && !loading && (
              <div>
                {applications.length === 0 ? (
                  <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <h3 className="text-xl font-semibold text-gray-700">You haven't applied to any jobs yet</h3>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {applications.map(app => (
                      <div key={app._id} className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          {app.jobId?.title || 'Job Title'}
                        </h3>
                        <p className="text-gray-600 mb-2">
                          Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                        <p className="text-gray-700 mb-2">
                          College: {app.collegeName} ({app.collegeStartYear} - {app.collegeEndYear})
                        </p>
                        <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                          Application Submitted
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Login</h2>
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="password"
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={loginForm.role}
                onChange={(e) => setLoginForm({...loginForm, role: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="jobseeker">Job Seeker</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowLogin(false)}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleLogin}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Register</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={registerForm.name}
                onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="email"
                placeholder="Email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="password"
                placeholder="Password"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={registerForm.role}
                onChange={(e) => setRegisterForm({...registerForm, role: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="jobseeker">Job Seeker</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowRegister(false)}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRegister}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
              >
                {loading ? 'Registering...' : 'Register'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Job Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Post New Job</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Job Title *"
                value={jobForm.title}
                onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Company Name *"
                value={jobForm.company}
                onChange={(e) => setJobForm({...jobForm, company: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Location *"
                value={jobForm.location}
                onChange={(e) => setJobForm({...jobForm, location: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Salary Range"
                value={jobForm.salary}
                onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <textarea
                placeholder="Job Description"
                rows="3"
                value={jobForm.description}
                onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Requirements (comma separated)"
                value={jobForm.requirements}
                onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowJobForm(false)}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePostJob}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
              >
                {loading ? 'Posting...' : 'Post Job'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyForm && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Apply for {selectedJob.title}</h2>
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email *"
                value={applicationForm.email}
                onChange={(e) => setApplicationForm({...applicationForm, email: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Resume URL or File Name *"
                value={applicationForm.resume}
                onChange={(e) => setApplicationForm({...applicationForm, resume: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <textarea
                placeholder="Address *"
                rows="2"
                value={applicationForm.address}
                onChange={(e) => setApplicationForm({...applicationForm, address: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="College Name *"
                value={applicationForm.collegeName}
                onChange={(e) => setApplicationForm({...applicationForm, collegeName: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Start Year"
                  value={applicationForm.collegeStartYear}
                  onChange={(e) => setApplicationForm({...applicationForm, collegeStartYear: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="End Year"
                  value={applicationForm.collegeEndYear}
                  onChange={(e) => setApplicationForm({...applicationForm, collegeEndYear: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowApplyForm(false);
                  setSelectedJob(null);
                }}
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;