import React, { useEffect, useState, useMemo } from "react";
import { Paper, Typography, Tabs, Tab, Box, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, CircularProgress, Alert, Stack, Checkbox, TablePagination, Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, FormControl, InputLabel, Select, MenuItem, TextField, Tooltip, InputAdornment, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditIcon from "@mui/icons-material/Edit";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { styled } from "@mui/material/styles";
import { useLocation, useNavigate } from "react-router-dom";
import { getAgentProficiencies } from "../services/agent_proficiency/getAgentProficiencies";
import { getPredefinedAttributes } from "../services/agent_proficiency/getPredefinedAttributes";
import { deletePredefinedAttribute } from "../services/agent_proficiency/deletePredefinedAttribute";
import { createPredefinedAttribute } from "../services/agent_proficiency/createPredefinedAttribute";
import { saveUserProficiencies } from "../services/agent_proficiency/saveUserProficiencies";
import { saveUserProficienciesBulk } from "../services/agent_proficiency/saveUserProficienciesBulk";

const DemoBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 16,
  boxShadow: theme.shadows[3],
  background: "#fff",
  maxWidth: "95vw",
  width: "100%",
  minWidth: 600,
  minHeight: 120,
  margin: "32px auto",
  display: "flex",
  flexDirection: "column",
}));

const sections = [
  { value: "configs", label: "Configs" },
  { value: "prompts", label: "Prompts" },
  { value: "agent-proficiency", label: "Agent Proficiency" },
  { value: "predefined-attributes", label: "Predefined Attributes" },
];

function TabPanel({ value, current, children }) {
  if (value !== current) return null;
  return <Box sx={{ mt: 3 }}>{children}</Box>;
}

export default function BusinessGroupConfig() {
  const navigate = useNavigate();
  const location = useLocation();

  const pathParts = location.pathname.split("/");
  const routeSection = pathParts[2];
  const current = sections.some(s => s.value === routeSection) ? routeSection : "configs";

  const handleTabChange = (_e, newValue) => {
    navigate(`/business-group-config/${newValue}`);
  };

  // Agent proficiency state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [selectedLogins, setSelectedLogins] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [search, setSearch] = useState("");

  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editRows, setEditRows] = useState([]); // { attribute, value, level }
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkUsers, setBulkUsers] = useState([]); // array of selected user rows
  const [attributeOptions, setAttributeOptions] = useState([]);
  const [valueOptionsByAttribute, setValueOptionsByAttribute] = useState({});
  const [predefLoading, setPredefLoading] = useState(false);
  const [predefError, setPredefError] = useState("");
  // No row selection needed for delete-by-row UI
  // Predefined attribute value editor state
  const [attrEditorOpen, setAttrEditorOpen] = useState(false);
  const [attrEditorName, setAttrEditorName] = useState("");
  const [attrEditorValues, setAttrEditorValues] = useState([]);
  const [attrValueInput, setAttrValueInput] = useState("");
  const [selectedAttrValues, setSelectedAttrValues] = useState([]);
  const [attrEditorIsSystem, setAttrEditorIsSystem] = useState(false);
  const [predefSearch, setPredefSearch] = useState("");
  // Add predefined attribute dialog state
  const [addAttrOpen, setAddAttrOpen] = useState(false);
  const [addAttrName, setAddAttrName] = useState("");
  const [addAttrValues, setAddAttrValues] = useState([]);
  const [addAttrValueInput, setAddAttrValueInput] = useState("");
  const [addAttrError, setAddAttrError] = useState("");
  // Delete confirmation dialog for predefined attribute
  const [deleteAttrOpen, setDeleteAttrOpen] = useState(false);
  const [deleteAttrName, setDeleteAttrName] = useState("");

  useEffect(() => {
    if (current !== "agent-proficiency") return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const res = await getAgentProficiencies();
      if (cancelled) return;
      if (res.success) {
        setRows(res.items || []);
        setCount(res.count || (res.items ? res.items.length : 0));
        setSelectedLogins([]);
        setPage(0);
      } else {
        setError("Failed to load agent proficiencies");
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [current]);

  // Load predefined attributes when that tab is active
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

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(r => (r.login || "").toLowerCase().includes(q) || (r.name || "").toLowerCase().includes(q));
  }, [rows, search]);

  useEffect(() => { setPage(0); }, [search]);

  const start = page * rowsPerPage;
  const end = Math.min(filteredRows.length, start + rowsPerPage);
  const pageRows = filteredRows.slice(start, end);
  const currentPageLogins = pageRows.map(r => r.login);
  const pageSelectedCount = selectedLogins.filter(l => currentPageLogins.includes(l)).length;
  const allSelected = pageRows.length > 0 && pageSelectedCount === pageRows.length;
  const isIndeterminate = pageSelectedCount > 0 && pageSelectedCount < pageRows.length;
  const isSelected = (login) => selectedLogins.indexOf(login) !== -1;

  const toggleSelectAll = (checked) => {
    setSelectedLogins((prev) => {
      if (checked) {
        const union = new Set([...prev, ...currentPageLogins]);
        return Array.from(union);
      }
      return prev.filter(l => !currentPageLogins.includes(l));
    });
  };

  const toggleSelectOne = (login) => {
    setSelectedLogins((prev) => {
      if (prev.indexOf(login) !== -1) {
        return prev.filter(l => l !== login);
      }
      return [...prev, login];
    });
  };

  const handleChangePage = (_e, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const renderProficiencies = (proficiencies) => {
    if (!proficiencies || proficiencies.length === 0) {
      return <Typography variant="body2" color="text.secondary">—</Typography>;
    }
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {proficiencies.map((p, idx) => (
          <Chip key={idx} size="small" label={`${p.label}${typeof p.level !== 'undefined' ? ` (L${p.level})` : ''}`} />
        ))}
      </Stack>
    );
  };

  const selectedRows = rows.filter(r => selectedLogins.includes(r.login));

  const parseLabel = (label) => {
    if (!label) return { attribute: "", value: "" };
    const idx = label.indexOf("=");
    if (idx === -1) return { attribute: label, value: "" };
    return { attribute: label.slice(0, idx), value: label.slice(idx + 1) };
  };

  const openEdit = () => {
    if (selectedRows.length !== 1) return;
    const r = selectedRows[0];
    const initial = (r.proficiencies || []).map(p => ({ ...parseLabel(p.label), level: p.level ?? 1 }));
    setEditingUser(r);
    setEditRows(initial);
    setBulkMode(false);
    setBulkUsers([]);
    // Seed attribute options with any attributes present in current rows to avoid out-of-range Select values
    const seed = Array.from(new Set((initial || []).map(x => x.attribute).filter(Boolean)));
    if (seed.length > 0) {
      setAttributeOptions(prev => {
        const set = new Set(prev || []);
        seed.forEach(s => set.add(s));
        return Array.from(set);
      });
    }
    setEditOpen(true);
    (async () => {
      const res = await getPredefinedAttributes();
      if (res.success) {
        setAttributeOptions(res.attributeOptions || []);
        setValueOptionsByAttribute(res.valueOptionsByAttribute || {});
      }
    })();
  };

  // Open bulk edit when multiple agents selected
  const openBulkEdit = () => {
    if (selectedRows.length < 2) return;
    setBulkMode(true);
    setBulkUsers(selectedRows.map(u => ({ login: u.login, name: u.name, user_id: u.user_id, proficiencies: u.proficiencies })));
    setEditingUser(null);
    setEditRows([]); // blank slate
    setEditOpen(true);
    (async () => {
      const res = await getPredefinedAttributes();
      if (res.success) {
        setAttributeOptions(res.attributeOptions || []);
        setValueOptionsByAttribute(res.valueOptionsByAttribute || {});
      }
    })();
  };

  const closeEdit = () => {
    setEditOpen(false);
  };

  const setEditRowField = (idx, field, value) => {
    setEditRows(prev => prev.map((row, i) => i === idx ? { ...row, [field]: value } : row));
    if (field === 'attribute') {
      // When attribute changes, fetch values for this attribute
      (async () => {
        const attr = value;
        if (!attr) return;
        const res = await getPredefinedAttributes();
        // getPredefinedAttributes returns the full bundle; prefer local describe-like behavior
        if (res.success) {
          const map = res.valueOptionsByAttribute || {};
          if (map[attr]) {
            setValueOptionsByAttribute(prev => ({ ...prev, [attr]: map[attr] }));
          }
        }
      })();
    }
  };

  // Validate uniqueness of attribute+value combinations in editRows
  const { hasDuplicateCombos, duplicateKeys, hasIncompleteRows } = React.useMemo(() => {
    const keyCounts = new Map();
    let incomplete = false;
    for (const r of editRows) {
      const attr = (r.attribute || "").trim();
      const val = (r.value || "").trim();
      if (!attr || !val) {
        incomplete = true;
        continue;
      }
      const key = `${attr}=${val}`.toLowerCase();
      keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
    }
    const dups = Array.from(keyCounts.entries()).filter(([, c]) => c > 1).map(([k]) => k);
    return { hasDuplicateCombos: dups.length > 0, duplicateKeys: dups, hasIncompleteRows: incomplete };
  }, [editRows]);

  const { hasChanges } = React.useMemo(() => {
    const originalSingle = (editingUser?.proficiencies || []).map(p => ({
      attributeName: parseLabel(p.label).attribute.trim(),
      attributeValue: parseLabel(p.label).value.trim(),
      level: Math.max(1, Math.min(5, Number(p.level) || 1)),
    }));
    const current = editRows
      .filter(r => (r.attribute || "").trim() && (r.value || "").trim())
      .map(r => ({
        attributeName: r.attribute.trim(),
        attributeValue: r.value.trim(),
        level: Math.max(1, Math.min(5, Number(r.level) || 1)),
      }));

    const key = (p) => `${p.attributeName}=${p.attributeValue}`.toLowerCase();
    const origMap = new Map(originalSingle.map(p => [key(p), p]));
    const currMap = new Map(current.map(p => [key(p), p]));

    const associate = current.filter(p => !origMap.has(key(p)));
    const dissociate = originalSingle.filter(p => !currMap.has(key(p)));
    const update = current.filter(p => origMap.has(key(p)) && (origMap.get(key(p)).level !== p.level));

    if (bulkMode) {
      // For bulk mode, consider it a change if there is at least one row (associate/update) OR if zero rows (meaning clear all) and at least one selected user has any prof
      const anySelectedHasProfs = bulkUsers.some(u => (u.proficiencies || []).length > 0);
      return { hasChanges: current.length > 0 || anySelectedHasProfs };
    }
    return { hasChanges: associate.length > 0 || dissociate.length > 0 || update.length > 0 };
  }, [editRows, editingUser, bulkMode, bulkUsers]);

  const canSaveEdit = React.useMemo(() => {
    const originallyHadProfs = (editingUser?.proficiencies?.length || 0) > 0;
    const hasAnyRows = editRows.length > 0;
    if (bulkMode) {
      // In bulk, allow save even with zero rows (to clear) as long as there are selected users
      return !hasDuplicateCombos && !hasIncompleteRows && hasChanges && bulkUsers.length > 0;
    }
    return !hasDuplicateCombos && !hasIncompleteRows && hasChanges && (hasAnyRows || originallyHadProfs);
  }, [hasDuplicateCombos, hasIncompleteRows, hasChanges, editRows, editingUser, bulkMode, bulkUsers]);

  const addEditRow = () => {
    setEditRows(prev => [...prev, { attribute: "connect:Subtype", value: "connect:Chat", level: 1 }]);
  };

  const removeEditRow = (idx) => {
    setEditRows(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveEdit = async () => {
    // Handle bulk first
    if (bulkMode) {
      const key = (p) => `${p.attributeName}=${p.attributeValue}`.toLowerCase();
      const target = editRows
        .filter(r => (r.attribute || "").trim() && (r.value || "").trim())
        .map(r => ({
          attributeName: r.attribute.trim(),
          attributeValue: r.value.trim(),
          level: Math.max(1, Math.min(5, Number(r.level) || 1)),
        }));
      const usersPayload = bulkUsers.map(u => {
        const orig = (u.proficiencies || []).map(p => ({
          attributeName: parseLabel(p.label).attribute.trim(),
          attributeValue: parseLabel(p.label).value.trim(),
          level: Math.max(1, Math.min(5, Number(p.level) || 1)),
        }));
        const oMap = new Map(orig.map(p => [key(p), p]));
        const cMap = new Map(target.map(p => [key(p), p]));
        const assoc = target.filter(p => !oMap.has(key(p)));
        const diss = orig.filter(p => !cMap.has(key(p))).map(({ attributeName, attributeValue }) => ({ attributeName, attributeValue }));
        const upd = target.filter(p => oMap.has(key(p)) && (oMap.get(key(p)).level !== p.level));
        return { username: u.login, user_id: u.user_id, associate: assoc, update: upd, dissociate: diss };
      });
      const res = await saveUserProficienciesBulk({ users: usersPayload });
      if (res?.success) {
        const updatedLabelRows = target.map(p => ({ label: `${p.attributeName}=${p.attributeValue}`, level: p.level }));
        setRows(prev => prev.map(u => (bulkUsers.find(b => b.login === u.login) ? { ...u, proficiencies: updatedLabelRows } : u)));
        setEditOpen(false);
      } else {
        alert(res?.message || res?.error || 'Failed to save changes');
      }
      return;
    }
    if (!editingUser) return;
    const username = editingUser.login;
    const normalizedCurrent = editRows
      .filter(r => (r.attribute || "").trim() && (r.value || "").trim())
      .map(r => ({
        attributeName: r.attribute.trim(),
        attributeValue: r.value.trim(),
        level: Math.max(1, Math.min(5, Number(r.level) || 1)),
      }));
    const original = (editingUser.proficiencies || []).map(p => ({
      attributeName: parseLabel(p.label).attribute.trim(),
      attributeValue: parseLabel(p.label).value.trim(),
      level: Math.max(1, Math.min(5, Number(p.level) || 1)),
    }));

    const key = (p) => `${p.attributeName}=${p.attributeValue}`.toLowerCase();
    const origMap = new Map(original.map(p => [key(p), p]));
    const currMap = new Map(normalizedCurrent.map(p => [key(p), p]));

    const associate = normalizedCurrent.filter(p => !origMap.has(key(p)));
    const dissociate = original.filter(p => !currMap.has(key(p))).map(({ attributeName, attributeValue }) => ({ attributeName, attributeValue }));
    const update = normalizedCurrent.filter(p => origMap.has(key(p)) && (origMap.get(key(p)).level !== p.level));
    const userId = editingUser.user_id;

    const payload = { username, user_id: userId, associate, update, dissociate };
    const res = await saveUserProficiencies(payload);
    if (res?.success) {
      const updatedProfs = normalizedCurrent.map(p => ({ label: `${p.attributeName}=${p.attributeValue}`, level: p.level }));
      setRows(prev => prev.map(u => u.login === editingUser.login ? { ...u, proficiencies: updatedProfs } : u));
      setEditOpen(false);
    } else {
      alert(res?.message || res?.error || 'Failed to save changes');
    }
  };

  const getValuesForAttribute = (attr) => valueOptionsByAttribute?.[attr] || [];
  const getAttributeOptionsForRow = (currentAttr) => {
    const opts = attributeOptions || [];
    if (!currentAttr) return opts;
    return opts.includes(currentAttr) ? opts : [currentAttr, ...opts];
  };

  const csvEscape = (v) => {
    const s = String(v ?? "");
    if (s.includes(",") || s.includes("\n") || s.includes('"')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };

  const handleDownloadCsv = () => {
    const data = selectedRows.length > 0 ? selectedRows : rows;
    const header = ["Login", "Name (Last, First)", "Proficiencies"];
    const lines = [header.map(csvEscape).join(",")];
    data.forEach(r => {
      const profs = (r.proficiencies || []).map(p => `${p.label}${typeof p.level !== 'undefined' ? ` (L${p.level})` : ''}`).join("; ");
      lines.push([csvEscape(r.login), csvEscape(r.name), csvEscape(profs)].join(","));
    });
    const csvContent = "\ufeff" + lines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agent-proficiencies.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteAttribute = (attr) => {
    // UI-only delete. Replace with API call if provided.
    setAttributeOptions(prev => prev.filter(a => a !== attr));
    setValueOptionsByAttribute(prev => {
      const next = { ...prev };
      delete next[attr];
      return next;
    });
  };
  const openDeleteAttribute = (attr) => {
    setDeleteAttrName(attr);
    setDeleteAttrOpen(true);
  };
  const closeDeleteAttribute = () => setDeleteAttrOpen(false);
  const confirmDeleteAttribute = async () => {
    if (getTypeForAttr(deleteAttrName) === 'System') { setDeleteAttrOpen(false); return; }
    const res = await deletePredefinedAttribute(deleteAttrName);
    if (res?.success) {
      handleDeleteAttribute(deleteAttrName);
    } else {
      const msg = res?.message || res?.error || 'Failed to delete attribute';
      setPredefError(msg);
    }
    setDeleteAttrOpen(false);
  };
  const getTypeForAttr = (attr) => (attr?.startsWith('connect:') ? 'System' : 'User');
  const getValuePreview = (values) => {
    if (!values || values.length === 0) return 'Freeform';
    if (values.length === 1) return values[0];
    return `${values[0]} and ${values.length - 1} more`;
  };

  const openAttributeEditor = (attr) => {
    setAttrEditorName(attr);
    const vals = Array.isArray(valueOptionsByAttribute?.[attr]) ? [...valueOptionsByAttribute[attr]] : [];
    setAttrEditorValues(vals);
    setSelectedAttrValues([]);
    setAttrValueInput("");
    setAttrEditorIsSystem(getTypeForAttr(attr) === 'System');
    setAttrEditorOpen(true);
  };

  const closeAttributeEditor = () => {
    setAttrEditorOpen(false);
  };

  const handleAddAttrValue = () => {
    if (attrEditorIsSystem) return;
    const v = (attrValueInput || "").trim();
    if (!v) return;
    const exists = (attrEditorValues || []).some(x => String(x).trim().toLowerCase() === v.toLowerCase());
    if (exists) return;
    setAttrEditorValues(prev => [...prev, v]);
    setAttrValueInput("");
  };

  const toggleSelectAllAttrValues = (checked) => {
    if (attrEditorIsSystem) return;
    if (checked) setSelectedAttrValues([...(attrEditorValues || [])]);
    else setSelectedAttrValues([]);
  };

  const toggleSelectAttrValue = (val) => {
    if (attrEditorIsSystem) return;
    setSelectedAttrValues(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const deleteSelectedAttrValues = () => {
    if (attrEditorIsSystem) return;
    if (selectedAttrValues.length === 0) return;
    setAttrEditorValues(prev => prev.filter(v => !selectedAttrValues.includes(v)));
    setSelectedAttrValues([]);
  };

  const deleteOneAttrValue = (val) => {
    if (attrEditorIsSystem) return;
    setAttrEditorValues(prev => prev.filter(v => v !== val));
    setSelectedAttrValues(prev => prev.filter(v => v !== val));
  };

  const saveAttributeValues = () => {
    const unique = Array.from(new Set(attrEditorValues.map(v => String(v).trim()).filter(Boolean)));
    // Enforce case-insensitive uniqueness
    const seen = new Set();
    const dedup = [];
    unique.forEach(val => {
      const key = val.toLowerCase();
      if (!seen.has(key)) { seen.add(key); dedup.push(val); }
    });
    setValueOptionsByAttribute(prev => ({ ...prev, [attrEditorName]: dedup }));
    setAttrEditorOpen(false);
  };

  const filteredAttributes = useMemo(() => {
    const q = predefSearch.trim().toLowerCase();
    if (!q) return attributeOptions || [];
    return (attributeOptions || []).filter(a => (a || "").toLowerCase().includes(q));
  }, [attributeOptions, predefSearch]);

  // Nested Configs sections
  const [configsSection, setConfigsSection] = useState('generic');
  const isITServiceDesk = location.pathname.startsWith("/it-service-desk-business-config");
  const isEMS = location.pathname.startsWith("/ems-business-config");
  const isOneSource = location.pathname.startsWith("/onesource-business-config");
  let heading = "Business Group Configuration";
  if (isITServiceDesk) heading = "IT Service Desk Business Group Configuration";
  else if (isEMS) heading = "EMS Business Group Configuration";
  else if (isOneSource) heading = "OneSource Business Group Configuration";
  let configSections;
  if (isITServiceDesk) {
    configSections = [
      { value: 'generic', label: 'Generic' },
      { value: 'voice', label: 'Voice' },
      { value: 'chat', label: 'Chat' },
    ];
  } else if (isEMS) {
    configSections = [
      { value: 'generic', label: 'Generic' },
      { value: 'voice', label: 'Voice' },
      { value: 'chat', label: 'Chat' },
      { value: 'email', label: 'Email' },
    ];
  } else if (isOneSource) {
    configSections = [
      { value: 'generic', label: 'Generic' },
      { value: 'voice', label: 'Voice' },
      { value: 'email', label: 'Email' },
    ];
  } else {
    configSections = [
      { value: 'generic', label: 'Generic' },
      { value: 'voice', label: 'Voice' },
      { value: 'chat', label: 'Chat' },
      { value: 'email', label: 'Email' },
    ];
  }
  // If URL param is /business-group-config/configs, you might want to read a ?tab= param. For now, keep local state.

  const openAddAttribute = () => {
    setAddAttrName("");
    setAddAttrValues([]);
    setAddAttrValueInput("");
    setAddAttrError("");
    setAddAttrOpen(true);
  };

  const closeAddAttribute = () => {
    setAddAttrOpen(false);
  };

  const handleAddAttrAddValue = () => {
    const v = (addAttrValueInput || "").trim();
    if (!v) return;
    const exists = (addAttrValues || []).some(x => String(x).trim().toLowerCase() === v.toLowerCase());
    if (exists) return;
    setAddAttrValues(prev => [...prev, v]);
    setAddAttrValueInput("");
  };

  const deleteAddAttrValue = (val) => {
    setAddAttrValues(prev => prev.filter(x => x !== val));
  };

  const saveAddAttribute = () => {
    const name = (addAttrName || "").trim();
    if (!name) { setAddAttrError("Attribute name is required"); return; }
    if ((attributeOptions || []).includes(name)) { setAddAttrError("Attribute already exists"); return; }
    (async () => {
      const res = await createPredefinedAttribute(name, addAttrValues);
      if (res?.success) {
        setAttributeOptions(prev => [...prev, name]);
        setValueOptionsByAttribute(prev => ({ ...prev, [name]: [...addAttrValues] }));
        setAddAttrOpen(false);
      } else {
        setAddAttrError(res?.message || res?.error || 'Failed to create attribute');
      }
    })();
  };

  // Add state for promptsSection at the top of the component
  const [promptsSection, setPromptsSection] = useState('voice');

  return (
    <DemoBox>
      <Typography variant="h4" fontWeight={700} mb={1}>{heading}</Typography>
 
      <Divider sx={{ mt: 0, mb: 1 }} />

      <TabPanel value="configs" current={current}>
        <Tabs value={configsSection} onChange={(_e, v) => v && setConfigsSection(v)} sx={{ mb: 2 }}>
          {configSections.map(s => (
            <Tab key={s.value} value={s.value} label={s.label} />
          ))}
        </Tabs>
        {configsSection === 'generic' && (
          <Typography color="text.secondary">Generic configuration settings will appear here.</Typography>
        )}
        {configsSection === 'voice' && (
          <Typography color="text.secondary">Voice channel configuration settings will appear here.</Typography>
        )}
        {configsSection === 'chat' && (
          <Typography color="text.secondary">Chat channel configuration settings will appear here.</Typography>
        )}
        {configsSection === 'email' && (
          <Typography color="text.secondary">Email channel configuration settings will appear here.</Typography>
        )}
        {configsSection === 'sms' && (
          <Typography color="text.secondary">SMS channel configuration settings will appear here.</Typography>
        )}
      </TabPanel>

      <TabPanel value="prompts" current={current}>
        <Tabs value={promptsSection} onChange={(_e, v) => v && setPromptsSection(v)} sx={{ mb: 2 }}>
          <Tab value="voice" label="Voice" />
          <Tab value="chat" label="Chat" />
        </Tabs>
        {promptsSection === 'voice' && (
          <Typography color="text.secondary">Voice prompts configuration will appear here.</Typography>
        )}
        {promptsSection === 'chat' && (
          <Typography color="text.secondary">Chat prompts configuration will appear here.</Typography>
        )}
      </TabPanel>

      <TabPanel value="agent-proficiency" current={current}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <TextField
                size="small"
                placeholder="Search by login or name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: 360 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
              />
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="body2" color="text.secondary">{selectedLogins.length} selected</Typography>
                <Button variant="outlined" startIcon={<EditIcon />} disabled={selectedLogins.length < 1} onClick={() => { selectedLogins.length === 1 ? openEdit() : openBulkEdit(); }}>Edit</Button>
                <Button variant="outlined" startIcon={<FileDownloadIcon />} disabled={rows.length === 0} onClick={handleDownloadCsv}>Download CSV</Button>
              </Stack>
            </Stack>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={isIndeterminate}
                        checked={allSelected}
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                        inputProps={{ 'aria-label': 'select all agents' }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Login</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Name (Last, First)</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Proficiencies</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((r) => (
                    <TableRow key={r.login} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected(r.login)}
                          onChange={() => toggleSelectOne(r.login)}
                          inputProps={{ 'aria-label': `select ${r.login}` }}
                        />
                      </TableCell>
                      <TableCell>{r.login}</TableCell>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>{renderProficiencies(r.proficiencies)}</TableCell>
                    </TableRow>
                  ))}
                  {rows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary">No agents found.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={filteredRows.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Rows per page"
            />
          </Box>
        )}
      </TabPanel>

      <TabPanel value="predefined-attributes" current={current}>
        {predefError && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setPredefError("")}>{predefError}</Alert>
        )}
        {predefLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" sx={{ mb: 1 }} spacing={2}>
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search by attribute name"
                value={predefSearch}
                onChange={(e) => setPredefSearch(e.target.value)}
                sx={{ width: 360 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" size="small" onClick={openAddAttribute}>Add</Button>
              </Box>
            </Stack>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, width: 320 }}>Predefined attribute</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                    <TableCell sx={{ fontWeight: 600, width: 120 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 600, width: 80 }} align="center">Delete</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(filteredAttributes || []).map(attr => (
                    <TableRow key={attr} hover>
                      <TableCell>
                        <Button variant="text" sx={{ p: 0, textTransform: 'none' }} onClick={() => openAttributeEditor(attr)}>
                          {attr}
                        </Button>
                      </TableCell>
                      <TableCell>{getValuePreview(valueOptionsByAttribute?.[attr])}</TableCell>
                      <TableCell>{getTypeForAttr(attr)}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="error"
                          aria-label={`delete ${attr}`}
                          onClick={() => openDeleteAttribute(attr)}
                          disabled={getTypeForAttr(attr) === 'System'}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!filteredAttributes || filteredAttributes.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary">No predefined attributes found.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </TabPanel>

      <Dialog open={editOpen} onClose={closeEdit} fullWidth maxWidth="md">
        <DialogTitle>
          {bulkMode ? (
            <>
              Edit Proficiencies — {bulkUsers.length} agents
            </>
          ) : (
            <>
              Edit Proficiencies — {editingUser?.login}
              <Typography variant="subtitle2" component="p" color="text.secondary">{editingUser?.name}</Typography>
            </>
          )}
        </DialogTitle>
        <DialogContent dividers>
          {(hasDuplicateCombos || hasIncompleteRows) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {hasDuplicateCombos ? `Duplicate attribute/value combinations are not allowed: ${duplicateKeys.join(', ')}` : 'All rows must have both attribute and value.'}
            </Alert>
          )}
          {bulkMode && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Selected agents</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {bulkUsers.map(u => (
                  <Chip key={u.login} label={`${u.login}`} onDelete={() => setBulkUsers(prev => prev.filter(x => x.login !== u.login))} />
                ))}
              </Stack>
            </Box>
          )}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Predefined attribute</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                <TableCell sx={{ fontWeight: 600, width: 140 }}>Proficiency level</TableCell>
                <TableCell align="right" sx={{ width: 60 }}>
                  <Tooltip title="Add row"><IconButton color="primary" onClick={addEditRow}><AddIcon /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {editRows.map((r, idx) => (
                <TableRow key={idx}>
                  <TableCell sx={{ minWidth: 220 }}>
                    <FormControl size="small" fullWidth>
                      <InputLabel>Attribute</InputLabel>
                      <Select
                        label="Attribute"
                        value={r.attribute}
                        onChange={(e) => setEditRowField(idx, 'attribute', e.target.value)}
                      >
                        {getAttributeOptionsForRow(r.attribute).map(opt => (
                          <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    {getValuesForAttribute(r.attribute).length > 0 ? (
                      <FormControl size="small" fullWidth>
                        <InputLabel>Value</InputLabel>
                        <Select
                          label="Value"
                          value={r.value}
                          onChange={(e) => setEditRowField(idx, 'value', e.target.value)}
                        >
                          {getValuesForAttribute(r.attribute).map(v => (
                            <MenuItem key={v} value={v}>{v}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <TextField size="small" fullWidth label="Value" value={r.value} onChange={(e) => setEditRowField(idx, 'value', e.target.value)} />
                    )}
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      inputProps={{ min: 1, max: 5, step: 1 }}
                      value={r.level}
                      onChange={(e) => {
                        const num = parseInt(e.target.value, 10);
                        if (Number.isNaN(num)) {
                          setEditRowField(idx, 'level', '');
                        } else {
                          const clamped = Math.max(1, Math.min(5, num));
                          setEditRowField(idx, 'level', clamped);
                        }
                      }}
                      fullWidth
                      label="Level"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton color="error" onClick={() => removeEditRow(idx)} aria-label="delete row">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {editRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography variant="body2" color="text.secondary">No proficiencies. Click + to add.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeEdit}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={!canSaveEdit}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Predefined Attribute Editor */}
      <Dialog open={attrEditorOpen} onClose={closeAttributeEditor} fullWidth maxWidth="md">
        <DialogTitle>
          Edit {attrEditorName}
        </DialogTitle>
        <DialogContent dividers>
          {/* Attribute information */}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
            <TextField label="Predefined attribute" value={attrEditorName} fullWidth disabled />
            <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
              <TextField
                label="Value"
                value={attrValueInput}
                onChange={(e) => setAttrValueInput(e.target.value)}
                inputProps={{ maxLength: 100 }}
                fullWidth
                disabled={attrEditorIsSystem}
              />
              <Button
                variant="outlined"
                onClick={handleAddAttrValue}
                disabled={
                  attrEditorIsSystem ||
                  !attrValueInput.trim() ||
                  (attrEditorValues || []).some(x => String(x).trim().toLowerCase() === attrValueInput.trim().toLowerCase())
                }
                sx={{ whiteSpace: 'nowrap' }}
              >
                Add
              </Button>
            </Stack>
          </Stack>

          <Typography variant="subtitle1" sx={{ mb: 1 }}>Specified values</Typography>
          <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1 }}>
            <Button variant="outlined" color="error" onClick={deleteSelectedAttrValues} disabled={attrEditorIsSystem || selectedAttrValues.length === 0}>Delete</Button>
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedAttrValues.length > 0 && selectedAttrValues.length < (attrEditorValues?.length || 0)}
                    checked={attrEditorValues.length > 0 && selectedAttrValues.length === attrEditorValues.length}
                    onChange={(e) => toggleSelectAllAttrValues(e.target.checked)}
                    disabled={attrEditorIsSystem}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                <TableCell align="center" sx={{ width: 80 }}>Delete</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {attrEditorValues.map((val) => (
                <TableRow key={val}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedAttrValues.includes(val)}
                      onChange={() => toggleSelectAttrValue(val)}
                      disabled={attrEditorIsSystem}
                    />
                  </TableCell>
                  <TableCell>{val}</TableCell>
                  <TableCell align="center">
                    <IconButton color="error" onClick={() => deleteOneAttrValue(val)} aria-label={`delete ${val}`} disabled={attrEditorIsSystem}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {attrEditorValues.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography variant="body2" color="text.secondary">No values. Add your first value above.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAttributeEditor}>Cancel</Button>
          {!attrEditorIsSystem && (
            <Button variant="contained" onClick={saveAttributeValues}>Save</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Add Predefined Attribute */}
      <Dialog open={addAttrOpen} onClose={closeAddAttribute} fullWidth maxWidth="sm">
        <DialogTitle>Add predefined attribute</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {addAttrError && <Alert severity="error">{addAttrError}</Alert>}
            <TextField
              label="Predefined attribute name"
              placeholder="e.g., skill_name"
              value={addAttrName}
              onChange={(e) => { setAddAttrName(e.target.value); setAddAttrError(""); }}
              inputProps={{ maxLength: 100 }}
              fullWidth
              autoFocus
            />
            <Typography variant="subtitle2">Values (optional)</Typography>
            <Stack direction="row" spacing={1}>
              <TextField
                label="Value"
                value={addAttrValueInput}
                onChange={(e) => setAddAttrValueInput(e.target.value)}
                inputProps={{ maxLength: 100 }}
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={handleAddAttrAddValue}
                disabled={
                  !addAttrValueInput.trim() ||
                  (addAttrValues || []).some(x => String(x).trim().toLowerCase() === addAttrValueInput.trim().toLowerCase())
                }
              >
                Add
              </Button>
            </Stack>
            {addAttrValues.length > 0 && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {addAttrValues.map(v => (
                  <Chip key={v} label={v} onDelete={() => deleteAddAttrValue(v)} />
                ))}
              </Stack>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAddAttribute}>Cancel</Button>
          <Button variant="contained" onClick={saveAddAttribute} disabled={!addAttrName.trim()}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Predefined Attribute Confirmation */}
      <Dialog open={deleteAttrOpen} onClose={closeDeleteAttribute} fullWidth maxWidth="sm">
        <DialogTitle>Delete proficiency</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 2 }}>
            Are you sure you want to delete the following predefined attribute?
          </Typography>
          <Table size="small" sx={{ mb: 1 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Predefined attribute</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{deleteAttrName}</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteAttribute}>Cancel</Button>
          <Button variant="contained" color="error" onClick={confirmDeleteAttribute} disabled={getTypeForAttr(deleteAttrName) === 'System'}>
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </DemoBox>
  );
}