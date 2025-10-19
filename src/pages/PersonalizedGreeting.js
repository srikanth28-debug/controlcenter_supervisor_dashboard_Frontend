import React, { useRef, useState, useEffect } from "react";
import {
  Paper, Typography, Button, Box, Stack, IconButton, Tooltip,
  Tabs, Tab, Card, CardContent, Alert, CircularProgress, Divider
} from "@mui/material";
import Slider from "@mui/material/Slider";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import SaveIcon from "@mui/icons-material/Save";
import PauseIcon from "@mui/icons-material/Pause";
import ReplayIcon from "@mui/icons-material/Replay";
import LanguageIcon from "@mui/icons-material/Language";
import { styled } from "@mui/material/styles";
import { useAuth } from "../AuthContext";
import { getGreetings } from "../services/personalized_greetings/getGreetings";
import { postGreetings } from "../services/personalized_greetings/postGreetings";
import { useLocation, useNavigate } from "react-router-dom";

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

// Helper to convert audio buffer to 8kHz WAV (kept if you need it later)
async function bufferTo8kHzWav(audioBuffer) {
  const offlineCtx = new OfflineAudioContext(1, Math.ceil(audioBuffer.duration * 8000), 8000);
  const src = offlineCtx.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(offlineCtx.destination);
  src.start();
  const rendered = await offlineCtx.startRendering();
  const samples = rendered.getChannelData(0);
  const wavBuffer = encodeWAV(samples, 8000);
  return new Blob([wavBuffer], { type: "audio/wav" });
}

// Minimal WAV encoder for mono 8kHz
function encodeWAV(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  function writeString(offset, str) {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  }
  writeString(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    let s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return buffer;
}

function PersonalizedGreeting() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Derive language from URL: /personalized-greeting/:lang
  const pathParts = location.pathname.split("/");
  const routeLang = pathParts[2];
  const currentLanguage = routeLang === 'spanish' ? 'spanish' : 'english';
  const activeTab = currentLanguage === 'english' ? 0 : 1;
  const [loading, setLoading] = useState(false);
  const [existingGreetings, setExistingGreetings] = useState({
    english: null,
    spanish: null
  });
  const [loadedTabs, setLoadedTabs] = useState({
    english: false,
    spanish: false
  });
  const [currentGreeting, setCurrentGreeting] = useState(null);

  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);

  const [audioDuration, setAudioDuration] = useState(0);
  const [recordedAudioDuration, setRecordedAudioDuration] = useState(0);

  const [error, setError] = useState("");

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recIsPlaying, setRecIsPlaying] = useState(false);
  const [recIsPaused, setRecIsPaused] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [recordedCurrentTime, setRecordedCurrentTime] = useState(0);

  const [saving, setSaving] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);
  const recordedAudioRef = useRef(null);

  // Helper function to convert blob to base64
  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(',')[1]; // Remove data URL prefix
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Helper function to format time
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds) || !isFinite(seconds)) {
      return "0:00";
    }
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Fetch greeting URL for specific language with reload capability
  const fetchGreetingForLanguage = async (language, forceReload = false) => {
    if (!user || (loadedTabs[language] && !forceReload)) return;

    try {
      setLoading(true);
      setError("");

      const result = await getGreetings(user.username, language);

      console.log('Greeting result:', result);

      if (result.success) {
        const greetingUrl = result.data.presignedUrl;
        
        setExistingGreetings(prev => ({
          ...prev,
          [language]: greetingUrl
        }));

        setLoadedTabs(prev => ({
          ...prev,
          [language]: true
        }));

        if (language === currentLanguage) {
          setCurrentGreeting(greetingUrl);
        }
      } else {
        console.error('Failed to fetch greetings');
        if (result.status !== 404) {
          setError('Failed to load existing greetings');
        }
        // For 404, just mark as loaded with no greeting
        setLoadedTabs(prev => ({
          ...prev,
          [language]: true
        }));
        setExistingGreetings(prev => ({
          ...prev,
          [language]: null
        }));
      }
    } catch (error) {
      console.error('Error fetching greetings:', error);
      setError('Failed to load existing greetings');
    } finally {
      setLoading(false);
    }
  };



  // Handle tab change with lazy loading and URL reload
  const handleTabChange = (event, newValue) => {
    setRecordedBlob(null);
    setAudioUrl(null);
    setAudioDuration(0);
    setRecordedAudioDuration(0);
    setCurrentTime(0);
    setRecordedCurrentTime(0);
    setError("");
    const newLanguage = newValue === 0 ? 'english' : 'spanish';
    navigate(`/personalized-greeting/${newLanguage}`);
    fetchGreetingForLanguage(newLanguage, true);
  };

  // Update current greeting when existingGreetings changes
  useEffect(() => {
    if (loadedTabs[currentLanguage]) {
      setCurrentGreeting(existingGreetings[currentLanguage]);
    }
  }, [existingGreetings, currentLanguage, loadedTabs]);

  // Load current route language on mount or when it changes
  useEffect(() => {
    if (!user) return;
    const lang = currentLanguage;
    if (!loadedTabs[lang]) {
      fetchGreetingForLanguage(lang);
    }
  }, [user, currentLanguage]); // eslint-disable-line react-hooks/exhaustive-deps

  // === Recording ===
  const handleStartRecording = async () => {
    setRecordedBlob(null);
    setAudioUrl(null);
    setRecordedAudioDuration(0); // Correct usage
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
      const preferred = 'audio/webm;codecs=opus';
      const options = (window.MediaRecorder && window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(preferred))
        ? { mimeType: preferred }
        : undefined;
  
      const mediaRecorder = new window.MediaRecorder(stream, options);
      let chunks = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const type = options?.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type });
        setRecordedBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        // Do NOT reset audioDuration here
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current = mediaRecorder;
      setRecording(true);
      mediaRecorder.start();
    } catch (err) {
      console.error(err);
      setError("Microphone access denied or not available.");
    }
  };
  

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  // === Playback ===
  const handlePlay = (url, type = "recorded") => {
    const ref = type === "current" ? audioRef : recordedAudioRef;
    if (ref.current && url) {
      if (ref.current.src !== url) ref.current.src = url;
      ref.current.play().catch(() => {});
      if (type === "current") {
        setIsPlaying(true);
        setIsPaused(false);
      } else {
        setRecIsPlaying(true);
        setRecIsPaused(false);
      }
    }
  };

  const handlePause = (type = "recorded") => {
    const ref = type === "current" ? audioRef : recordedAudioRef;
    if (ref.current) {
      ref.current.pause();
      if (type === "current") setIsPaused(true);
      else setRecIsPaused(true);
    }
  };

  const handleResume = (type = "recorded") => {
    const ref = type === "current" ? audioRef : recordedAudioRef;
    if (ref.current) {
      ref.current.play().catch(() => {});
      if (type === "current") setIsPaused(false);
      else setRecIsPaused(false);
    }
  };

  const handleReplay = (url, type = "recorded") => {
    const ref = type === "current" ? audioRef : recordedAudioRef;
    if (ref.current && url) {
      if (ref.current.src !== url) ref.current.src = url;
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {});
      if (type === "current") { setIsPlaying(true); setIsPaused(false); }
      else { setRecIsPlaying(true); setRecIsPaused(false); }
    }
  };

  // === Metadata handlers with Infinity/NaN fix ===
  const handleLoadedMetadata = (e) => {
    const el = e.target;
    if (!isFinite(el.duration) || el.duration === 0) {
      const onTimeUpdate = () => {
        el.removeEventListener('timeupdate', onTimeUpdate);
        setAudioDuration(el.duration || 0);
        try { el.currentTime = 0; } catch {}
      };
      el.addEventListener('timeupdate', onTimeUpdate);
      try { el.currentTime = 1e12; } catch {}
    } else {
      setAudioDuration(el.duration);
    }
  };

  const handleRecordedLoadedMetadata = (e) => {
    const el = e.target;
    if (!isFinite(el.duration) || el.duration === 0) {
      const onTimeUpdate = () => {
        el.removeEventListener('timeupdate', onTimeUpdate);
        setRecordedAudioDuration(el.duration || 0);
        try { el.currentTime = 0; } catch {}
      };
      el.addEventListener('timeupdate', onTimeUpdate);
      try { el.currentTime = 1e12; } catch {}
    } else {
      setRecordedAudioDuration(el.duration);
    }
  };

  // === Time updates from audio elements ===
  const handleTimeUpdate = () => {
    if (audioRef.current && audioDuration) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleTimeUpdateRecorded = () => {
    if (recordedAudioRef.current && recordedAudioDuration) {
      setRecordedCurrentTime(recordedAudioRef.current.currentTime);
    }
  };

  // === Seek handlers for the sliders ===
  const handleSeek = (value, type = "current") => {
    const ref = type === "current" ? audioRef : recordedAudioRef;
    if (ref.current) {
      // value is seconds
      ref.current.currentTime = Math.min(Math.max(0, value), type === "current" ? audioDuration : recordedAudioDuration);
      if (type === "current") setCurrentTime(ref.current.currentTime);
      else setRecordedCurrentTime(ref.current.currentTime);
    }
  };

  // === Ended ===
  const handleEnded = () => {
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentTime(0);
  };

  const handleEndedRecorded = () => {
    setRecIsPlaying(false);
    setRecIsPaused(false);
    setRecordedCurrentTime(0);
  };

  // === Save ===
  const handleSave = async () => {
    if (!recordedBlob || !user) return;

    if (audioDuration > 300) {
      setError("Audio must be less than 5 minutes.");
      return;
    }
    if (recordedBlob.size > 50 * 1024 * 1024) {
      setError("File is larger than 50 MB.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const greetingBase64 = await blobToBase64(recordedBlob);
      const result = await postGreetings(greetingBase64, currentLanguage, user.username);

      if (result.success) {
        // Use the presignedUrl returned from postGreetings
        const greetingUrl = result.data.presignedUrl;

        setExistingGreetings(prev => ({
          ...prev,
          [currentLanguage]: greetingUrl
        }));

        setLoadedTabs(prev => ({
          ...prev,
          [currentLanguage]: true
        }));

        setCurrentGreeting(greetingUrl);

        setRecordedBlob(null);
        setAudioUrl(null);
        setAudioDuration(0);

        setError("");
      } else {
        setError(result.error || 'Failed to save greeting');
      }
    } catch (error) {
      console.error('Error saving greeting:', error);
      setError('Failed to save greeting. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DemoBox>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
          <CircularProgress size={60} />
        </Box>
      </DemoBox>
    );
  }

  return (
    <DemoBox>
      <Typography variant="h4" fontWeight={700} mb={2}>
        Personalized Agent Greeting
      </Typography>

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{ mt: 1 }}
        variant="scrollable"
        allowScrollButtonsMobile
      >
        <Tab icon={<LanguageIcon />} label="English Greeting" iconPosition="start" />
        <Tab icon={<LanguageIcon />} label="Spanish Greeting" iconPosition="start" />
      </Tabs>

      <Divider sx={{ mt: 1, mb: 2 }} />

      {loading && (
        <Box display="flex" justifyContent="center" mb={2}>
          <CircularProgress size={24} />
          <Typography variant="body2" ml={1} color="text.secondary">
            Loading {currentLanguage} greeting URL...
          </Typography>
        </Box>
      )}

      <Typography mb={3}>
        {currentGreeting
          ? `Your current ${currentLanguage} greeting is shown below. You can record a new one before saving.`
          : `You have no ${currentLanguage} greeting set. You can record your greeting below.`}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Current Greeting */}
      {currentGreeting && (
        <Box sx={{ mb: 3, borderRadius: 2 }}>
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            Current {currentLanguage.charAt(0).toUpperCase() + currentLanguage.slice(1)} Greeting:
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: 'wrap' }}>
            <Tooltip title={isPlaying && !isPaused ? "Pause" : "Play"}>
              <span>
                <IconButton
                  color="primary"
                  onClick={() => {
                    if (isPlaying && !isPaused) handlePause("current");
                    else if (isPaused) handleResume("current");
                    else handlePlay(currentGreeting, "current");
                  }}
                >
                  {isPlaying && !isPaused ? <PauseIcon /> : <PlayArrowIcon />}
                </IconButton>
              </span>
            </Tooltip>

            {/* Replay/Reset button for current greeting */}
            <Tooltip title="Replay">
              <span>
                <IconButton
                  color="primary"
                  onClick={() => handleReplay(currentGreeting, "current")}
                  disabled={!currentGreeting}
                >
                  <ReplayIcon />
                </IconButton>
              </span>
            </Tooltip>

            <audio
              ref={audioRef}
              src={currentGreeting}
              hidden
              preload="metadata"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleEnded}
            />

            <Box sx={{ width: 260, ml: 1, mr: 1 }}>
              <Slider
                value={Math.min(currentTime, audioDuration || 0)}
                min={0}
                max={audioDuration || 0}
                step={0.01}
                onChange={(_, v) => handleSeek(Array.isArray(v) ? v[0] : v, "current")}
                aria-label="Seek current greeting"
                disabled={!audioDuration || !isFinite(audioDuration)}
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(audioDuration)}</span>
              </Typography>
            </Box>
          </Stack>
        </Box>
      )}

      {/* Recording Controls */}
      <Box mb={2}>
        <Typography variant="subtitle1" fontWeight={600}>
          {recordedBlob
            ? `Recorded ${currentLanguage.charAt(0).toUpperCase() + currentLanguage.slice(1)} Greeting:`
            : `Record a New ${currentLanguage.charAt(0).toUpperCase() + currentLanguage.slice(1)} Greeting:`}
        </Typography>

        <Stack direction="row" alignItems="center" spacing={2} mt={1} sx={{ flexWrap: 'wrap' }}>
          {!recording && (
            <Tooltip title="Start recording">
              <Button
                variant="contained"
                color="error"
                startIcon={<FiberManualRecordIcon />}
                onClick={handleStartRecording}
                disabled={recording}
              >
                Record
              </Button>
            </Tooltip>
          )}
          {recording && (
            <Tooltip title="Stop recording">
              <Button
                variant="contained"
                color="warning"
                startIcon={<StopIcon />}
                onClick={handleStopRecording}
              >
                Stop
              </Button>
            </Tooltip>
          )}

          {recordedBlob && (
            <>
              <Tooltip title={recIsPlaying && !recIsPaused ? "Pause" : "Play"}>
                <span>
                  <IconButton
                    color="primary"
                    onClick={() => {
                      if (recIsPlaying && !recIsPaused) handlePause("recorded");
                      else if (recIsPaused) handleResume("recorded");
                      else handlePlay(audioUrl, "recorded");
                    }}
                    disabled={recording}
                  >
                    {recIsPlaying && !recIsPaused ? <PauseIcon /> : <PlayArrowIcon />}
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title="Replay">
                <span>
                  <IconButton
                    color="primary"
                    onClick={() => handleReplay(audioUrl, "recorded")}
                    disabled={recording}
                  >
                    <ReplayIcon />
                  </IconButton>
                </span>
              </Tooltip>

              <audio
                ref={recordedAudioRef}
                src={audioUrl}
                hidden
                preload="metadata"
                onLoadedMetadata={handleRecordedLoadedMetadata}
                onTimeUpdate={handleTimeUpdateRecorded}
                onEnded={handleEndedRecorded}
              />

              <Box sx={{ width: 220, ml: 1, mr: 1 }}>
                <Slider
                  value={Math.min(recordedCurrentTime, recordedAudioDuration || 0)}
                  min={0}
                  max={recordedAudioDuration || 0}
                  step={0.01}
                  onChange={(_, v) => handleSeek(Array.isArray(v) ? v[0] : v, "recorded")}
                  aria-label="Seek recorded greeting"
                  disabled={!recordedAudioDuration || !isFinite(recordedAudioDuration)}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{formatTime(recordedCurrentTime)}</span>
                  <span>{formatTime(recordedAudioDuration)}</span>
                </Typography>
              </Box>
            </>
          )}
        </Stack>
      </Box>

      {/* Save Recording */}
      {recordedBlob && (
        <Box mt={2}>
          <Typography variant="body2" mb={1}>
            Save your recording:
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : `Save ${currentLanguage.charAt(0).toUpperCase() + currentLanguage.slice(1)} Greeting`}
          </Button>
        </Box>
      )}
    </DemoBox>
  );
}

export default PersonalizedGreeting;
