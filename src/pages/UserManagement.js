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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Chip,
  Alert,
  Divider,
  OutlinedInput,   // ✅ <-- ADD THIS LINE
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";

import { getUsers } from "../services/user_management/getUsers";
import { getTeamsProfiles } from "../services/user_management/getTeamsProfiles";
import { saveUser } from "../services/user_management/saveUser";
import { deleteUser } from "../services/user_management/deleteUser";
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
}));

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [accessLevels, setAccessLevels] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    team: "",
    accessLevel: "",
  });
  const [message, setMessage] = useState({ type: "", text: "" });

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const loadAll = async () => {
    try {
      const [userList, teamProfile] = await Promise.all([
        getUsers(),
        getTeamsProfiles(),
      ]);
      setUsers(userList);
      setTeams(teamProfile.teams);
      setAccessLevels(teamProfile.accessLevels);
    } catch {
      showMessage("error", "Failed to load data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAdd = () => {
    setEditingIndex(null);
    setFormData({ username: "", team: "", accessLevel: "" });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const { username, team, accessLevel } = formData;
    if (!username || !team || !accessLevel) {
      showMessage("error", "All fields are required");
      return;
    }
    try {
      await saveUser(formData, editingIndex !== null);
      showMessage(
        "success",
        editingIndex !== null ? "User updated" : "User added"
      );
      setDialogOpen(false);
      await loadAll();
    } catch {
      showMessage("error", "Failed to save user");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUser(users[deleteIndex].username);
      showMessage("success", "User deleted");
      setDeleteDialogOpen(false);
      await loadAll();
    } catch {
      showMessage("error", "Failed to delete user");
    }
  };

  return (
    <DemoBox>
      {/* ---------- HEADER ---------- */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          User Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Add User
        </Button>
      </Box>

      {message.text && <Alert severity={message.type}>{message.text}</Alert>}
      <Divider sx={{ my: 2 }} />

      {/* ---------- TABLE ---------- */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow sx={{ background: "#f5f7fa" }}>
              <TableCell>Username</TableCell>
              <TableCell>Team</TableCell>
              <TableCell>Access Level</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u, i) => (
              <TableRow key={i} hover>
                <TableCell>{u.username}</TableCell>
                <TableCell>
                  <Chip label={u.team} size="small" color="info" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Chip label={u.accessLevel} size="small" color="primary" variant="outlined" />
                </TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => {
                      setEditingIndex(i);
                      setFormData(u);
                      setDialogOpen(true);
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => {
                      setDeleteIndex(i);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No users found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ---------- ADD/EDIT DIALOG ---------- */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            px: 3,
            py: 2,
            boxShadow: "0px 8px 20px rgba(0,0,0,0.12)",
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 700,
            fontSize: "1.2rem",
            pb: 1,
            borderBottom: "1px solid #f1f1f1",
            color: "#1e293b",
          }}
        >
          {editingIndex !== null ? "Edit User" : "Add User"}
        </DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 2,
            px: 1,
          }}
        >
          {/* ---------- USERNAME ---------- */}
          {editingIndex !== null ? (
            <ReadOnlyField label="Username" value={formData.username} />
          ) : (
            <FormControl fullWidth size="small" variant="outlined">
              <InputLabel id="username-label" sx={{ fontWeight: 500 }}>
                Username
              </InputLabel>
              <OutlinedInput
                id="username-input"
                labelId="username-label"
                label="Username"
                placeholder="Enter username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                sx={{
                  borderRadius: "8px",
                  backgroundColor: "#fff",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2563eb" },
                  "& .MuiInputBase-input": {
                    padding: "10px 14px",
                    fontSize: "0.95rem",
                  },
                }}
              />
            </FormControl>



          )}

          {/* ---------- TEAM ---------- */}
          <FormControl fullWidth size="small">
            <InputLabel sx={{ fontWeight: 500 }}>Team</InputLabel>
            <Select
              label="Team"
              value={formData.team}
              onChange={(e) =>
                setFormData({ ...formData, team: e.target.value })
              }
            >
              {teams.map((team) => (
                <MenuItem key={team} value={team}>
                  {team}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* ---------- ACCESS LEVEL ---------- */}
          <FormControl fullWidth size="small">
            <InputLabel sx={{ fontWeight: 500 }}>Access Level</InputLabel>
            <Select
              label="Access Level"
              value={formData.accessLevel}
              onChange={(e) =>
                setFormData({ ...formData, accessLevel: e.target.value })
              }
            >
              {accessLevels.map((level) => (
                <MenuItem key={level} value={level}>
                  {level}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>

        {/* ---------- ACTION BUTTONS ---------- */}
        <DialogActions
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            px: 2,
            pb: 2,
            borderTop: "1px solid #f1f1f1",
            mt: 2,
            gap: 1.5,
          }}
        >
          <Button
            onClick={() => setDialogOpen(false)}
            variant="outlined"
            sx={{
              textTransform: "none",
              fontWeight: 500,
              borderRadius: 2,
              color: "#475569",
              borderColor: "#cbd5e1",
              "&:hover": {
                backgroundColor: "#f8fafc",
                borderColor: "#94a3b8",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 2,
              px: 3,
              background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
              "&:hover": {
                background: "linear-gradient(90deg, #1d4ed8 0%, #1e40af 100%)",
              },
            }}
          >
            {editingIndex !== null ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------- DELETE CONFIRMATION ---------- */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this user?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" onClick={handleDelete} variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}

export default UserManagement;
