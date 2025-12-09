import React, { useState } from "react";
import {
  Box, Typography, Button, List, ListItem, ListItemText,
  ListItemAvatar, Avatar, Card, CardContent, LinearProgress,
  Chip, Divider, Collapse, IconButton, Alert
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import axios from "axios";

// Backend Node.js server URL (adjust port as needed)
const BACKEND_URL = "http://localhost:4000"; // Change to your backend port

function CandidateUpload({ jobRole, jobs }) {
  const [analysis, setAnalysis] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);
  const [error, setError] = useState(null);

  const getScoreColor = (score) => {
    if (score >= 90) return '#4caf50';
    if (score >= 80) return '#ff9800';
    return '#f44336';
  };

  /*const handleFiles = async (e) => {
    setUploading(true);
    setError(null);
    const files = Array.from(e.target.files);

    try {
      // Upload each resume to Node.js backend
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("role", jobRole);
        
        // Send to Node.js backend /upload endpoint
        const response = await axios.post(`${BACKEND_URL}/api/resumes/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        
        return response.data;
      });

      const results = await Promise.all(uploadPromises);
      
      // Transform backend response to display format
      const candidates = results.map((result, idx) => ({
        candidateName: result.resume.contact?.name || result.resume.filename || `Candidate ${idx + 1}`,
        email: result.resume.contact?.email || "N/A",
        phone: result.resume.contact?.phone || "N/A",
        extractedText: result.resume.extractedText,
        // Get the top job match
        topMatch: result.rankedJobs && result.rankedJobs.length > 0 ? result.rankedJobs[0] : null,
        allMatches: result.rankedJobs || []
      })).map(candidate => ({
        ...candidate,
        // Use finalScore from top match as the fit score
        fitScore: candidate.topMatch?.finalScore ? (candidate.topMatch.finalScore * 20) : 0, // Scale to 0-100
        skills: candidate.topMatch?.matchedSkills || [],
        extracted: {
          Name: candidate.candidateName,
          Email: candidate.email,
          Phone: candidate.phone,
          "Experience Score": candidate.topMatch?.experienceScore || 0,
          "Projects Found": candidate.topMatch?.projectsFound || 0
        }
      }));

      setAnalysis(candidates);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.error || err.message || "Failed to analyze resumes");
    }
    setUploading(false);
  };*/
  const handleFiles = async (e) => {
  const files = Array.from(e.target.files);
  

  setAnalysis([]);
  setUploading(true);
  setError(null);

  try {
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("role", jobRole);
      
      const response = await axios.post(`${BACKEND_URL}/api/resumes/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      console.log("Backend Response:", response.data);
      return response.data;
    });

    const results = await Promise.all(uploadPromises);
    console.log("All Results:", results);
    
    const candidates = results.map((result, idx) => {
      const topMatch = result.rankedJobs?.[0];
      
      let fitScore = 0;
      if (topMatch && topMatch.finalScore) {
        fitScore = topMatch.finalScore;
      }
      
      return {
        candidateName: result.resume.contact?.name || `Candidate ${idx + 1}`,
        email: result.resume.contact?.email || "N/A",
        phone: result.resume.contact?.phone || "N/A",
        fitScore: fitScore,
        skills: topMatch?.matchedSkills || [],
        extracted: {
          Name: result.resume.contact?.name || "N/A",
          Email: result.resume.contact?.email || "N/A",
          Phone: result.resume.contact?.phone || "N/A"
         
        }
      };
    });
    setAnalysis(candidates);
  } catch (err) {
    console.error("Upload error:", err);
    setError(err.response?.data?.error || err.message || "Failed to analyze resumes");
  } finally {
    setUploading(false);
   
    const fileInput = document.getElementById("file-upload");
    if (fileInput) {
      fileInput.value = "";
    }
  }
};


   


  return (
    <Card elevation={2} sx={{ mt: 4 }}>
      <CardContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Upload & Analyze Candidates for "{jobRole}"
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload multiple candidate resumes (PDF, DOC, DOCX) for AI-powered analysis. Contact info will be automatically extracted.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box sx={{
          border: '2px dashed #ddd', borderRadius: 2, p: 4, textAlign: 'center', mb: 3,
          background: '#fafafa', '&:hover': { borderColor: '#242582', backgroundColor: '#f8f9ff' }
        }}>
          <input
            accept=".pdf,.doc,.docx"
            style={{ display: 'none' }}
            id="file-upload"
            multiple
            type="file"
            onChange={handleFiles}
            disabled={uploading}
          />
          <label htmlFor="file-upload">
            <CloudUploadIcon sx={{ fontSize: 48, color: '#242582', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              {uploading ? 'Analyzing Files...' : 'Drop files here or click to upload'}
            </Typography>
            <Button
              variant="contained"
              component="span"
              disabled={uploading}
              sx={{ background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)', fontWeight: 600 }}
            >
              {uploading ? 'Processing...' : 'Select Files'}
            </Button>
          </label>
        </Box>

        {uploading && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Parsing resumes and analyzing with ML API...
            </Typography>
            <LinearProgress />
          </Box>
        )}

        {Array.isArray(analysis) && analysis.length > 0 && (
          <List sx={{ bgcolor: 'background.paper', borderRadius: 2 }}>
            {analysis.sort((a, b) => b.fitScore - a.fitScore).map((candidate, idx) =>
              <React.Fragment key={idx}>
                <ListItem
                  sx={{
                    py: 2, alignItems: 'flex-start',
                    '&:hover': { backgroundColor: '#f8f9ff' }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{
                      background: getScoreColor(candidate.fitScore),
                      fontWeight: 700
                    }}>{idx + 1}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {candidate.candidateName}
                        </Typography>
                        <Chip
                          label={`${candidate.fitScore.toFixed(1)}% Fit`}
                          size="small"
                          sx={{
                            backgroundColor: getScoreColor(candidate.fitScore),
                            color: 'white',
                            fontWeight: 600
                          }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                        >
                          {openIndex === idx ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <LinearProgress
                          variant="determinate"
                          value={candidate.fitScore}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#f5f5f5',
                            '& .MuiLinearProgress-bar': {
                              backgroundColor: getScoreColor(candidate.fitScore)
                            }
                          }}
                        />
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                          {candidate.skills.map((skill, skillIndex) =>
                            <Chip key={skillIndex} label={skill} size="small" variant="outlined" color="primary" />
                          )}
                        </Box>
                        <Collapse in={openIndex === idx}>
                          <Box sx={{ mt: 2, p: 2, bgcolor: "#f1f2f8", borderRadius: 2 }}>
                            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Candidate Info:</Typography>
                            {Object.entries(candidate.extracted).map(([key, value]) =>
                              <Typography key={key} variant="body2" sx={{ mb: 0.5 }}>
                                <b>{key}:</b> {String(value)}
                              </Typography>
                            )}
                          </Box>
                        </Collapse>
                      </Box>
                    }
                  />
                </ListItem>
                {idx < analysis.length - 1 && <Divider />}
              </React.Fragment>
            )}
          </List>
        )}
      </CardContent>
    </Card>
  );
}

export default CandidateUpload;
