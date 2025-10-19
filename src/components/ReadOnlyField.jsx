import React from "react";
import { Box, FormControl, Typography } from "@mui/material";

const ReadOnlyField = ({ label, value }) => (
  <FormControl fullWidth size="small">
    <Typography variant="caption" sx={{ fontWeight: 500, color: "#475569", mb: 0.5 }}>
      {label}
    </Typography>
    <Box
      sx={{
        border: "1px solid #cbd5e1",
        borderRadius: 1,
        px: 1.5,
        py: 1.1,
        fontSize: "0.9rem",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        fontWeight: 500,
      }}
    >
      {value || "—"}
    </Box>
  </FormControl>
);

export default ReadOnlyField;
