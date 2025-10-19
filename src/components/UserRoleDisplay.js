import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { getUserRole } from '../rbac';

const UserRoleDisplay = ({ username, compact = false }) => {
  if (!username) {
    return null;
  }

  const { team, accessLevel } = getUserRole(username);

  if (compact) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
        <Chip 
          label={accessLevel} 
          size="small" 
          color="primary" 
          variant="outlined"
        />
        <Typography variant="caption" color="text.secondary">
          {team}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1, borderRadius: 1, bgcolor: 'background.paper', mb: 1 }}>
      <Typography variant="body2" fontWeight={600} gutterBottom>
        {username}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <Chip 
          label={accessLevel} 
          size="small" 
          color="primary"
        />
        <Typography variant="caption" color="text.secondary">
          {team}
        </Typography>
      </Box>
    </Box>
  );
};

export default UserRoleDisplay; 