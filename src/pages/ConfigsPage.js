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

// 🧩 Import service functions
import { getChannelTypeConfigs } from "../services/channel_type_configs/getConfigs";
import { saveChannelTypeConfig } from "../services/channel_type_configs/saveConfig";
import { deleteChannelTypeConfig } from "../services/channel_type_configs/deleteConfig";
import { exportChannelTypeConfigs } from "../services/channel_type_configs/exportConfigs";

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
  justifyContent: "center"
}));

// Common config fields
const CONFIG_FIELDS = [
  "voicemail_enabled",
  "voicemail_destination_email",
  "callback_ewt_threshold",
  "callback_cutoff_time",
  "callback_enabled",
  "broadcast_message_enabled",
  "broadcast_message_en",
  "broadcast_message_es",
  "initial_queue_message_en",
  "initial_queue_message_es",
  "first_hold_message_en",
  "first_hold_message_es",
  "second_hold_message_en",
  "second_hold_message_es",
  "out_of_service_message_en",
  "out_of_service_message_es",
  "voicemail_prompt_en",
  "position_in_queue_check_time",
  "alert_enabled",
  "alert_msg"
];

function ConfigsPage() {
  const { businessGroup } = useParams();
  const [selectedChannel, setSelectedChannel] = useState("generic");
  const [configs, setConfigs] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const data = await getChannelTypeConfigs(businessGroup, selectedChannel);
      setConfigs(data.results || []);
      if ((data.results || []).length === 0)
        showMessage("info", "No configurations found for this channel.");
    } catch {
      showMessage("error", "Failed to load configurations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
  }, [businessGroup, selectedChannel]);

  const handleAdd = () => {
    const blankData = CONFIG_FIELDS.reduce(
      (acc, key) => ({ ...acc, [key]: "" }),
      {}
    );

    setFormData({
      business_group_id: businessGroup,
      "config_type#channel_type": `#${selectedChannel}`,
      ...blankData
    });
    setEditingIndex(null);
    setDialogOpen(true);
  };

  const handleEdit = (index) => {
    const record = configs[index];
    setEditingIndex(index);
    setFormData({
      ...record,
      "config_type#channel_type":
        record["config_type#channel_type"] || record.config_type_channel_type
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.business_group_id || !formData["config_type#channel_type"]) {
      showMessage("error", "Business Group ID and Config Type are required");
      return;
    }

    try {
      await saveChannelTypeConfig(formData, editingIndex !== null);
      showMessage(
        "success",
        editingIndex !== null
          ? "Configuration updated successfully"
          : "Configuration added successfully"
      );
      setDialogOpen(false);
      setEditingIndex(null);
      loadConfigs();
    } catch {
      showMessage("error", "Failed to save configuration");
    }
  };

  const confirmDelete = async () => {
    try {
      const configToDelete = configs[deleteIndex];
      await deleteChannelTypeConfig(configToDelete);
      showMessage("success", "Configuration deleted successfully");
      setDeleteDialogOpen(false);
      loadConfigs();
    } catch {
      showMessage("error", "Failed to delete configuration");
    }
  };

  const handleCancel = () => {
    setDialogOpen(false);
    setEditingIndex(null);
  };

  const handleExport = () =>
    exportChannelTypeConfigs(businessGroup, selectedChannel, configs);

  return (
    <DemoBox>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          {businessGroup.replace(/-/g, " ")} Configurations
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="outlined" onClick={handleExport}>
            Export Config
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
          >
            Add Config
          </Button>
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        Manage all configuration attributes per channel for this business group.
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
      ) : configs.length === 0 ? (
        <Typography>No configurations found for this channel.</Typography>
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
                  <Typography fontWeight={600}>Config Details</Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={600}>Actions</Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {configs.map((item, index) => (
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
          {editingIndex !== null ? "Edit Config" : "Add Config"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            {Object.keys(formData).map((key) => (
              <TextField
                key={key}
                label={key}
                value={formData[key]}
                onChange={(e) =>
                  setFormData({ ...formData, [key]: e.target.value })
                }
                fullWidth
                disabled={
                  key === "business_group_id" ||
                  (editingIndex !== null && key === "config_type#channel_type")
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
          <Typography>
            Are you sure you want to delete this configuration?
          </Typography>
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

export default ConfigsPage;
