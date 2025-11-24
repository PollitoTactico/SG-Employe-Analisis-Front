import React from 'react';
import { useMsal } from '@azure/msal-react';
import { Button, Menu, MenuItem, Avatar, Divider, ListItemIcon } from '@mui/material';
import { Logout, AccountCircle } from '@mui/icons-material';

const SignOutButton = () => {
  const { instance, accounts } = useMsal();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    instance.logoutRedirect({
      postLogoutRedirectUri: '/',
    });
  };

  const userName = accounts[0]?.name || 'Usuario';
  const userEmail = accounts[0]?.username || '';

  return (
    <>
      <Button
        onClick={handleClick}
        color="inherit"
        startIcon={<Avatar sx={{ width: 32, height: 32 }}>{userName.charAt(0)}</Avatar>}
      >
        {userName}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem disabled>
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          {userEmail}
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Cerrar Sesión
        </MenuItem>
      </Menu>
    </>
  );
};

export default SignOutButton;
