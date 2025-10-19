import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Stack,
  TextField,
  InputAdornment,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

import { useNavigate, useLocation } from "react-router-dom";

// ------ Services (copy from BusinessGroupConfig) ------
import { getPredefinedAttributes } from "../services/agent_proficiency/getPredefinedAttributes";
import { createPredefinedAttribute } from "../services/agent_proficiency/createPredefinedAttribute";
import { deletePredefinedAttribute } from "../services/agent_proficiency/deletePredefinedAttribute";

// ---- Styled wrapper ----
const DemoBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 16,
  boxShadow: theme.shadows[3],
  background: "#fff",
  maxWidth: "95vw",
  width: "100%",
  minWidth: 800,
  minHeight: 200,
  margin: "32px auto",
  display: "flex",
  flexDirection: "column"
}));

// Tabs/sections
const sections = [
  { value: "agent-proficiency-assignment", label: "Agent Proficiency Assignment" },
  { value: "agent-proficiency-profiles", label: "Agent Proficiency Profiles" },
  { value: "predefined-attributes", label: "Predefined Attributes" }
];

export default function AgentProficiencyConfiguration() {
  const navigate = useNavigate();
  const location = useLocation();

  const pathParts = location.pathname.split("/");
  const routeSection = pathParts[2];
  const current = sections.some(s => s.value === routeSection)
    ? routeSection
    : "agent-proficiency-assignment";

  // ----------------------------------------------------
  // Predefined-Attributes state  (same as BusinessGroupConfig)
  // ----------------------------------------------------
  const [predefLoading, setPredefLoading] = useState(false);
  const [predefError, setPredefError] = useState("");
  const [attributeOptions, setAttributeOptions] = useState([]);
  const [valueOptionsByAttribute, setValueOptionsByAttribute] = useState({});
  const [predefSearch, setPredefSearch] = useState("");

  // Add-attribute dialog
  const [addAttrOpen, setAddAttrOpen] = useState(false);
  const [addAttrName, setAddAttrName] = useState("");
  const [addAttrValues, setAddAttrValues] = useState([]);
  const [addAttrValueInput, setAddAttrValueInput] = useState("");
  const [addAttrError, setAddAttrError] = useState("");

  // Attribute-editor dialog
  const [attrEditorOpen, setAttrEditorOpen] = useState(false);
  const [attrEditorName, setAttrEditorName] = useState("");
  const [attrEditorValues, setAttrEditorValues] = useState([]);
  const [selectedAttrValues, setSelectedAttrValues] = useState([]);
  const [attrValueInput, setAttrValueInput] = useState("");
  const [attrEditorIsSystem, setAttrEditorIsSystem] = useState(false);

  // Delete confirm
  const [deleteAttrOpen, setDeleteAttrOpen] = useState(false);
  const [deleteAttrName, setDeleteAttrName] = useState("");

  // ---------- helpers ----------
  const getTypeForAttr = (attr) => (attr?.startsWith("connect:") ? "System" : "User");
  const getValuePreview = (vals) => {
    if (!vals || vals.length === 0) return "Freeform";
    if (vals.length === 1) return vals[0];
    return `${vals[0]} and ${vals.length - 1} more`;
  };

  // ---------- load predefined-attributes ----------
  useEffect(() => {
    if (current !== "predefined-attributes") return;
    let cancelled = false;
    (async () => {
      setPredefLoading(true);
      setPredefError("");
      const res = await getPredefinedAttributes();
      if (cancelled) return;
      if (res.success) {
        setAttributeOptions(res.attributeOptions || []);
        setValueOptionsByAttribute(res.valueOptionsByAttribute || {});
      } else {
        setPredefError("Failed to load predefined attributes");
      }
      setPredefLoading(false);
    })();
    return () => { cancelled = true; };
  }, [current]);

  const filteredAttributes = useMemo(() => {
    const q = predefSearch.trim().toLowerCase();
    if (!q) return attributeOptions || [];
    return (attributeOptions || []).filter(a => a.toLowerCase().includes(q));
  }, [attributeOptions, predefSearch]);

  // ---------- add attribute handlers ----------
  const openAddAttr = () => {
    setAddAttrName("");
    setAddAttrValues([]);
    setAddAttrValueInput("");
    setAddAttrError("");
    setAddAttrOpen(true);
  };
  const closeAddAttr = () => setAddAttrOpen(false);
  const handleAddAttrAddValue = () => {
    const v = (addAttrValueInput || "").trim();
    if (!v) return;
    if (addAttrValues.some(x => x.toLowerCase() === v.toLowerCase())) return;
    setAddAttrValues(prev => [...prev, v]);
    setAddAttrValueInput("");
  };
  const deleteAddAttrValue = (val) =>
    setAddAttrValues(prev => prev.filter(x => x !== val));
  const saveAddAttr = async () => {
    const name = (addAttrName || "").trim();
    if (!name) { setAddAttrError("Attribute name is required"); return; }
    if (attributeOptions.includes(name)) { setAddAttrError("Attribute already exists"); return; }
    const res = await createPredefinedAttribute(name, addAttrValues);
    if (res?.success) {
      setAttributeOptions(prev => [...prev, name]);
      setValueOptionsByAttribute(prev => ({ ...prev, [name]: addAttrValues }));
      setAddAttrOpen(false);
    } else {
      setAddAttrError(res?.message || "Failed to create attribute");
    }
  };

  // ---------- editor handlers ----------
  const openEditor = (attr) => {
    setAttrEditorName(attr);
    setAttrEditorValues(valueOptionsByAttribute[attr] || []);
    setSelectedAttrValues([]);
    setAttrValueInput("");
    setAttrEditorIsSystem(getTypeForAttr(attr) === "System");
    setAttrEditorOpen(true);
  };
  const closeEditor = () => setAttrEditorOpen(false);
  const handleAddAttrValue = () => {
    if (attrEditorIsSystem) return;
    const v = (attrValueInput || "").trim();
    if (!v) return;
    if (attrEditorValues.some(x => x.toLowerCase() === v.toLowerCase())) return;
    setAttrEditorValues(prev => [...prev, v]);
    setAttrValueInput("");
  };
  const deleteSelectedAttrValues = () =>
    setAttrEditorValues(prev => prev.filter(v => !selectedAttrValues.includes(v)));
  const deleteOneAttrValue = (val) =>
    setAttrEditorValues(prev => prev.filter(v => v !== val));
  const saveEditor = () => {
    const unique = Array.from(new Set(attrEditorValues.map(v => v.trim()).filter(Boolean)));
    setValueOptionsByAttribute(prev => ({ ...prev, [attrEditorName]: unique }));
    setAttrEditorOpen(false);
  };

  // ---------- delete attribute ----------
  const openDelete = (attr) => { setDeleteAttrName(attr); setDeleteAttrOpen(true); };
  const closeDelete = () => setDeleteAttrOpen(false);
  const confirmDelete = async () => {
    if (getTypeForAttr(deleteAttrName) === "System") { closeDelete(); return; }
    const res = await deletePredefinedAttribute(deleteAttrName);
    if (res?.success) {
      setAttributeOptions(prev => prev.filter(a => a !== deleteAttrName));
      setValueOptionsByAttribute(prev => {
        const nxt = { ...prev }; delete nxt[deleteAttrName]; return nxt;
      });
    } else {
      setPredefError(res?.message || "Failed to delete attribute");
    }
    closeDelete();
  };

  // ---------- render ----------
  return (
    <DemoBox>
      <Typography variant="h4" fontWeight={700} mb={1}>
        Agent Proficiency Configuration
      </Typography>
      <Divider sx={{ mb: 2 }} />

      {/* --- section contents --- */}
      {current === "agent-proficiency-assignment" && (
        <Typography color="text.secondary">
          This is where you will build the **Agent Proficiency Assignment** panel.
        </Typography>
      )}

      {current === "agent-proficiency-profiles" && (
        <Typography color="text.secondary">
          This is where you will build the **Agent Proficiency Profiles** panel.
        </Typography>
      )}

      {current === "predefined-attributes" && (
        <>
          {predefError && <Alert severity="error" onClose={() => setPredefError("")}>{predefError}</Alert>}
          {predefLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* search + add */}
              <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" sx={{ mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="Search by attribute name"
                  value={predefSearch}
                  onChange={(e) => setPredefSearch(e.target.value)}
                  sx={{ width: 320 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                />
                <Button variant="contained" onClick={openAddAttr}>Add</Button>
              </Stack>

              {/* table */}
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, width: 300 }}>Predefined attribute</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                      <TableCell sx={{ fontWeight: 600, width: 120 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, width: 80 }} align="center">Delete</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(filteredAttributes || []).map(attr => (
                      <TableRow key={attr} hover>
                        <TableCell>
                          <Button variant="text" sx={{ textTransform: "none" }} onClick={() => openEditor(attr)}>
                            {attr}
                          </Button>
                        </TableCell>
                        <TableCell>{getValuePreview(valueOptionsByAttribute[attr])}</TableCell>
                        <TableCell>{getTypeForAttr(attr)}</TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="error"
                            onClick={() => openDelete(attr)}
                            disabled={getTypeForAttr(attr) === "System"}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!filteredAttributes || filteredAttributes.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={4}>
                          <Typography variant="body2" color="text.secondary">
                            No predefined attributes found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </>
      )}

      {/* ------- dialogs (add / edit / delete) ------- */}
      <Dialog open={addAttrOpen} onClose={closeAddAttr} fullWidth maxWidth="sm">
        <DialogTitle>Add predefined attribute</DialogTitle>
        <DialogContent dividers>
          {addAttrError && <Alert severity="error">{addAttrError}</Alert>}
          <TextField
            label="Predefined attribute name"
            fullWidth
            value={addAttrName}
            onChange={e => { setAddAttrName(e.target.value); setAddAttrError(""); }}
            sx={{ mb: 2 }}
          />
          <Stack direction="row" spacing={1}>
            <TextField
              label="Value"
              fullWidth
              size="small"
              value={addAttrValueInput}
              onChange={e => setAddAttrValueInput(e.target.value)}
            />
            <Button
              variant="outlined"
              onClick={handleAddAttrAddValue}
              disabled={
                !addAttrValueInput.trim() ||
                addAttrValues.some(x => x.toLowerCase() === addAttrValueInput.trim().toLowerCase())
              }
            >
              Add
            </Button>
          </Stack>
          {addAttrValues.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap">
              {addAttrValues.map(v => (
                <Chip key={v} label={v} onDelete={() => deleteAddAttrValue(v)} />
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAddAttr}>Cancel</Button>
          <Button variant="contained" onClick={saveAddAttr} disabled={!addAttrName.trim()}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={attrEditorOpen} onClose={closeEditor} fullWidth maxWidth="sm">
        <DialogTitle>Edit {attrEditorName}</DialogTitle>
        <DialogContent dividers>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Value"
              size="small"
              value={attrValueInput}
              onChange={e => setAttrValueInput(e.target.value)}
              disabled={attrEditorIsSystem}
            />
            <Button
              variant="outlined"
              onClick={handleAddAttrValue}
              disabled={
                attrEditorIsSystem ||
                !attrValueInput.trim() ||
                attrEditorValues.some(x => x.toLowerCase() === attrValueInput.trim().toLowerCase())
              }
            >
              Add
            </Button>
          </Stack>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={
                      selectedAttrValues.length > 0 &&
                      selectedAttrValues.length < attrEditorValues.length
                    }
                    checked={
                      attrEditorValues.length > 0 &&
                      selectedAttrValues.length === attrEditorValues.length
                    }
                    onChange={(e) =>
                      setSelectedAttrValues(
                        e.target.checked ? [...attrEditorValues] : []
                      )
                    }
                    disabled={attrEditorIsSystem}
                  />
                </TableCell>
                <TableCell>Value</TableCell>
                <TableCell align="center">Delete</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {attrEditorValues.map(v => (
                <TableRow key={v}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedAttrValues.includes(v)}
                      onChange={() =>
                        setSelectedAttrValues(prev =>
                          prev.includes(v)
                            ? prev.filter(x => x !== v)
                            : [...prev, v]
                        )
                      }
                      disabled={attrEditorIsSystem}
                    />
                  </TableCell>
                  <TableCell>{v}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="error"
                      onClick={() => deleteOneAttrValue(v)}
                      disabled={attrEditorIsSystem}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {attrEditorValues.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography variant="body2" color="text.secondary">
                      No values. Add your first value above.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeEditor}>Cancel</Button>
          {!attrEditorIsSystem && (
            <Button variant="contained" onClick={saveEditor}>Save</Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog open={deleteAttrOpen} onClose={closeDelete} fullWidth maxWidth="sm">
        <DialogTitle>Delete predefined attribute</DialogTitle>
        <DialogContent dividers>
          <Typography>Are you sure you want to delete {deleteAttrName} ?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDelete}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDelete}
            disabled={getTypeForAttr(deleteAttrName) === "System"}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}
