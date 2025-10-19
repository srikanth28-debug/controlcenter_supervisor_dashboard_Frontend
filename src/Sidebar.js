import React, { useState } from "react";
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, IconButton, Toolbar, AppBar, Typography, Box, Avatar, Menu, MenuItem } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import UserRoleDisplay from "./components/UserRoleDisplay";

const drawerWidth = 240;

function Sidebar({ tabs, children }) {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await signOut();
    handleClose();
  };

  const isSelected = (tabPath) => {
    if (["/business-group-config","/agent-proficiency-configuration", "/it-service-desk-business-config", "/ems-business-config", "/onesource-business-config"].includes(tabPath)) {
      return location.pathname.startsWith(tabPath);
    }
    return location.pathname === tabPath;
  };

  const renderTabItem = (tab) => {
    const hasChildren = Array.isArray(tab.children) && tab.children.length > 0;
    const selectedParent = ["/business-group-config","/agent-proficiency-configuration", "/it-service-desk-business-config", "/ems-business-config", "/onesource-business-config"].includes(tab.path) && location.pathname.startsWith(tab.path);
    return (
      <>
        <ListItemButton
          key={tab.label}
          selected={isSelected(tab.path)}
          onClick={() => navigate(tab.path)}
          sx={{
            borderRadius: 2,
            my: 0.5,
            mx: 1,
            transition: "background 0.2s",
            "&.Mui-selected": { background: "rgba(255,255,255,0.15)" },
          }}
        >
          <ListItemIcon sx={{ color: "#fff" }}>{tab.icon}</ListItemIcon>
          {open && <ListItemText primary={tab.label} />}
        </ListItemButton>
        {open && hasChildren && selectedParent && (
          <List sx={{ pl: 6 }}>
            {tab.children.map((child) => (
              <ListItemButton
                key={child.label}
                selected={location.pathname === child.path}
                onClick={() => {
                  console.log("Navigating to:", child.path);
                  navigate(child.path)
                }}
                sx={{
                  borderRadius: 2,
                  my: 0.25,
                  mx: 1,
                  transition: "background 0.2s",
                  "&.Mui-selected": { background: "rgba(255,255,255,0.15)" },
                }}
              >
                {open && <ListItemText primary={child.label} />}
              </ListItemButton>
            ))}
          </List>
        )}
      </>
    );
  };

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: 1300, transition: "width 0.3s" }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setOpen(!open)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: 1 }}>
            TECO & PGS Control Center
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <UserRoleDisplay username={user?.username} compact={true} />
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleMenu}
              color="inherit"
            >
              <AccountCircleIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        open={open}
        sx={{
          width: open ? drawerWidth : 64,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: open ? drawerWidth : 64,
            boxSizing: "border-box",
            transition: "width 0.3s",
            background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
            color: "#fff",
          },
        }}
      >
        <Toolbar />
        {open && (
          <Box sx={{ p: 2 }}>
            <UserRoleDisplay username={user?.username} />
          </Box>
        )}
        <List>
          {tabs.map((tab) => (
            <React.Fragment key={tab.label}>{renderTabItem(tab)}</React.Fragment>
          ))}
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, minHeight: "100vh", background: "#f5f7fa" }}>
        {children}
      </Box>
    </Box>
  );
}

export default Sidebar;