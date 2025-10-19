import React, { useState, useEffect } from "react";
import CircularProgress from '@mui/material/CircularProgress';
import { getVoices } from '../services/polly/getVoices';
import { postSpeech } from '../services/polly/postSpeech';
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  ToggleButtonGroup, ToggleButton, Switch, FormControlLabel, Button, Stack
} from "@mui/material";

export default function Polly() {
  const [voices, setVoices] = useState([]);
  const [engine, setEngine] = useState("generative");
  const [language, setLanguage] = useState("");
  const [voice, setVoice] = useState("");
  const [ssml, setSsml] = useState(false);
  const [input, setInput] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioRef = React.useRef(null);

  useEffect(() => {
    async function loadVoices() {
      setLoading(true);
      setError("");
      const result = await getVoices();
      if (result.success) {
        console.log(result.voices);
        setVoices(result.voices);
      } else {
        setError("Failed to load voices. Please try again later.");
      }
      setLoading(false);
    }
    loadVoices();
  }, []);

  const allEnginesSet = voices.reduce((acc, v) => {
    v.SupportedEngines.forEach(e => acc.add(e));
    return acc;
  }, new Set());
  allEnginesSet.add('long-form'); // Always include long-form as an option
  const allEngines = Array.from(allEnginesSet);

  // By default, select 'generative' engine if available, otherwise first engine
  useEffect(() => {
    if (voices.length > 0) {
      if (allEngines.includes('generative')) {
        setEngine('generative');
      } else {
        setEngine(allEngines[0]);
      }
    }
    // eslint-disable-next-line
  }, [voices]);

  // Only show languages that have at least one voice supporting the selected engine
  const filteredLanguagesMap = new Map();
  voices.forEach(v => {
    if ((engine === 'long-form' ? v.SupportedEngines.includes('long-form') : v.SupportedEngines.includes(engine))) {
      filteredLanguagesMap.set(v.LanguageCode, v.LanguageName);
    }
  });
  const languages = Array.from(filteredLanguagesMap).map(([code, label]) => ({ code, label }));

  // Only show voices for selected language and engine
  const filteredVoices = voices.filter(
    v => v.LanguageCode === language && (engine === 'long-form' ? v.SupportedEngines.includes('long-form') : v.SupportedEngines.includes(engine))
  );

  // Set default language when engine changes or voices load
  useEffect(() => {
    if (languages.length > 0 && (!language || !languages.some(l => l.code === language))) {
      setLanguage(languages[0].code);
    }
    // eslint-disable-next-line
  }, [engine, voices]);

  // Set default voice when language or engine changes
  useEffect(() => {
    if (filteredVoices.length > 0 && (!voice || !filteredVoices.some(v => v.Id === voice))) {
      setVoice(filteredVoices[0].Id);
    }
    // eslint-disable-next-line
  }, [language, engine, voices]);

  // Set default text based on selected voice
  useEffect(() => {
    // Find the selected voice object
    const selectedVoice = voices.find(v => v.Id === voice);
    const voiceName = selectedVoice?.Name || "a Polly voice";
    let defaultText = `Hi, I’m ${voiceName}. I can read any text for you. Test it out!`;
    if (ssml) {
      defaultText = `<speak>${defaultText}</speak>`;
    }
    // Only update if input is empty or matches a previous default (with or without <speak> tags)
    const plainDefault = `Hi, I’m ${voiceName}. I can read any text for you. Test it out!`;
    const ssmlDefault = `<speak>${plainDefault}</speak>`;
    if (
      input.trim() === "" ||
      input === plainDefault ||
      input === ssmlDefault ||
      (input.startsWith("Hi, I’m ") && input.endsWith("I can read any text for you. Test it out!")) ||
      (input.startsWith("<speak>Hi, I’m ") && input.endsWith("I can read any text for you. Test it out!</speak>"))
    ) {
      setInput(defaultText);
    }
    // eslint-disable-next-line
  }, [voice, voices, ssml]);

  // Helper to format language as 'Language, Country'
  const languageExceptions = {
    'New Zealand English': 'English, New Zealand',
    'South African English': 'English, South African',
    'Indian English': 'English, Indian',
    'US English': 'English, US',
    'Canadian French': 'French, Canadian',
    // Add more as needed
  };

  function formatLanguageLabel(label) {
    if (languageExceptions[label]) {
      return languageExceptions[label];
    }
    const parts = label.trim().split(' ');
    if (parts.length === 2) {
      return `${parts[1]}, ${parts[0]}`;
    }
    return label;
  }

  const handleSsmlToggle = (e) => {
    const checked = e.target.checked;
    setSsml(checked);
    if (checked) {
      const trimmed = input.trim();
      if (trimmed === "" || trimmed === "<speak></speak>") {
        const selectedVoice = voices.find(v => v.Id === voice);
        const voiceName = selectedVoice?.Name || "a Polly voice";
        const defaultText = `Hi, I’m ${voiceName}. I can read any text for you. Test it out!`;
        setInput(`<speak>${defaultText}</speak>`);
      } else if (!trimmed.startsWith('<speak>') && !trimmed.endsWith('</speak>')) {
        setInput(`<speak>${input}</speak>`);
      }
    } else {
      // Remove <speak> tags if present
      setInput(input.replace(/^<speak>/, '').replace(/<\/speak>$/, ''));
    }
  };

  const handleListen = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }
    setAudioLoading(true);
    setError("");
    try {
      const result = await postSpeech({
        text: input,
        voice,
        outputFormat: "mp3",
        engine,
        languageCode: language,
        textType: ssml ? "ssml" : "text"
      });
      if (result.success && result.data.audio) {
        const audioBlob = b64toBlob(result.data.audio, "audio/mp3");
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setIsPlaying(true);
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.play();
          }
        }, 100);
      } else {
        setError("Failed to synthesize speech.");
      }
    } catch (e) {
      setError("Failed to synthesize speech.");
    }
    setAudioLoading(false);
  };

  // Helper to convert base64 to Blob
  function b64toBlob(b64Data, contentType = '', sliceSize = 512) {
    const byteCharacters = atob(b64Data);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    return new Blob(byteArrays, { type: contentType });
  }

  // Handle audio end
  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;
    const handleEnded = () => setIsPlaying(false);
    audioElement.addEventListener('ended', handleEnded);
    return () => {
      audioElement.removeEventListener('ended', handleEnded);
    };
  }, [audioUrl]);

  // Stop audio playback when voice changes
  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
    // eslint-disable-next-line
  }, [voice]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 300, justifyContent: 'center' }}>
        <Typography color="error" variant="h6" mb={2}>{error}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        padding: "24px",
        backgroundColor: "#fff",
        borderRadius: "12px",
        boxShadow: 1,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Text-to-Speech
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        The Long-Form engine isn’t supported in every region. For a list of supported regions, see Feature and Region Compatibility.
      </Typography>

      <ToggleButtonGroup
        value={engine}
        exclusive
        onChange={(_, val) => val && setEngine(val)}
        sx={{ mb: 3 }}
      >
        {allEngines.map(e => (
          <ToggleButton key={e} value={e} sx={{ minWidth: 140 }}>
            {e === 'long-form' ? 'Long-Form' : e.charAt(0).toUpperCase() + e.slice(1)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={3}>
        <FormControl fullWidth>
          <InputLabel>Language</InputLabel>
          <Select
            value={language}
            label="Language"
            onChange={e => setLanguage(e.target.value)}
          >
            {languages.map(l => (
              <MenuItem key={l.code} value={l.code}>
                {formatLanguageLabel(l.label)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl fullWidth>
          <InputLabel>Voice</InputLabel>
          <Select
            value={voice}
            label="Voice"
            onChange={e => setVoice(e.target.value)}
            disabled={filteredVoices.length === 0}
          >
            {filteredVoices.map(v => (
              <MenuItem key={v.Id} value={v.Id}>
                {v.Name && v.Gender
                  ? `${v.Name}, ${v.Gender}`
                  : v.Name || v.Gender}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel
          control={<Switch checked={ssml} onChange={handleSsmlToggle} />}
          label="SSML"
          sx={{ alignSelf: "center" }}
        />
      </Stack>

      <TextField
        label="Input text"
        multiline
        minRows={4}
        fullWidth
        value={input}
        onChange={e => setInput(e.target.value)}
        sx={{ mb: 3 }}
        helperText={ssml ? "Enter SSML markup." : "Enter plain text."}
      />

      <Stack direction="row" spacing={2}>
        <Button
          variant="contained"
          color={isPlaying ? "error" : "primary"}
          onClick={handleListen}
          sx={{ minWidth: 120 }}
          disabled={audioLoading}
        >
          {audioLoading ? <CircularProgress size={24} color="inherit" /> : (isPlaying ? "STOP" : "LISTEN")}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            if (!audioUrl) return;
            const selectedVoice = voices.find(v => v.Id === voice);
            const voiceName = selectedVoice?.Name || "voice";
            const a = document.createElement('a');
            a.href = audioUrl;
            a.download = `polly-${voiceName}.mp3`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          }}
          disabled={!audioUrl}
        >
          DOWNLOAD
        </Button>
        <Button variant="outlined" onClick={() => setInput("")}>CLEAR TEXT</Button>
      </Stack>
      {audioUrl && (
        <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} style={{ display: 'none' }} />
      )}
    </Box>
  );
}
