import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Divider
} from '@mui/material';
import { 
  USER_MAPPINGS, 
  TEAMS, 
  ACCESS_LEVELS, 
  FEATURES,
  getUserRole, 
  getUserPermissions,
  hasPermission
} from '../rbac';

const RoleDebugger = () => {
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedFeature, setSelectedFeature] = useState('');

  const users = Object.keys(USER_MAPPINGS);
  const features = Object.values(FEATURES);

  return (
    <Paper sx={{ p: 3, m: 2 }}>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        RBAC System Debug Panel
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        This panel shows the current role-based access control configuration
      </Typography>
      
      <Divider sx={{ my: 2 }} />

      {/* User Permission Tester */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>Permission Tester</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel>User</InputLabel>
            <Select
              value={selectedUser}
              label="User"
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              {users.map(user => (
                <MenuItem key={user} value={user}>{user}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Feature</InputLabel>
            <Select
              value={selectedFeature}
              label="Feature"
              onChange={(e) => setSelectedFeature(e.target.value)}
            >
              {features.map(feature => (
                <MenuItem key={feature} value={feature}>{feature}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {selectedUser && selectedFeature && (
            <Chip
              label={hasPermission(selectedUser, selectedFeature) ? 'ALLOWED' : 'DENIED'}
              color={hasPermission(selectedUser, selectedFeature) ? 'success' : 'error'}
            />
          )}
        </Box>
        
        {selectedUser && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              {selectedUser}'s Role: {getUserRole(selectedUser).team} - {getUserRole(selectedUser).accessLevel}
            </Typography>
            <Typography variant="body2">
              Permissions: {getUserPermissions(selectedUser).join(', ')}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* All Users Table */}
      <Typography variant="h6" gutterBottom>All Users & Permissions</Typography>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Username</strong></TableCell>
              <TableCell><strong>Team</strong></TableCell>
              <TableCell><strong>Access Level</strong></TableCell>
              <TableCell><strong>Permissions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map(username => {
              const { team, accessLevel } = getUserRole(username);
              const permissions = getUserPermissions(username);
              
              return (
                <TableRow key={username}>
                  <TableCell>{username}</TableCell>
                  <TableCell>
                    <Chip label={team} size="small" color="info" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={accessLevel} 
                      size="small" 
                      color={
                        accessLevel === ACCESS_LEVELS.ADMIN ? 'error' :
                        accessLevel === ACCESS_LEVELS.MANAGER ? 'warning' : 'success'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {permissions.map(permission => (
                        <Chip 
                          key={permission} 
                          label={permission} 
                          size="small" 
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default RoleDebugger; 