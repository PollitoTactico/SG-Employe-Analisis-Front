import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Container,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SignOutButton from '../auth/SignOutButton';

const Header = ({ onMenuClick }) => {
  return (
    <AppBar position="fixed" elevation={2}>
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          SG Employee Analysis
        </Typography>
        <SignOutButton />
      </Toolbar>
    </AppBar>
  );
};

export default Header;
