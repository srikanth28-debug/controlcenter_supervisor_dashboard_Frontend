import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import CssBaseline from "@mui/material/CssBaseline";
import { CircularProgress, Box } from "@mui/material";

import Sidebar from "./Sidebar";
import SignIn from "./SignIn";
import Callback from "./Callback";

import AdminConfig from "./pages/AdminConfig";
import UserManagement from "./pages/UserManagement";
import SecurityProfileManagement from "./pages/SecurityProfileManagement";
import BusinessGroupConfig from "./pages/BusinessGroupConfig";
import PersonalizedGreeting from "./pages/PersonalizedGreeting";
import Polly from "./pages/Polly";
import PostCallSurvey from "./pages/PostCallSurvey";
import Voicemails from "./pages/Voicemails";
import ITServiceDeskBusinessConfig from "./pages/ITServiceDeskBusinessConfig";
import AgentProficiencyConfiguration from "./pages/AgentProficiencyConfiguration";
import TaskTemplates from "./pages/TaskTemplates";
import ConfigsPage from "./pages/ConfigsPage";
import PromptsPage from "./pages/PromptsPage";
import AgentProficiencyProfiles from "./pages/AgentProficiencyProfiles";
import AgentProficiencyAssignment from "./pages/AgentProficiencyAssignment";

import { tabs } from "./auth";
import { AuthProvider, useAuth } from "./AuthContext";
import { filterTabsByPermissions } from "./rbac";

function AppContent() {
  const { user, loading, claims } = useAuth();
  const [userTabs, setUserTabs] = useState([]);

  // Fetch allowed tabs from backend using claims.email
  useEffect(() => {
    const fetchTabs = async () => {
      if (claims?.email) {
        const filtered = await filterTabsByPermissions(tabs, claims.email);
        setUserTabs(filtered);
      }
    };
    fetchTabs();
  }, [claims]);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
        }}
      >
        <CircularProgress size={60} sx={{ color: "white" }} />
      </Box>
    );
  }

  // If not signed in → show login
  if (!user) {
    return <SignIn />;
  }


  return (
    <Router>
      <CssBaseline />
      <Sidebar tabs={userTabs}>
        <Routes>
          <Route path="/" element={<Navigate to={userTabs[0]?.path || "/admin-config"} />} />
          <Route path="/callback" element={<Callback />} />
          <Route path="/admin-config" element={<AdminConfig />} />
          <Route path="/user-management" element={<UserManagement />} />
          <Route path="/:businessGroup/prompts" element={<PromptsPage />} />
          <Route path="/:businessGroup/configs" element={<ConfigsPage />} />
          <Route path="/security-profile-management" element={<SecurityProfileManagement />} />
          <Route path="/business-group-config" element={<Navigate to="/business-group-config/configs" replace />} />
          <Route path="/business-group-config/:section" element={<BusinessGroupConfig />} />
          <Route path="/personalized-greeting" element={<Navigate to="/personalized-greeting/english" replace />} />
          <Route path="/personalized-greeting/:lang" element={<PersonalizedGreeting />} />
          <Route path="/polly" element={<Polly />} />
          <Route path="/post-call-survey" element={<PostCallSurvey />} />
          <Route path="/voicemails" element={<Voicemails />} />
          <Route path="/it-service-desk-business-config" element={<Navigate to="/it-service-desk-business-config/configs" replace />} />
          <Route path="/it-service-desk-business-config/:section" element={<BusinessGroupConfig />} />
          <Route path="/agent-proficiency-configuration" element={<Navigate to="/agent-proficiency-configuration/agent-proficiency-assignment" replace />} />
          <Route path="/agent-proficiency-configuration/:section" element={<AgentProficiencyConfiguration />}/>
          <Route path="/agent-proficiency-configuration/agent-proficiency-profiles" element={<AgentProficiencyProfiles />} />
          <Route path="/agent-proficiency-configuration/agent-proficiency-assignment" element={<AgentProficiencyAssignment />} />
          <Route path="/ems-business-config" element={<Navigate to="/ems-business-config/configs" replace />} />
          <Route path="/ems-business-config/:section" element={<BusinessGroupConfig />} />
          <Route path="/onesource-business-config" element={<Navigate to="/onesource-business-config/configs" replace />} />
          <Route path="/onesource-business-config/:section" element={<BusinessGroupConfig />} />
          <Route path="/task-templates" element={<TaskTemplates />} />
        </Routes>
      </Sidebar>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
