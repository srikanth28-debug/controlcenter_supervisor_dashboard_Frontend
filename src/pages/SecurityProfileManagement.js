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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Checkbox,
  ListItemText,
  Chip,
  Alert,
  Divider,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";

import { getProfiles } from "../services/security_profile/getProfiles";
import { getTeamsTabs } from "../services/security_profile/getTeamsTabs";
import { saveProfile } from "../services/security_profile/saveProfile";
import { deleteProfile } from "../services/security_profile/deleteProfile";
import ReadOnlyField from "../components/ReadOnlyField";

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

function SecurityProfileManagement() {
  const [profiles, setProfiles] = useState([]);
  const [teams, setTeams] = useState([]);
  const [tabs, setTabs] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [formData, setFormData] = useState({
    securityProfile: "",
    team: "",
    tabNames: [],
  });
  const [message, setMessage] = useState({ type: "", text: "" });

  // ---------------- Messages ----------------
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // ---------------- Data loading ----------------
  const loadAll = async () => {
    try {
      const [profilesData, teamsTabsData] = await Promise.all([
        getProfiles(),
        getTeamsTabs(),
      ]);
      setProfiles(profilesData);
      setTeams(teamsTabsData.teams);
      setTabs(teamsTabsData.tabs);
    } catch {
      showMessage("error", "Failed to load data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ---------------- CRUD handlers ----------------
  const handleAdd = () => {
    setEditingIndex(null);
    setFormData({ securityProfile: "", team: "", tabNames: [] });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.securityProfile || !formData.team || formData.tabNames.length === 0) {
      showMessage("error", "All fields are required");
      return;
    }
    try {
      await saveProfile(formData, editingIndex !== null);
      showMessage("success", editingIndex !== null ? "Profile updated" : "Profile added");
      setDialogOpen(false);
      await loadAll();
    } catch {
      showMessage("error", "Failed to save profile");
    }
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setFormData(profiles[index]);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    try {
      const profile = profiles[deleteIndex];
      await deleteProfile(profile.securityProfile, profile.team);
      showMessage("success", "Profile deleted");
      setDeleteDialogOpen(false);
      await loadAll();
    } catch {
      showMessage("error", "Failed to delete profile");
    }
  };

  const exportConfig = () => {
    const configText = `export const USER_MAPPINGS = ${JSON.stringify(
      profiles,
      null,
      2
    )};`;
    const blob = new Blob([configText], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "profile-mappings-config.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ---------------- UI ----------------
  return (
    <DemoBox>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Security Profile Management
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="outlined" onClick={exportConfig}>
            Export Config
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Security Profile
          </Button>
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        Manage security profiles, teams, and dashboard tabs. Changes are persisted in DynamoDB.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      {message.text && <Alert severity={message.type}>{message.text}</Alert>}

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow sx={{ background: "#f9fafb" }}>
              <TableCell>Security Profile</TableCell>
              <TableCell>Team</TableCell>
              <TableCell>Tab Names</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {profiles.map((p, i) => (
              <TableRow key={i} hover>
                <TableCell>{p.securityProfile}</TableCell>
                <TableCell>
                  <Chip label={p.team} size="small" color="info" variant="outlined" />
                </TableCell>
                <TableCell>
                  {p.tabNames.map((tab) => (
                    <Chip key={tab} label={tab} size="small" sx={{ mr: 0.5 }} />
                  ))}
                </TableCell>
                <TableCell>
                  <IconButton color="primary" onClick={() => handleEdit(i)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => { setDeleteIndex(i); setDeleteDialogOpen(true); }}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {profiles.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No profiles found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {editingIndex !== null ? "Edit Security Profile" : "Add Security Profile"}
        </DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1, px: 1 }}>
          {editingIndex !== null ? (
            <ReadOnlyField label="Security Profile" value={formData.securityProfile} />
          ) : (
            <TextField
              label="Security Profile"
              variant="outlined"
              value={formData.securityProfile}
              onChange={(e) => setFormData({ ...formData, securityProfile: e.target.value })}
              fullWidth
              size="small"
              InputLabelProps={{ sx: { fontWeight: 500, color: "#475569" } }}
              sx={{
                "& fieldset": { borderColor: "#cbd5e1" },
                "&:hover fieldset": { borderColor: "#94a3b8" },
                "&.Mui-focused fieldset": { borderColor: "#2563eb" },
              }}
            />
          )}

          <FormControl fullWidth size="small">
            <InputLabel sx={{ fontWeight: 500 }}>Team</InputLabel>
            <Select
              label="Team"
              value={formData.team}
              onChange={(e) => setFormData({ ...formData, team: e.target.value })}
              MenuProps={{ PaperProps: { style: { maxHeight: 320 } } }}
              sx={{
                "& fieldset": { borderColor: "#cbd5e1" },
                "&:hover fieldset": { borderColor: "#94a3b8" },
                "&.Mui-focused fieldset": { borderColor: "#2563eb" },
              }}
            >
              {teams.map((team) => (
                <MenuItem key={team} value={team}>{team}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel sx={{ fontWeight: 500 }}>Tab Names</InputLabel>
            <Select
              multiple
              label="Tab Names"
              value={formData.tabNames}
              onChange={(e) => setFormData({ ...formData, tabNames: e.target.value })}
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((value) => <Chip key={value} label={value} size="small" />)}
                </Box>
              )}
              MenuProps={{ PaperProps: { style: { maxHeight: 360 } } }}
              sx={{
                "& fieldset": { borderColor: "#cbd5e1" },
                "&:hover fieldset": { borderColor: "#94a3b8" },
                "&.Mui-focused fieldset": { borderColor: "#2563eb" },
              }}
            >
              {tabs.map((tab) => (
                <MenuItem key={tab} value={tab}>
                  <Checkbox checked={formData.tabNames.includes(tab)} />
                  <ListItemText primary={tab} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingIndex !== null ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this security profile?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}

export default SecurityProfileManagement;
