import React, { useState } from "react";
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  MenuItem, 
  Paper,
  Alert,
  Chip,
  IconButton
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";

const departments = [
  "Engineering", 
  "Operations", 
  "Product", 
  "Sales", 
  "Marketing",
  "Data Science",
  "Design",
  "Human Resources",
  "Finance"
];

function PostJobForm({ onAddJob, backendUrl }) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(departments[0]);
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`${backendUrl}/api/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title, 
          description,
          skills: skills.length > 0 ? skills : [department] // Use skills array or default to department
        })
      });

      if (response.ok) {
        const job = await response.json();
        setSuccess(true);
        
        // Call parent callback with job data
        onAddJob({
          id: job._id || job.id,
          title,
          department,
          description,
          skills,
          posted: "just now",
          status: "Active"
        });

        // Reset form
        setTitle("");
        setDepartment(departments[0]);
        setDescription("");
        setSkills([]);
        
        // Show success message for 3 seconds
        setTimeout(() => {
          setSuccess(false);
        }, 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Job posting failed. Please try again.");
      }
    } catch (err) {
      setError("Network or API error while posting job: " + err.message);
    }
    setLoading(false);
  };

  return (
    <Paper sx={{ p: 4, mb: 4, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ 
        background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        mb: 3
      }}>
        Post a New Job
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Job posted successfully! Redirecting to home...
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 3 }}
      >
        <TextField
          label="Job Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          fullWidth
          placeholder="e.g., Senior Machine Learning Engineer"
          variant="outlined"
        />

        <TextField
          label="Department"
          select
          value={department}
          onChange={e => setDepartment(e.target.value)}
          required
          fullWidth
          variant="outlined"
        >
          {departments.map((dept, idx) => (
            <MenuItem key={idx} value={dept}>{dept}</MenuItem>
          ))}
        </TextField>

        <TextField
          label="Job Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
          multiline
          minRows={4}
          fullWidth
          placeholder="Describe the role, responsibilities, and requirements..."
          variant="outlined"
        />

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
            Required Skills
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField
              size="small"
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., Python, React, Machine Learning"
              fullWidth
              variant="outlined"
            />
            <Button 
              variant="contained" 
              onClick={handleAddSkill}
              startIcon={<AddIcon />}
              sx={{ 
                background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)',
                minWidth: '120px'
              }}
            >
              Add
            </Button>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {skills.map((skill, idx) => (
              <Chip
                key={idx}
                label={skill}
                onDelete={() => handleRemoveSkill(skill)}
                color="primary"
                deleteIcon={<CloseIcon />}
              />
            ))}
          </Box>
          {skills.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              Add skills to help match candidates more accurately
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setTitle("");
              setDepartment(departments[0]);
              setDescription("");
              setSkills([]);
              setError(null);
            }}
            disabled={loading}
          >
            Clear
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{ 
              px: 4,
              background: 'linear-gradient(135deg, #242582 0%, #553c9a 100%)',
              fontWeight: 600
            }}
          >
            {loading ? "Posting..." : "Post Job"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default PostJobForm;
