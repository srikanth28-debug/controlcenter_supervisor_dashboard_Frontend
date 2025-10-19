import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import { styled } from "@mui/material/styles";
import RoleDebugger from "../components/RoleDebugger";
import DevUserSwitcher from "../components/DevUserSwitcher";
import { useAuth } from "../AuthContext";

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
  justifyContent: "center",
}));

export default function AdminConfig() {
  const { user, setDevUser } = useAuth();
  
  return (
    <Box>
      <DemoBox>
        <Typography variant="h4" fontWeight={700}>Admin Configuration</Typography>
        <Typography mt={2}>...Admin configuration content...</Typography>
      </DemoBox>
      <DevUserSwitcher 
        currentUser={user?.username} 
        onUserChange={setDevUser}
      />
      <RoleDebugger />
    </Box>
  );
}