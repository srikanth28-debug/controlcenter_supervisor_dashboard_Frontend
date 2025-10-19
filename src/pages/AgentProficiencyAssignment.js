import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, IconButton, Chip, Alert, Popover,
  List, ListItem, ListItemIcon, ListItemText, Checkbox, Divider,
  Tooltip, InputBase, Autocomplete
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  FilterAltOutlined as FilterIcon
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";

// ✅ Import modular service functions
import { getAgents } from "../services/agent_proficiency_assignment/getAgents";
import { getProfiles } from "../services/agent_proficiency_assignment/getProfiles";
import { saveAgentProfile } from "../services/agent_proficiency_assignment/saveAgentProfile";
import { deleteAgentProfile } from "../services/agent_proficiency_assignment/deleteAgentProfile";

const DemoBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 16,
  boxShadow: theme.shadows[3],
  background: "#fff",
  maxWidth: "95vw",
  width: "100%",
  minWidth: 900,
  minHeight: 120,
  margin: "32px auto",
  display: "flex",
  flexDirection: "column",
}));

export default function AgentProficiencyAssignment() {
  const [agents, setAgents] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Filter states
  const [hierarchyAnchor, setHierarchyAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [selectedHierarchies, setSelectedHierarchies] = useState(new Set());
  const [selectedProfiles, setSelectedProfiles] = useState(new Set());
  const [hierarchySearch, setHierarchySearch] = useState("");
  const [profileSearch, setProfileSearch] = useState("");

  // Form data
  const [formData, setFormData] = useState({
    agentLogin: "",
    agentName: "",
    agentHierarchy: "",
    profileId: "",
    profileName: "",
  });

  // -------------------- Toast --------------------
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // -------------------- API Loaders --------------------
  const loadAgents = async () => {
    try {
      const data = await getAgents();
      const formatted = (data.agents || []).map((item) => ({
        agentLogin: item.agent_login,
        agentName: item.agent_name,
        agentHierarchy: item.agent_hierarchy || "—",
        profileName: item.profile_name || "—",
        profileId: item.profile_id || "",
      }));
      setAgents(formatted);
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to load agents");
    }
  };

  const loadProfiles = async () => {
    try {
      const data = await getProfiles();
      const formatted = (data.profiles || []).map((item) => ({
        id: item.profile_id,
        name: item.profile_name,
      }));
      setProfiles(formatted);
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to load profiles");
    }
  };

  useEffect(() => { loadAgents(); loadProfiles(); }, []);

  const selectedProfileOption = useMemo(() => {
    return (
      profiles.find((p) => p.id === formData.profileId) ||
      profiles.find((p) => p.name === formData.profileName) ||
      null
    );
  }, [profiles, formData.profileId, formData.profileName]);

  // -------------------- Filtering --------------------
  const hierarchyCounts = useMemo(() => {
    const map = new Map();
    for (const a of agents) {
      const key = a.agentHierarchy || "—";
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [agents]);

  const profileCounts = useMemo(() => {
    const map = new Map();
    for (const a of agents) {
      const key = a.profileName || "—";
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [agents]);

  const filteredHierarchyOptions = useMemo(() => {
    const q = hierarchySearch.trim().toLowerCase();
    return hierarchyCounts.filter(([name]) => name.toLowerCase().includes(q));
  }, [hierarchyCounts, hierarchySearch]);

  const filteredProfileOptions = useMemo(() => {
    const q = profileSearch.trim().toLowerCase();
    return profileCounts.filter(([name]) => name.toLowerCase().includes(q));
  }, [profileCounts, profileSearch]);

  const filteredAgents = useMemo(() => {
    return agents.filter((a) => {
      const matchHierarchy =
        selectedHierarchies.size === 0 || selectedHierarchies.has(a.agentHierarchy);
      const matchProfile =
        selectedProfiles.size === 0 || selectedProfiles.has(a.profileName);
      return matchHierarchy && matchProfile;
    });
  }, [agents, selectedHierarchies, selectedProfiles]);

  // -------------------- CSV Export --------------------
  const handleExportCSV = () => {
    const headers = ["Agent Login", "Agent Name", "Hierarchy", "Profile"];
    const rows = filteredAgents.map((a) => [
      a.agentLogin,
      a.agentName,
      a.agentHierarchy,
      a.profileName,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "agent_profiles.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // -------------------- CRUD --------------------
  const handleEdit = (index) => {
    setEditingIndex(index);
    setFormData(agents[index]);
    setDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const agentToDelete = agents[deleteIndex];
      await deleteAgentProfile(agentToDelete.agentLogin);
      showMessage("success", `Agent ${agentToDelete.agentLogin} deleted`);
      setDeleteDialogOpen(false);
      loadAgents();
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to delete agent");
    }
  };

  const handleSave = async () => {
    const profile = selectedProfileOption;
    if (!formData.agentLogin || !formData.agentName) {
      showMessage("error", "Agent Login and Name are required");
      return;
    }
    try {
      const action = editingIndex !== null ? "update" : "create";
      await saveAgentProfile({
        action,
        agent_login: formData.agentLogin,
        agent_name: formData.agentName,
        profile_id: profile ? profile.id : "",
        profile_name: profile ? profile.name : "",
      });
      showMessage("success", action === "update" ? "Agent updated" : "Agent added");
      setDialogOpen(false);
      setEditingIndex(null);
      loadAgents();
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to save agent");
    }
  };

  // -------------------- Filter Selection --------------------
  const toggleHierarchy = (name) => {
    const next = new Set(selectedHierarchies);
    next.has(name) ? next.delete(name) : next.add(name);
    setSelectedHierarchies(next);
  };
  const toggleProfile = (name) => {
    const next = new Set(selectedProfiles);
    next.has(name) ? next.delete(name) : next.add(name);
    setSelectedProfiles(next);
  };

  const allHierSelected = selectedHierarchies.size === hierarchyCounts.length;
  const allProfSelected = selectedProfiles.size === profileCounts.length;

  const handleSelectAllHier = () => {
    if (allHierSelected) setSelectedHierarchies(new Set());
    else setSelectedHierarchies(new Set(hierarchyCounts.map(([n]) => n)));
  };
  const handleSelectAllProf = () => {
    if (allProfSelected) setSelectedProfiles(new Set());
    else setSelectedProfiles(new Set(profileCounts.map(([n]) => n)));
  };

  // -------------------- UI --------------------
  return (
    <DemoBox>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Agent Profiles</Typography>
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportCSV}>
          Download CSV
        </Button>
      </Box>

      {message.text && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      {/* Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Agent Login</TableCell>
              <TableCell>Agent Name</TableCell>

              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Tooltip title="Filter Hierarchy">
                    <IconButton size="small" onClick={(e) => setHierarchyAnchor(e.currentTarget)}>
                      <FilterIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Typography variant="body2" fontWeight={600}>Hierarchy</Typography>
                </Box>
              </TableCell>

              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Tooltip title="Filter Profile">
                    <IconButton size="small" onClick={(e) => setProfileAnchor(e.currentTarget)}>
                      <FilterIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Typography variant="body2" fontWeight={600}>Profile</Typography>
                </Box>
              </TableCell>

              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredAgents.map((agent, index) => (
              <TableRow key={index} hover>
                <TableCell>{agent.agentLogin}</TableCell>
                <TableCell>
                  <Chip label={agent.agentName} size="small" color="info" variant="outlined" />
                </TableCell>
                <TableCell>{agent.agentHierarchy}</TableCell>
                <TableCell>
                  <Chip label={agent.profileName} size="small" color="primary" variant="outlined" />
                </TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => handleEdit(index)} color="primary"><EditIcon /></IconButton>
                  <IconButton size="small" onClick={() => { setDeleteIndex(index); setDeleteDialogOpen(true); }} color="error"><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {filteredAgents.length === 0 && (
              <TableRow><TableCell colSpan={5} align="center">No agents found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* HIERARCHY FILTER POPUP */}
      <Popover open={Boolean(hierarchyAnchor)} anchorEl={hierarchyAnchor} onClose={() => setHierarchyAnchor(null)}>
        <Box sx={{ p: 1.5, width: 300 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Checkbox
              checked={allHierSelected}
              indeterminate={!allHierSelected && selectedHierarchies.size > 0}
              onChange={handleSelectAllHier}
            />
            <Typography variant="subtitle2">Select All ({hierarchyCounts.length})</Typography>
          </Box>
          <Divider />
          <Box sx={{ px: 1, pb: 1, pt: 1 }}>
            <InputBase placeholder="Search…" value={hierarchySearch} onChange={(e) => setHierarchySearch(e.target.value)} fullWidth
              sx={{ border: "1px solid #ddd", borderRadius: 1, px: 1, py: 0.5 }} />
          </Box>
          <List dense sx={{ maxHeight: 300, overflowY: "auto" }}>
            {filteredHierarchyOptions.map(([name, count]) => (
              <ListItem key={name} button onClick={() => toggleHierarchy(name)}>
                <ListItemIcon><Checkbox edge="start" checked={selectedHierarchies.has(name)} /></ListItemIcon>
                <ListItemText primary={name} secondary={`${count} agents`} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Popover>

      {/* PROFILE FILTER POPUP */}
      <Popover open={Boolean(profileAnchor)} anchorEl={profileAnchor} onClose={() => setProfileAnchor(null)}>
        <Box sx={{ p: 1.5, width: 300 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Checkbox
              checked={allProfSelected}
              indeterminate={!allProfSelected && selectedProfiles.size > 0}
              onChange={handleSelectAllProf}
            />
            <Typography variant="subtitle2">Select All ({profileCounts.length})</Typography>
          </Box>
          <Divider />
          <Box sx={{ px: 1, pb: 1, pt: 1 }}>
            <InputBase placeholder="Search…" value={profileSearch} onChange={(e) => setProfileSearch(e.target.value)} fullWidth
              sx={{ border: "1px solid #ddd", borderRadius: 1, px: 1, py: 0.5 }} />
          </Box>
          <List dense sx={{ maxHeight: 300, overflowY: "auto" }}>
            {filteredProfileOptions.map(([name, count]) => (
              <ListItem key={name} button onClick={() => toggleProfile(name)}>
                <ListItemIcon><Checkbox edge="start" checked={selectedProfiles.has(name)} /></ListItemIcon>
                <ListItemText primary={name} secondary={`${count} agents`} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Popover>

      {/* EDIT DIALOG */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingIndex !== null ? "Edit Agent" : "Add Agent"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField label="Agent Login" value={formData.agentLogin} fullWidth disabled />
            <TextField label="Agent Name" value={formData.agentName} fullWidth disabled />
            <TextField label="Hierarchy" value={formData.agentHierarchy} fullWidth disabled />
            <Autocomplete
              options={profiles}
              getOptionLabel={(option) => option.name || ""}
              value={profiles.find((p) => p.id === formData.profileId) || profiles.find((p) => p.name === formData.profileName) || null}
              onChange={(event, newValue) => {
                setFormData({
                  ...formData,
                  profileId: newValue ? newValue.id : "",
                  profileName: newValue ? newValue.name : "",
                });
              }}
              renderInput={(params) => <TextField {...params} label="Select Profile" placeholder="Search profile…" fullWidth />}
              fullWidth clearOnEscape isOptionEqualToValue={(opt, val) => opt.id === val.id}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent><Typography>Are you sure you want to delete this mapping?</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}
