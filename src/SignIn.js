import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff, Close } from '@mui/icons-material';
import { useAuth } from './AuthContext';

const SignIn = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = useState(false);
  const [showConfirmSignUpDialog, setShowConfirmSignUpDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({ 
    username: '', 
    email: '', 
    phoneNumber: '',
    password: '', 
    confirmPassword: '' 
  });
  const [forgotPasswordForm, setForgotPasswordForm] = useState({ 
    username: '', 
    code: '', 
    newPassword: '', 
    confirmNewPassword: '' 
  });
  const [confirmSignUpForm, setConfirmSignUpForm] = useState({ 
    username: '', 
    code: '' 
  });

  const { signIn, signUp, confirmSignUp, forgotPassword, confirmForgotPassword, error, clearError } = useAuth();

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    clearError();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await signIn(loginForm.username, loginForm.password);
    if (!result.success) {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (signUpForm.password !== signUpForm.confirmPassword) {
      clearError();
      return;
    }
    setLoading(true);
    const result = await signUp(signUpForm.username, signUpForm.email, signUpForm.phoneNumber, signUpForm.password);
    if (result.success) {
      setConfirmSignUpForm({ ...confirmSignUpForm, username: signUpForm.username });
      setShowConfirmSignUpDialog(true);
    }
    setLoading(false);
  };

  const handleConfirmSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await confirmSignUp(confirmSignUpForm.username, confirmSignUpForm.code);
    if (result.success) {
      setShowConfirmSignUpDialog(false);
      setActiveTab(0);
      setConfirmSignUpForm({ username: '', code: '' });
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await forgotPassword(forgotPasswordForm.username);
    if (result.success) {
      setShowForgotPasswordDialog(true);
    }
    setLoading(false);
  };

  const handleConfirmForgotPassword = async (e) => {
    e.preventDefault();
    if (forgotPasswordForm.newPassword !== forgotPasswordForm.confirmNewPassword) {
      clearError();
      return;
    }
    setLoading(true);
    const result = await confirmForgotPassword(
      forgotPasswordForm.username, 
      forgotPasswordForm.code, 
      forgotPasswordForm.newPassword
    );
    if (result.success) {
      setShowForgotPasswordDialog(false);
      setForgotPasswordForm({ username: '', code: '', newPassword: '', confirmNewPassword: '' });
    }
    setLoading(false);
  };

  const handlePhoneNumberChange = (e) => {
    const input = e.target.value;
    setSignUpForm({ ...signUpForm, phoneNumber: input });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        p: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 4,
          borderRadius: 3,
          minWidth: 400,
          maxWidth: 500,
          width: '100%',
        }}
      >
        <Typography variant="h4" fontWeight={700} mb={3} align="center" color="primary">
          TECO Control Center
        </Typography>

        <Tabs value={activeTab} onChange={handleTabChange} centered sx={{ mb: 3 }}>
          <Tab label="Sign In" />
          <Tab label="Sign Up" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {activeTab === 0 && (
          <Box component="form" onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Username"
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              margin="normal"
              required
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.5 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
            <Button
              fullWidth
              variant="text"
              onClick={() => setShowForgotPasswordDialog(true)}
              sx={{ mt: 1 }}
            >
              Forgot Password?
            </Button>
          </Box>
        )}

        {activeTab === 1 && (
          <Box component="form" onSubmit={handleSignUp}>
            <TextField
              fullWidth
              label="Username"
              value={signUpForm.username}
              onChange={(e) => setSignUpForm({ ...signUpForm, username: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={signUpForm.email}
              onChange={(e) => setSignUpForm({ ...signUpForm, email: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone Number"
              value={signUpForm.phoneNumber}
              onChange={handlePhoneNumberChange}
              margin="normal"
              required
              placeholder="+1234567890"
              helperText="Enter your phone number with country code (e.g., +1234567890)"
            />
            <TextField
              fullWidth
              label="Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={signUpForm.password}
              onChange={(e) => setSignUpForm({ ...signUpForm, password: e.target.value })}
              margin="normal"
              required
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={signUpForm.confirmPassword}
              onChange={(e) => setSignUpForm({ ...signUpForm, confirmPassword: e.target.value })}
              margin="normal"
              required
              error={signUpForm.password !== signUpForm.confirmPassword && signUpForm.confirmPassword !== ''}
              helperText={
                signUpForm.password !== signUpForm.confirmPassword && signUpForm.confirmPassword !== ''
                  ? 'Passwords do not match'
                  : ''
              }
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || signUpForm.password !== signUpForm.confirmPassword}
              sx={{ mt: 3, py: 1.5 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign Up'}
            </Button>
          </Box>
        )}

        {/* Confirm Sign Up Dialog */}
        <Dialog open={showConfirmSignUpDialog} onClose={() => setShowConfirmSignUpDialog(false)}>
          <DialogTitle>Confirm Sign Up</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Please check your email for a confirmation code and enter it below.
            </Typography>
            <TextField
              fullWidth
              label="Confirmation Code"
              value={confirmSignUpForm.code}
              onChange={(e) => setConfirmSignUpForm({ ...confirmSignUpForm, code: e.target.value })}
              margin="normal"
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirmSignUpDialog(false)}>Cancel</Button>
            <Button onClick={handleConfirmSignUp} variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Confirm'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Forgot Password Dialog */}
        <Dialog 
          open={showForgotPasswordDialog} 
          onClose={() => setShowForgotPasswordDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Reset Password
            <IconButton
              onClick={() => setShowForgotPasswordDialog(false)}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Box component="form" onSubmit={handleConfirmForgotPassword}>
              <TextField
                fullWidth
                label="Username"
                value={forgotPasswordForm.username}
                onChange={(e) => setForgotPasswordForm({ ...forgotPasswordForm, username: e.target.value })}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Confirmation Code"
                value={forgotPasswordForm.code}
                onChange={(e) => setForgotPasswordForm({ ...forgotPasswordForm, code: e.target.value })}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="New Password"
                type={showNewPassword ? 'text' : 'password'}
                value={forgotPasswordForm.newPassword}
                onChange={(e) => setForgotPasswordForm({ ...forgotPasswordForm, newPassword: e.target.value })}
                margin="normal"
                required
                InputProps={{
                  endAdornment: (
                    <IconButton
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      edge="end"
                    >
                      {showNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  ),
                }}
              />
              <TextField
                fullWidth
                label="Confirm New Password"
                type={showConfirmNewPassword ? 'text' : 'password'}
                value={forgotPasswordForm.confirmNewPassword}
                onChange={(e) => setForgotPasswordForm({ ...forgotPasswordForm, confirmNewPassword: e.target.value })}
                margin="normal"
                required
                error={forgotPasswordForm.newPassword !== forgotPasswordForm.confirmNewPassword && forgotPasswordForm.confirmNewPassword !== ''}
                helperText={
                  forgotPasswordForm.newPassword !== forgotPasswordForm.confirmNewPassword && forgotPasswordForm.confirmNewPassword !== ''
                    ? 'Passwords do not match'
                    : ''
                }
                InputProps={{
                  endAdornment: (
                    <IconButton
                      onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                      edge="end"
                    >
                      {showConfirmNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  ),
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading || forgotPasswordForm.newPassword !== forgotPasswordForm.confirmNewPassword}
                sx={{ mt: 2 }}
              >
                {loading ? <CircularProgress size={24} /> : 'Reset Password'}
              </Button>
            </Box>
          </DialogContent>
        </Dialog>
      </Paper>
    </Box>
  );
};

export default SignIn; 