import React from "react";
import { Paper, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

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

export default function PostCallSurvey() {
  return (
    <DemoBox>
      <Typography variant="h4" fontWeight={700}>Post Call Survey Configuration</Typography>
      <Typography mt={2}>...Post call survey configuration content...</Typography>
    </DemoBox>
  );
}