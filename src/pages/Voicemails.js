import React, { useEffect, useState, useRef } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableRow, IconButton,
  CircularProgress, Paper, Typography, Divider, TableContainer, Slider, Box,
  TextField, InputAdornment, FormControl, Select, InputLabel, MenuItem, Grid,
  Checkbox, Button, Stack, Alert
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import ReplayIcon from "@mui/icons-material/Replay";
import SearchIcon from "@mui/icons-material/Search";
import Tooltip from "@mui/material/Tooltip";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import MarkEmailUnreadIcon from "@mui/icons-material/MarkEmailUnread";
import { styled } from "@mui/material/styles";
import { useAuth } from "../AuthContext";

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
  justifyContent: "center",
}));

function Voicemails() {
  const [voicemails, setVoicemails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState(null);
  const [progress, setProgress] = useState({});
  const [search, setSearch] = useState("");
  const [queueFilter, setQueueFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("contactId");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedIds, setSelectedIds] = useState([]);
  const [showHelp, setShowHelp] = useState(false);
  const audioRefs = useRef({});
  const { user } = useAuth();

  useEffect(() => {
    const dismissed = localStorage.getItem('vm_read_toggle_help_dismissed') === 'true';
    setShowHelp(!dismissed);
  }, []);

  useEffect(() => {
    async function fetchVoicemails() {
      setLoading(true);
      const data = [
        {
          id: "1",
          contactId: "abc123",
          queueName: "Sales",
          agentLogin: "cnguyen",
          agentName: "Chris Nguyen",
          region: "NORAM",
          department: "Sales",
          team: "Team 1",
          customerPhone: "+1 (415) 555-0130",
          createdAt: "2025-08-13T14:32:00Z",
          transcript: "Hello, I need help with my account.",
          s3Url: "https://vmx3-recordings-swo-connect-demo.s3.us-west-2.amazonaws.com/47c740ca-a192-40e0-93f1-bb225d52303e.wav",
          read: false
        },
        {
          id: "2",
          contactId: "def456",
          queueName: "Enterprise Sales",
          agentLogin: "lfernandez",
          agentName: "Lara Fernandez",
          region: "EMEA",
          department: "Enterprise Sales",
          team: "Team 10",
          customerPhone: "+1 (206) 555-0199",
          createdAt: "2025-08-14T09:15:00Z",
          transcript: "I'd like to know more about your pricing.",
          s3Url: "https://vmx3-recordings-swo-connect-demo.s3.us-west-2.amazonaws.com/47c740ca-a192-40e0-93f1-bb225d52303e.wav",
          read: true
        },
        {
          id: "3",
          contactId: "ghi789",
          queueName: "Support",
          agentLogin: "ijones",
          agentName: "Ivy Jones",
          region: "NORAM",
          department: "Support",
          team: "Team A",
          customerPhone: "+1 (650) 555-0172",
          createdAt: "2025-08-12T20:45:30Z",
          transcript: "My shipment hasn't arrived yet.",
          s3Url: "https://vmx3-recordings-swo-connect-demo.s3.us-west-2.amazonaws.com/47c740ca-a192-40e0-93f1-bb225d52303e.wav",
          read: false
        }
      ];
      setVoicemails(data);
      setLoading(false);
    }
    fetchVoicemails();
    return () => {
      Object.values(audioRefs.current).forEach(audio => audio && audio.pause());
    };
  }, []);

  const handleDismissHelp = () => {
    localStorage.setItem('vm_read_toggle_help_dismissed', 'true');
    setShowHelp(false);
  };

  const handlePlay = (id) => {
    Object.entries(audioRefs.current).forEach(([key, audio]) => {
      if (audio && key !== id) audio.pause();
    });
    const audio = audioRefs.current[id];
    if (audio) {
      audio.play();
      setPlayingId(id);
    }
  };

  const handlePause = (id) => {
    const audio = audioRefs.current[id];
    if (audio) {
      audio.pause();
      setPlayingId(null);
    }
  };

  const handleTimeUpdate = (id) => {
    const audio = audioRefs.current[id];
    if (audio) {
      setProgress(prev => ({
        ...prev,
        [id]: {
          current: audio.currentTime,
          duration: audio.duration || 0
        }
      }));
      if (audio.ended) setPlayingId(null);
    }
  };

  const handleEnded = (id) => {
    setPlayingId(null);
    setVoicemails(prev => prev.map(vm => vm.id === id ? { ...vm, read: true } : vm));
  };

  const handleSeek = (id, value) => {
    const audio = audioRefs.current[id];
    if (audio) {
      audio.currentTime = value;
      setProgress(prev => ({
        ...prev,
        [id]: {
          ...prev[id],
          current: value
        }
      }));
    }
  };

  const toggleSelectAllDisplayed = (checked, displayedIds) => {
    setSelectedIds(prev => {
      if (checked) {
        const set = new Set([...prev, ...displayedIds]);
        return Array.from(set);
      }
      return prev.filter(id => !displayedIds.includes(id));
    });
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const markIdsAs = (ids, readVal) => {
    if (!ids || ids.length === 0) return;
    setVoicemails(prev => prev.map(vm => ids.includes(vm.id) ? { ...vm, read: readVal } : vm));
    setSelectedIds(prev => prev.filter(id => !ids.includes(id)));
  };

  const toggleRead = (id) => {
    setVoicemails(prev => prev.map(vm => vm.id === id ? { ...vm, read: !vm.read } : vm));
  };

  const currentLogin = (user?.username || "").toLowerCase();
  const leadershipToAgents = {
    jsmith: ["cnguyen", "ijones", "dlee", "fpatel"],
    ajohnson: ["cnguyen", "dlee", "fpatel"],
    hchen: ["ijones"],
    jclark: ["lfernandez"],
    kroberts: ["lfernandez"],
  };
  const agentLogins = new Set(voicemails.map(v => (v.agentLogin || "").toLowerCase()));
  let roleScoped = voicemails;
  if (currentLogin) {
    if (leadershipToAgents[currentLogin]) {
      const team = new Set(leadershipToAgents[currentLogin].map(s => s.toLowerCase()));
      roleScoped = voicemails.filter(v => team.has((v.agentLogin || "").toLowerCase()));
    } else if (agentLogins.has(currentLogin)) {
      roleScoped = voicemails.filter(v => (v.agentLogin || "").toLowerCase() === currentLogin);
    }
  }

  const queueNames = Array.from(new Set(roleScoped.map(vm => vm.queueName)));

  const dateKey = (iso) => {
    const d = new Date(iso);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };

  const displayedVoicemails = roleScoped
    .filter(vm =>
      (!queueFilter || vm.queueName === queueFilter) &&
      (!statusFilter || (statusFilter === 'read' ? vm.read : !vm.read)) &&
      (
        vm.contactId.toLowerCase().includes(search.toLowerCase()) ||
        vm.queueName.toLowerCase().includes(search.toLowerCase()) ||
        vm.transcript.toLowerCase().includes(search.toLowerCase()) ||
        (vm.agentName && vm.agentName.toLowerCase().includes(search.toLowerCase())) ||
        (vm.agentLogin && vm.agentLogin.toLowerCase().includes(search.toLowerCase())) ||
        (vm.customerPhone && vm.customerPhone.replace(/\D/g, "").includes(search.replace(/\D/g, ""))) ||
        (vm.region && vm.region.toLowerCase().includes(search.toLowerCase())) ||
        (vm.department && vm.department.toLowerCase().includes(search.toLowerCase())) ||
        (vm.team && vm.team.toLowerCase().includes(search.toLowerCase()))
      )
    )
    .sort((a, b) => {
      if (sortBy === "createdAt") {
        const valA = dateKey(a.createdAt);
        const valB = dateKey(b.createdAt);
        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      }
      let valA = a[sortBy]?.toLowerCase ? a[sortBy].toLowerCase() : a[sortBy];
      let valB = b[sortBy]?.toLowerCase ? b[sortBy].toLowerCase() : b[sortBy];
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  const displayedIds = displayedVoicemails.map(vm => vm.id);
  const pageSelectedCount = selectedIds.filter(id => displayedIds.includes(id)).length;
  const allSelectedDisplayed = displayedIds.length > 0 && pageSelectedCount === displayedIds.length;
  const isIndeterminate = pageSelectedCount > 0 && pageSelectedCount < displayedIds.length;

  if (loading) return <CircularProgress />;

  return (
    <DemoBox>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Voicemails
      </Typography>
      <Divider sx={{ mb: 2 }} />

      {showHelp && (
        <Alert severity="info" onClose={handleDismissHelp} sx={{ mb: 1 }}>
          Click the mailbox icon to toggle a voicemail's status between
          <MarkEmailUnreadIcon color="warning" fontSize="small" sx={{ verticalAlign: 'middle', mx: 0.5 }} />
          unread and
          <MarkEmailReadIcon color="success" fontSize="small" sx={{ verticalAlign: 'middle', ml: 0.5 }} />
          read.
        </Alert>
      )}

      {/* Search, Filter, Sort Controls */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 1 }}>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            variant="outlined"
            size="small"
            placeholder="Search by Contact ID, Queue, Agent/Login, Phone, or Hierarchy"
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Filter by Queue</InputLabel>
            <Select
              value={queueFilter}
              label="Filter by Queue"
              onChange={e => setQueueFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {queueNames.map(q => (
                <MenuItem key={q} value={q}>{q}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} sm={3}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortBy}
              label="Sort by"
              onChange={e => setSortBy(e.target.value)}
            >
              <MenuItem value="contactId">Contact ID</MenuItem>
              <MenuItem value="queueName">Queue Name</MenuItem>
              <MenuItem value="agentName">Agent Name</MenuItem>
              <MenuItem value="customerPhone">Customer Phone</MenuItem>
              <MenuItem value="createdAt">Date</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} sm={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={e => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="unread">Unread</MenuItem>
              <MenuItem value="read">Read</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} sm={2}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Order</InputLabel>
            <Select
              value={sortOrder}
              label="Order"
              onChange={e => setSortOrder(e.target.value)}
            >
              <MenuItem value="asc">Ascending</MenuItem>
              <MenuItem value="desc">Descending</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Bulk actions */}
      <Box sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" color="text.secondary">{selectedIds.length} selected</Typography>
          <Button variant="outlined" size="small" onClick={() => markIdsAs(selectedIds, true)} disabled={selectedIds.length === 0}>Mark as Read</Button>
          <Button variant="outlined" size="small" onClick={() => markIdsAs(selectedIds, false)} disabled={selectedIds.length === 0}>Mark as Unread</Button>
          <Button variant="text" size="small" onClick={() => setSelectedIds([])} disabled={selectedIds.length === 0}>Clear selection</Button>
        </Stack>
      </Box>

      <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
        <Table
          sx={{
            minWidth: 900,
            borderRadius: 3,
            border: "1px solid #e0e0e0",
            overflow: "hidden",
          }}
        >
          <TableHead>
            <TableRow sx={{ background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={isIndeterminate}
                  checked={allSelectedDisplayed}
                  onChange={(e) => toggleSelectAllDisplayed(e.target.checked, displayedIds)}
                  inputProps={{ 'aria-label': 'select all displayed voicemails' }}
                />
              </TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Contact ID</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Queue Name</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Agent Login</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Agent Name(Last, First)</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Agent Hierarchy</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Customer Phone</Typography></TableCell>
              <TableCell sx={{ width: 160 }}><Typography variant="subtitle1" fontWeight={600}>Time & Date</Typography></TableCell>
              <TableCell sx={{ width: 340 }}><Typography variant="subtitle1" fontWeight={600}>Transcript</Typography></TableCell>
              <TableCell><Typography variant="subtitle1" fontWeight={600}>Playback</Typography></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedVoicemails.map((vm) => (
              <TableRow
                key={vm.id}
                hover
                sx={{
                  backgroundColor: vm.read ? 'inherit' : '#fff7e6',
                  '&:last-child td, &:last-child th': { border: 0 },
                  transition: 'background 0.2s',
                  '&:hover': { backgroundColor: vm.read ? '#f0f4ff' : '#ffeacc' },
                }}
              >
                <TableCell padding="checkbox">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Checkbox
                      checked={selectedIds.includes(vm.id)}
                      onChange={() => toggleSelectOne(vm.id)}
                      inputProps={{ 'aria-label': `select ${vm.id}` }}
                    />
                    <Tooltip title={vm.read ? "Mark as Unread" : "Mark as Read"}>
                      <IconButton size="small" color={vm.read ? "success" : "warning"} onClick={() => toggleRead(vm.id)}>
                        {vm.read ? <MarkEmailReadIcon fontSize="small" /> : <MarkEmailUnreadIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>{vm.contactId}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{vm.queueName}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{vm.agentLogin || '-'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{formatLastFirst(vm.agentName) || '-'}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{hierarchyString(vm)}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{vm.customerPhone || '-'}</Typography>
                </TableCell>
                <TableCell sx={{ width: 160 }}>
                  <Typography variant="body2" sx={{ width: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {formatDateTime(vm.createdAt)}
                  </Typography>
                </TableCell>
                <TableCell sx={{ width: 340 }}>
                  <Box sx={{ width: 340, maxHeight: 96, overflowY: 'auto', overflowX: 'hidden', p: 0.5, borderRadius: 1, bgcolor: 'background.paper' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
                      {vm.transcript}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", minWidth: 220, gap: 1 }}>
                    <audio
                      ref={el => (audioRefs.current[vm.id] = el)}
                      src={vm.s3Url}
                      onTimeUpdate={() => handleTimeUpdate(vm.id)}
                      onEnded={() => handleEnded(vm.id)}
                      preload="auto"
                    />
                    <Tooltip title={playingId === vm.id ? "Pause" : "Play"}>
                      <IconButton
                        onClick={() =>
                          playingId === vm.id
                            ? handlePause(vm.id)
                            : handlePlay(vm.id)
                        }
                        color="primary"
                        sx={{ mr: 0.5 }}
                      >
                        {playingId === vm.id ? <PauseIcon /> : <PlayArrowIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Restart">
                      <IconButton
                        onClick={() => {
                          const audio = audioRefs.current[vm.id];
                          if (audio) {
                            audio.currentTime = 0;
                            audio.play();
                            setPlayingId(vm.id);
                          }
                        }}
                        color="secondary"
                        sx={{ mr: 0.5 }}
                      >
                        <ReplayIcon />
                      </IconButton>
                    </Tooltip>
                    <Slider
                      size="medium"
                      min={0}
                      max={progress[vm.id]?.duration || 0}
                      value={progress[vm.id]?.current || 0}
                      onChange={(_, value) => handleSeek(vm.id, value)}
                      sx={{ width: 100, mx: 1, color: "#1976d2", '& .MuiSlider-thumb': { boxShadow: 2 } }}
                    />
                    <Typography variant="caption" sx={{ minWidth: 48, textAlign: "right" }}>
                      {formatTime(progress[vm.id]?.current || 0)} / {formatTime(progress[vm.id]?.duration || 0)}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </DemoBox>
  );
}

// Helper to format seconds as mm:ss
function formatTime(sec) {
  if (!sec || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: '2-digit',
    hour: 'numeric', minute: '2-digit'
  });
}

function formatLastFirst(fullName) {
  if (!fullName) return "";
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts.pop();
  const first = parts.join(" ");
  return `${last}, ${first}`;
}

function hierarchyString(vm) {
  const segs = [vm?.region, vm?.department, vm?.team].filter(Boolean);
  return segs.length > 0 ? segs.join("/") : "-";
}

export default Voicemails;