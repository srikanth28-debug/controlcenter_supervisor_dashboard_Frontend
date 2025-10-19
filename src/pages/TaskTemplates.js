import React, { useState } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Stack, Checkbox, IconButton, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Chip, MenuItem, FormControl, InputLabel, Select
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';

const mockTemplates = [
  {
    key: 'onboarding',
    label: 'Onboarding Task',
    description: 'Template for onboarding tasks',
    routingProfiles: ['Profile A', 'Profile B'],
    fields: [
      { name: 'Sample Email', type: 'email', maxLength: 512 },
      { name: 'Account Number', type: 'number', maxLength: 512, required: true },
      { name: 'Meter Number', type: 'number', maxLength: 512 },
      { name: 'Customer Type', type: 'dropdown', options: ['Commercial', 'Residential'] },
      { name: 'Service Type', type: 'dropdown', options: ['Electric', 'Gas'] },
      { name: 'Sample Checkbox', type: 'checkbox' },
    ]
  },
  {
    key: 'offboarding',
    label: 'Offboarding Task',
    description: 'Template for offboarding tasks',
    routingProfiles: ['Profile C'],
    fields: [
      { name: 'Sample Text', type: 'text', maxLength: 512 },
      { name: 'Sample Url', type: 'url', maxLength: 512 },
      { name: 'Sample Text Area', type: 'textarea', maxLength: 4096 },
    ]
  }
];

const ROUTING_PROFILE_OPTIONS = Array.from(new Set(mockTemplates.flatMap(t => t.routingProfiles)));

const FIELD_TYPES = [
  'text', 'textarea', 'number', 'email', 'date', 'dropdown', 'checkbox', 'url'
];

function TaskTemplates() {
  const [templates, setTemplates] = useState(mockTemplates);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [editDialog, setEditDialog] = useState({ open: false, template: null, fields: [] });
  const [deleteDialog, setDeleteDialog] = useState(false);

  const filteredTemplates = templates.filter(tpl =>
    tpl.label.toLowerCase().includes(search.toLowerCase()) ||
    tpl.description.toLowerCase().includes(search.toLowerCase())
  );

  const isSelected = (key) => selected.includes(key);
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelected(filteredTemplates.map(t => t.key));
    } else {
      setSelected([]);
    }
  };
  const handleSelect = (key) => {
    setSelected(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const handleEdit = (tpl) => setEditDialog({ open: true, template: tpl, fields: tpl.fields.map(f => ({ ...f })) });
  const handleEditClose = () => setEditDialog({ open: false, template: null, fields: [] });
  const handleEditFieldChange = (idx, key, value) => {
    setEditDialog(prev => {
      const fields = prev.fields.map((f, i) => i === idx ? { ...f, [key]: value } : f);
      return { ...prev, fields };
    });
  };
  const handleEditFieldRequired = (idx, checked) => {
    setEditDialog(prev => {
      const fields = prev.fields.map((f, i) => i === idx ? { ...f, required: checked } : f);
      return { ...prev, fields };
    });
  };
  const handleEditTemplateChange = (key, value) => {
    setEditDialog(prev => ({
      ...prev,
      template: { ...prev.template, [key]: value }
    }));
  };
  const handleEditRoutingProfilesChange = (value) => {
    setEditDialog(prev => ({
      ...prev,
      template: { ...prev.template, routingProfiles: value }
    }));
  };
  const handleEditSave = () => {
    if (!editDialog.template.key) {
      // Creating new template
      const newKey = `tpl_${Date.now()}`;
      setTemplates(prev => [
        ...prev,
        {
          ...editDialog.template,
          key: newKey,
          fields: editDialog.fields
        }
      ]);
    } else {
      // Editing existing template
      setTemplates(prev => prev.map(t => t.key === editDialog.template.key ? {
        ...t,
        label: editDialog.template.label,
        description: editDialog.template.description,
        routingProfiles: editDialog.template.routingProfiles,
        fields: editDialog.fields
      } : t));
    }
    setEditDialog({ open: false, template: null, fields: [] });
  };
  const handleDelete = () => setDeleteDialog(true);
  const handleDeleteConfirm = () => {
    setTemplates(prev => prev.filter(t => !selected.includes(t.key)));
    setSelected([]);
    setDeleteDialog(false);
  };
  const handleDeleteCancel = () => setDeleteDialog(false);

  const handleAddField = () => {
    setEditDialog(prev => ({
      ...prev,
      fields: [
        ...prev.fields,
        { name: '', type: 'text', required: false }
      ]
    }));
  };

  const handleDeleteField = (idx) => {
    setEditDialog(prev => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== idx)
    }));
  };

  const handleDownloadCSV = () => {
    const header = ["Template Name", "Template Description", "Routing Profiles", "Fields"];
    const rows = filteredTemplates.map(tpl => [
      tpl.label,
      tpl.description,
      (tpl.routingProfiles || []).join('; '),
      tpl.fields.map(f => `${f.name} (${f.type}${f.required ? ', required' : ''}${f.options ? ', options: [' + f.options.join(', ') + ']' : ''})`).join('; ')
    ]);
    const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'task-templates.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddNewTemplate = () => {
    setEditDialog({
      open: true,
      template: {
        key: '',
        label: '',
        description: '',
        routingProfiles: [],
      },
      fields: []
    });
  };

  // Add a handler for single template delete
  const handleSingleDelete = (key) => {
    setSelected([key]);
    setDeleteDialog(true);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight={700}>Task Templates</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" color="primary" onClick={handleAddNewTemplate}>Add New Template</Button>
          <Button variant="outlined" color="primary" startIcon={<DownloadIcon />} onClick={handleDownloadCSV}>Download CSV</Button>
          <Button variant="outlined" color="error" startIcon={<DeleteIcon />} disabled={selected.length === 0} onClick={handleDelete}>Delete</Button>
        </Stack>
      </Stack>
      <TextField
        placeholder="Search by name or description"
        value={search}
        onChange={e => setSearch(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2, maxWidth: 400 }}
      />
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selected.length > 0 && selected.length < filteredTemplates.length}
                  checked={filteredTemplates.length > 0 && selected.length === filteredTemplates.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell><b>Template Name</b></TableCell>
              <TableCell><b>Template Description</b></TableCell>
              <TableCell><b>Routing Profiles</b></TableCell>
              <TableCell><b>Fields</b></TableCell>
              <TableCell align="right"><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTemplates.map((tpl) => (
              <TableRow key={tpl.key} selected={isSelected(tpl.key)}>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={isSelected(tpl.key)}
                    onChange={() => handleSelect(tpl.key)}
                  />
                </TableCell>
                <TableCell>{tpl.label}</TableCell>
                <TableCell>{tpl.description}</TableCell>
                <TableCell>
                  {(tpl.routingProfiles || []).map((rp, idx) => (
                    <Chip key={idx} label={rp} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </TableCell>
                <TableCell>
                  {tpl.fields.map((f, idx) => (
                    <div key={idx}>
                      {f.name} ({f.type}{f.required ? ", required" : ""}{f.options ? ", options: [" + f.options.join(", ") + "]" : ""})
                    </div>
                  ))}
                </TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => handleEdit(tpl)} disabled={selected.length > 1}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleSingleDelete(tpl.key)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Edit Dialog (UI only, no backend) */}
      <Dialog open={editDialog.open} onClose={handleEditClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Task Template</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mb={2}>
            <TextField
              label="Template Name"
              value={editDialog.template?.label || ''}
              onChange={e => handleEditTemplateChange('label', e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Template Description"
              value={editDialog.template?.description || ''}
              onChange={e => handleEditTemplateChange('description', e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Routing Profiles</InputLabel>
              <Select
                label="Routing Profiles"
                multiple
                value={editDialog.template?.routingProfiles || []}
                onChange={e => handleEditRoutingProfilesChange(e.target.value)}
                renderValue={selected => (selected || []).join(', ')}
              >
                {ROUTING_PROFILE_OPTIONS.map(option => (
                  <MenuItem key={option} value={option}>
                    <Checkbox checked={editDialog.template?.routingProfiles?.includes(option)} />
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Typography variant="subtitle1" mb={2}>Edit fields for this template:</Typography>
          <Button onClick={handleAddField} variant="outlined" sx={{ mb: 2 }}>Add Field</Button>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><b>Field Name</b></TableCell>
                <TableCell><b>Field Type</b></TableCell>
                <TableCell><b>Required</b></TableCell>
                <TableCell><b>Delete</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {editDialog.fields.map((field, idx) => (
                <React.Fragment key={idx}>
                  <TableRow>
                    <TableCell>
                      <TextField
                        value={field.name}
                        onChange={e => handleEditFieldChange(idx, 'name', e.target.value)}
                        size="small"
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <FormControl size="small" fullWidth>
                        <InputLabel>Type</InputLabel>
                        <Select
                          value={field.type}
                          label="Type"
                          onChange={e => handleEditFieldChange(idx, 'type', e.target.value)}
                        >
                          {FIELD_TYPES.map(type => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        checked={!!field.required}
                        onChange={e => handleEditFieldRequired(idx, e.target.checked)}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton color="error" onClick={() => handleDeleteField(idx)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  {/* Dropdown options editor */}
                  {field.type === 'dropdown' && (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ background: '#f9f9f9' }}>
                        <Box sx={{ pl: 2 }}>
                          <b>Options:</b>
                          <Stack direction="column" spacing={1} mt={1}>
                            {(field.options || []).map((opt, optIdx) => (
                              <Stack direction="row" spacing={1} alignItems="center" key={optIdx}>
                                <TextField
                                  size="small"
                                  value={opt}
                                  onChange={e => {
                                    const newOptions = [...(field.options || [])];
                                    newOptions[optIdx] = e.target.value;
                                    handleEditFieldChange(idx, 'options', newOptions);
                                  }}
                                  sx={{ width: 300 }}
                                />
                                <IconButton color="error" size="small" onClick={() => {
                                  const newOptions = (field.options || []).filter((_, i) => i !== optIdx);
                                  handleEditFieldChange(idx, 'options', newOptions);
                                }}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Stack>
                            ))}
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => {
                                const newOptions = [...(field.options || []), ''];
                                handleEditFieldChange(idx, 'options', newOptions);
                              }}
                              sx={{ width: 120 }}
                            >
                              Add Option
                            </Button>
                          </Stack>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onClose={handleDeleteCancel} maxWidth="xs">
        <DialogTitle>Delete Task Templates</DialogTitle>
        <DialogContent>
          <Typography>
            {selected.length === 1
              ? 'Are you sure you want to delete this template? This cannot be undone.'
              : `Are you sure you want to delete the selected ${selected.length} templates? This cannot be undone.`}
          </Typography>
          <Box mt={2}>
            {templates.filter(t => selected.includes(t.key)).map(t => (
              <Typography key={t.key} variant="body2" sx={{ ml: 1 }}>
                • {t.label}
              </Typography>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default TaskTemplates; 