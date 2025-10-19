import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Alert,
  Divider,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";

import { getAgentProfiles } from "../services/agent_proficiency_profiles/getProfiles";
import { getPredefinedProficiencies } from "../services/agent_proficiency_profiles/getPredefinedProficiencies";
import { saveAgentProfile } from "../services/agent_proficiency_profiles/saveProfile";
import { deleteAgentProfile } from "../services/agent_proficiency_profiles/deleteProfile";


const DemoBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 16,
  boxShadow: theme.shadows[3],
  background: "#fff",
  maxWidth: "95vw",
  width: "100%",
  minWidth: 900,
  margin: "32px auto",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
}));

function AgentProficiencyProfiles() {
  const [profiles, setProfiles] = useState([]);
  const [availableProficiencies, setAvailableProficiencies] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [profileEditDialogOpen, setProfileEditDialogOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [newProfileName, setNewProfileName] = useState("");

  // ------------------ Toast ------------------
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // ------------------ API Loaders ------------------
  const loadProfiles = async () => {
    try {
      const data = await getAgentProfiles();
      const formatted = (data.profiles || []).map((item) => ({
        profileName: item.profile_name,
        profile_id: item.profile_id || "",
        proficiencies: item.proficiencies || [],
      }));
      setProfiles(formatted);
    } catch {
      showMessage("error", "Failed to load profiles");
    }
  };

  const loadProficiencies = async () => {
    try {
      const data = await getPredefinedProficiencies();
      setAvailableProficiencies(data?.rawAttributes || []);
    } catch {
      showMessage("error", "Failed to load predefined proficiencies");
    }
  };

  useEffect(() => {
    loadProfiles();
    loadProficiencies();
  }, []);

  // ------------------ CRUD ------------------

  const handleAdd = async () => {
    await loadProficiencies();
    setSelectedProfile(null);
    setNewProfileName("");
    setSelectedAttributes([{ attribute: "", value: "", level: 1 }]);
    setProfileEditDialogOpen(true);
  };

  const handleEdit = async (profile) => {
    try {
      setSelectedProfile(profile);
      setProfileEditDialogOpen(true);
      await loadProficiencies();

      const mapped = (profile.proficiencies || []).map((p) => {
        const match = p.match(/^(.*?)=(.*?) \(L(\d+)\)$/);
        if (match)
          return {
            attribute: match[1],
            value: match[2],
            level: parseInt(match[3]),
          };
        return { attribute: "", value: "", level: 1 };
      });
      setSelectedAttributes(mapped.length ? mapped : [{ attribute: "", value: "", level: 1 }]);
    } catch {
      showMessage("error", "Failed to load proficiencies for edit");
    }
  };

  const handleDelete = (index) => {
    setDeleteIndex(index);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const profileToDelete = profiles[deleteIndex];
      await deleteAgentProfile(profileToDelete.profileName);
      showMessage("success", `Profile ${profileToDelete.profileName} deleted`);
      setDeleteDialogOpen(false);
      loadProfiles();
    } catch {
      showMessage("error", "Failed to delete profile");
    }
  };

  const handleSave = async () => {
    const profileName = selectedProfile?.profileName || newProfileName.trim();

    if (!profileName) {
      showMessage("error", "Profile name is required");
      return;
    }

    const proficiencies = selectedAttributes.map(
      (a) => `${a.attribute}=${a.value} (L${a.level})`
    );

    try {
      const action = selectedProfile?.profile_id ? "update" : "create";
      await saveAgentProfile({ profileName, proficiencies, action });
      showMessage("success", action === "update" ? "Profile updated" : "Profile added");
      setProfileEditDialogOpen(false);
      setNewProfileName("");
      loadProfiles();
    } catch {
      showMessage("error", "Failed to save profile");
    }
  };

  // ------------------ UI ------------------
  return (
    <DemoBox>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Profile Proficiencies
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          Add Profile
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        Manage profiles and assign their proficiencies.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      {message.text && (
        <Alert severity={message.type} sx={{ mb: 2 }}>
          {message.text}
        </Alert>
      )}

      {/* Profiles Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow sx={{ background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
              <TableCell><Typography fontWeight={600}>Profile Name</Typography></TableCell>
              <TableCell><Typography fontWeight={600}>Proficiencies</Typography></TableCell>
              <TableCell><Typography fontWeight={600}>Actions</Typography></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {profiles.map((profile, index) => (
              <TableRow key={index} hover>
                <TableCell sx={{ fontWeight: 500 }}>{profile.profileName}</TableCell>
                <TableCell>
                  {profile.proficiencies.length > 0 ? (
                    profile.proficiencies.map((prof, i) => (
                      <Chip key={i} label={prof} size="small" sx={{ mr: 0.5 }} />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">—</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => handleEdit(profile)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(index)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {profiles.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center">No profiles found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog
        open={profileEditDialogOpen}
        onClose={() => setProfileEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, pb: 1 }}>
          {selectedProfile?.profileName
            ? `Edit Proficiencies — ${selectedProfile.profileName}`
            : "Add New Profile"}
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {!selectedProfile?.profileName && (
            <TextField
              fullWidth
              label="Profile Name"
              value={newProfileName}
              sx={{ mb: 3 }}
              onChange={(e) => setNewProfileName(e.target.value)}
            />
          )}

          {selectedAttributes.map((attr, index) => (
            <Box
              key={index}
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 120px 40px",
                alignItems: "flex-start",
                gap: 2,
                mb: 2,
                pb: 2,
                borderBottom: "1px solid #eee",
              }}
            >
              {/* Attribute */}
              <FormControl fullWidth variant="outlined" sx={{ mt: 1 }}>
                <InputLabel>Attribute</InputLabel>
                <Select
                  label="Attribute"
                  value={attr.attribute}
                  onChange={(e) => {
                    const updated = [...selectedAttributes];
                    updated[index].attribute = e.target.value;
                    updated[index].value = "";
                    setSelectedAttributes(updated);
                  }}
                >
                  {availableProficiencies.map((prof) => (
                    <MenuItem key={prof.name} value={prof.name}>
                      {prof.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Value */}
              <FormControl fullWidth variant="outlined" sx={{ mt: 1 }}>
                <InputLabel>Value</InputLabel>
                <Select
                  label="Value"
                  value={attr.value}
                  onChange={(e) => {
                    const updated = [...selectedAttributes];
                    updated[index].value = e.target.value;
                    setSelectedAttributes(updated);
                  }}
                >
                  {(availableProficiencies.find((p) => p.name === attr.attribute)?.values || []).map(
                    (val) => (
                      <MenuItem key={val} value={val}>
                        {val}
                      </MenuItem>
                    )
                  )}
                </Select>
              </FormControl>

              {/* Level */}
              <TextField
                label="Level"
                type="number"
                value={attr.level}
                onChange={(e) => {
                  let value = parseInt(e.target.value || 1, 10);
                  if (isNaN(value)) value = 1;
                  if (value < 1) value = 1;
                  if (value > 5) value = 5;
                  const updated = [...selectedAttributes];
                  updated[index].level = value;
                  setSelectedAttributes(updated);
                }}
                inputProps={{ min: 1, max: 5, style: { textAlign: "center" } }}
                helperText="Range: 1 – 5"
                sx={{ mt: 1 }}
              />

              <IconButton
                color="error"
                sx={{ mt: 2 }}
                onClick={() =>
                  setSelectedAttributes(selectedAttributes.filter((_, i) => i !== index))
                }
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}

          {/* Add new row */}
          <Box sx={{ display: "flex", justifyContent: "flex-start", mt: 1 }}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              sx={{ textTransform: "none" }}
              onClick={() =>
                setSelectedAttributes([
                  ...selectedAttributes,
                  { attribute: "", value: "", level: 1 },
                ])
              }
            >
              + Add Proficiency
            </Button>
          </Box>
        </DialogContent>

        <DialogActions sx={{ pr: 3, pb: 2 }}>
          <Button onClick={() => setProfileEditDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this profile?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}

export default AgentProficiencyProfiles;
