import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";
import { useParams } from "react-router-dom";

import { getChannelTypePrompts } from "../services/channel_type_prompts/getPrompts";
import { saveChannelTypePrompt } from "../services/channel_type_prompts/savePrompt";
import { deleteChannelTypePrompt } from "../services/channel_type_prompts/deletePrompt";
import { exportChannelTypePrompts } from "../services/channel_type_prompts/exportPrompts";

const PROMPT_FIELDS = [
  "business_group_id",
  "callflow_name",
  "prompt_id",
  "channel",
  "language",
  "prompt_format",
  "prompt_msg"
];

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
  justifyContent: "center"
}));

function PromptsPage() {
  const { businessGroup } = useParams();
  const [selectedChannel, setSelectedChannel] = useState("generic");
  const [prompts, setPrompts] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [formData, setFormData] = useState({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const loadPrompts = async () => {
    try {
      setLoading(true);
      const data = await getChannelTypePrompts(businessGroup, selectedChannel);
      setPrompts(data.results || []);
      if ((data.results || []).length === 0)
        showMessage("info", "No prompts found for this channel.");
    } catch {
      showMessage("error", "Failed to load prompts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrompts();
  }, [businessGroup, selectedChannel]);

  const handleAdd = () => {
    const blank = PROMPT_FIELDS.reduce((acc, k) => ({ ...acc, [k]: "" }), {});
    setFormData({
      ...blank,
      business_group_id: businessGroup,
      channel: selectedChannel,
      prompt_format: "ssml"
    });
    setEditingIndex(null);
    setDialogOpen(true);
  };

  const handleEdit = (index) => {
    const rec = prompts[index] || {};
    const filled = { ...rec };
    PROMPT_FIELDS.forEach((k) => {
      if (filled[k] === undefined) filled[k] = "";
    });
    setEditingIndex(index);
    setFormData(filled);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.callflow_name || !formData.prompt_id) {
      showMessage("error", "Callflow Name and Prompt ID are required");
      return;
    }

    if (!formData.business_group_id || !formData.channel) {
      showMessage("error", "Business Group and Channel are required");
      return;
    }

    try {
      await saveChannelTypePrompt(formData, editingIndex !== null);
      showMessage(
        "success",
        editingIndex !== null
          ? "Prompt updated successfully"
          : "Prompt added successfully"
      );
      setDialogOpen(false);
      setEditingIndex(null);
      loadPrompts();
    } catch {
      showMessage("error", "Failed to save prompt");
    }
  };

  const confirmDelete = async () => {
    try {
      const promptToDelete = prompts[deleteIndex];
      await deleteChannelTypePrompt(promptToDelete);
      showMessage("success", "Prompt deleted successfully");
      setDeleteDialogOpen(false);
      loadPrompts();
    } catch {
      showMessage("error", "Failed to delete prompt");
    }
  };

  const handleCancel = () => {
    setDialogOpen(false);
    setEditingIndex(null);
  };

  const handleExport = () =>
    exportChannelTypePrompts(businessGroup, selectedChannel, prompts);

  const dialogKeys = () => {
    const base = PROMPT_FIELDS.filter((k) => formData[k] !== undefined);
    const extras = Object.keys(formData).filter((k) => !base.includes(k));
    return [...base, ...extras];
  };

  return (
    <DemoBox>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          {businessGroup.replace(/-/g, " ")} Prompts
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="outlined" onClick={handleExport}>
            Export
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Prompt
          </Button>
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        Manage all prompt attributes for each channel in one place.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Tabs
        value={selectedChannel}
        onChange={(e, v) => setSelectedChannel(v)}
        indicatorColor="primary"
        textColor="primary"
        sx={{ mb: 2 }}
      >
        <Tab value="generic" label="GENERIC" />
        <Tab value="voice" label="VOICE" />
        <Tab value="chat" label="CHAT" />
      </Tabs>

      {message.text && (
        <Alert severity={message.type} sx={{ mb: 2 }}>
          {message.text}
        </Alert>
      )}

      {loading ? (
        <CircularProgress sx={{ mt: 3 }} />
      ) : prompts.length === 0 ? (
        <Typography>No prompts found for this channel.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  background:
                    "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)"
                }}
              >
                <TableCell>
                  <Typography fontWeight={600}>Prompt Details</Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={600}>Actions</Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {prompts.map((item, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Box
                      sx={{
                        fontFamily: "monospace",
                        whiteSpace: "pre-wrap"
                      }}
                    >
                      {Object.entries(item).map(([k, v]) => (
                        <div key={k}>
                          <strong>{k}:</strong> {String(v)}
                        </div>
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => handleEdit(index)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => {
                        setDeleteIndex(index);
                        setDeleteDialogOpen(true);
                      }}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCancel} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingIndex !== null ? "Edit Prompt" : "Add Prompt"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            {dialogKeys().map((key) => (
              <TextField
                key={key}
                label={key}
                value={formData[key]}
                onChange={(e) =>
                  setFormData({ ...formData, [key]: e.target.value })
                }
                fullWidth
                multiline={key === "prompt_msg"}
                minRows={key === "prompt_msg" ? 4 : 1}
                disabled={
                  editingIndex !== null &&
                  (key === "callflow_name" || key === "prompt_id")
                }
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingIndex !== null ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this prompt?</Typography>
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

export default PromptsPage;
