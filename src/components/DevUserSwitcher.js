import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Alert,
  Divider
} from '@mui/material';
import { USER_MAPPINGS, getUserRole } from '../rbac';

const DevUserSwitcher = ({ currentUser, onUserChange }) => {
  const [selectedUser, setSelectedUser] = useState('');
  
  const testUsers = Object.keys(USER_MAPPINGS);
  
  const handleSwitch = () => {
    if (selectedUser && onUserChange) {
      onUserChange(selectedUser);
    }
  };

  // Only show in development mode
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <Paper sx={{ p: 3, m: 2, bgcolor: '#fff3e0', border: '2px dashed #ff9800' }}>
      <Typography variant="h6" color="warning.main" fontWeight={600} gutterBottom>
        🚀 Development Mode - User Switcher
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Switch between different test users to test the RBAC system. This panel only appears in development mode.
      </Typography>
      
      <Divider sx={{ my: 2 }} />
      
      <Alert severity="info" sx={{ mb: 2 }}>
        <strong>Current User:</strong> {currentUser || 'None'} - {getUserRole(currentUser).team} - {getUserRole(currentUser).accessLevel}
      </Alert>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Test User</InputLabel>
          <Select
            value={selectedUser}
            label="Test User"
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            {testUsers.map(user => {
              const role = getUserRole(user);
              return (
                <MenuItem key={user} value={user}>
                  {user} ({role.team} - {role.accessLevel})
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
        
        <Button
          variant="contained"
          onClick={handleSwitch}
          disabled={!selectedUser}
        >
          Switch User
        </Button>
      </Box>
      
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
        Note: This is for testing only. In production, user roles come from authentication.
      </Typography>
    </Paper>
  );
};

export default DevUserSwitcher; 