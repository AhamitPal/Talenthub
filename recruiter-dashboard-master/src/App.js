import React, { useState, useEffect } from "react";
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Box, 
  Container,
  Avatar,
  Chip,
  CircularProgress
} from "@mui/material";
import HomeIcon from '@mui/icons-material/Home';
import WorkIcon from "@mui/icons-material/Work";

import PersonIcon from "@mui/icons-material/Person";
import PostJobForm from "./components/PostJobForm";
import JobPostings from "./components/JobPostings";
import CandidateUpload from "./components/CandidateUpload";

// Backend URL - Updated to port 4000
const BACKEND_URL = "http://localhost:4000";

function App() {
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [activeSection, setActiveSection] = useState("home");
  const [loading, setLoading] = useState(true);

  // Fetch jobs from backend on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/jobs`);
      if (response.ok) {
        const data = await response.json();
        // Transform backend data to match frontend format
        const transformedJobs = data.map(job => ({
          id: job._id || job.id,
          title: job.title,
          matches: 0, // Backend doesn't have matches initially
          department: job.skills?.[0] || "General", // Use first skill as department or default
          posted: job.createdAt ? getTimeAgo(new Date(job.createdAt)) : "Recently",
          status: "Active",
          description: job.description,
          skills: job.skills || []
        }));
        setJobs(transformedJobs);
      } else {
        console.error("Failed to fetch jobs");
        setJobs([]);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setJobs([]);
    }
    setLoading(false);
  };

  // Helper function to calculate time ago
  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (let [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval !== 1 ? 's' : ''} ago`;
      }
    }
    return 'just now';
  };

  const handleAddJob = async (job) => {
    // After successfully adding job in PostJobForm, refresh the jobs list
    await fetchJobs();
    setActiveSection("home");
    setSelectedJob(job.title);
  };

  return (
    <Box bgcolor="background.default" minHeight="100vh">
      <AppBar position="static" elevation={0} sx={{ 
        background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)',
        backdropFilter: 'blur(10px)'
      }}>
        <Toolbar sx={{ py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
            <Avatar 
              src="/logo.png" 
              alt="Logo" 
              sx={{ width: 40, height: 40, mr: 2, background: 'white' }} 
            />
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'white' }}>
              TalentVision
            </Typography>
          </Box>
          
          <Box sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
            <Button 
              color="inherit" 
              startIcon={<HomeIcon />}
              sx={{ 
                background: activeSection === "home" ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.1)',
                borderRadius: 2
              }}
              onClick={() => { setActiveSection("home"); setSelectedJob(null); }}
            >
              Home
            </Button>
            <Button 
              color="inherit" 
              startIcon={<WorkIcon />}
              sx={{
                background: activeSection === "postjob" ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.1)',
                borderRadius: 2
              }}
              onClick={() => { setActiveSection("postjob"); setSelectedJob(null); }}
            >
              Post a Job
            </Button>
            
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip 
              icon={<PersonIcon />} 
              label="Sarah Johnson" 
              variant="outlined" 
              sx={{ 
                color: 'white', 
                borderColor: 'rgba(255,255,255,0.3)',
                '& .MuiChip-icon': { color: 'white' }
              }} 
            />
          </Box>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {activeSection === "home" && (
          <>
            <Box sx={{ mb: 4 }}>
              <Typography 
                variant="h4" 
                gutterBottom 
                sx={{ 
                  background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 800,
                  mb: 1
                }}
              >
                Home
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                Your Active Job Postings
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                Manage and review your current job openings and analyze candidates.
              </Typography>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                <JobPostings 
                  jobs={jobs} 
                  onUploadResume={setSelectedJob}
                  selectedJob={selectedJob} 
                />

                {selectedJob && (
                  <Box sx={{ mt: 6 }}>
                    <CandidateUpload 
                      jobRole={selectedJob} 
                      jobs={jobs}
                    />
                  </Box>
                )}
              </>
            )}
          </>
        )}

        {activeSection === "postjob" && (
          <PostJobForm onAddJob={handleAddJob} backendUrl={BACKEND_URL} />
        )}
      </Container>
    </Box>
  );
}

export default App;
