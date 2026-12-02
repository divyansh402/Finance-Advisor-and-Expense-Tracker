import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Divider,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Palette as PaletteIcon,
  CurrencyExchange as CurrencyIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  CloudDownload as DownloadIcon,
  Delete as DeleteIcon,
  FileDownload as ExportIcon,
  FileUpload as ImportIcon,
  Info as InfoIcon,
  GetApp as InstallIcon,
  Computer as DesktopIcon,
  PhoneAndroid as MobileIcon
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { useThemeMode } from '../hooks/useThemeMode';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const Settings: React.FC = () => {
  const { userProfile, updateProfile } = useAuth();
  const { themeMode, setThemeMode } = useThemeMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // State for various settings
  const [currency, setCurrency] = useState(userProfile?.currency || 'INR');
  const [notifications, setNotifications] = useState(true);
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [deleteDialog, setDeleteDialog] = useState(false);
  
  // PWA Install state
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isInWebApp = (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone || isInWebApp);

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setAlertMessage('App installed successfully!');
        setShowAlert(true);
        setIsInstallable(false);
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDownloadApp = () => {
    // For browsers that don't support PWA install prompt
    if (!isInstallable && !isInstalled) {
      const userAgent = navigator.userAgent.toLowerCase();
      let instructions = '';
      
      if (userAgent.includes('chrome')) {
        instructions = 'Chrome: Click the three dots menu → "Install Finance Tracker"';
      } else if (userAgent.includes('firefox')) {
        instructions = 'Firefox: This app can be added to your home screen from the browser menu';
      } else if (userAgent.includes('safari')) {
        instructions = 'Safari: Tap the share button → "Add to Home Screen"';
      } else if (userAgent.includes('edge')) {
        instructions = 'Edge: Click the three dots menu → "Apps" → "Install this site as an app"';
      } else {
        instructions = 'Look for "Install" or "Add to Home Screen" option in your browser menu';
      }
      
      setAlertMessage(`Installation Instructions: ${instructions}`);
      setShowAlert(true);
    }
  };

  const handleThemeChange = (event: any) => {
    const newTheme = event.target.value as 'light' | 'dark' | 'auto';
    setThemeMode(newTheme);
    setAlertMessage(`Theme changed to ${newTheme} mode`);
    setShowAlert(true);
  };

  const handleCurrencyChange = async (event: any) => {
    const newCurrency = event.target.value;
    setCurrency(newCurrency);
    
    if (userProfile) {
      await updateProfile({ ...userProfile, currency: newCurrency });
      setAlertMessage(`Currency changed to ${newCurrency}`);
      setShowAlert(true);
    }
  };

  const handleNotificationsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNotifications(event.target.checked);
    setAlertMessage(`Notifications ${event.target.checked ? 'enabled' : 'disabled'}`);
    setShowAlert(true);
  };

  const handleBiometricChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setBiometricAuth(event.target.checked);
    setAlertMessage(`Biometric authentication ${event.target.checked ? 'enabled' : 'disabled'}`);
    setShowAlert(true);
  };

  const handleExportData = () => {
    // Export user data as JSON
    const userData = {
      profile: userProfile,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    setAlertMessage('Data exported successfully!');
    setShowAlert(true);
  };

  const handleDeleteAccount = async () => {
    setDeleteDialog(false);
    setAlertMessage('Account deletion feature will be available soon');
    setShowAlert(true);
  };

  const getInstallIcon = () => {
    if (isInstalled) {
      return <Chip icon={<InstallIcon />} label="Installed" color="success" variant="outlined" />;
    }
    return isMobile ? <MobileIcon /> : <DesktopIcon />;
  };

  const getInstallText = () => {
    if (isInstalled) {
      return 'App is installed';
    }
    return isMobile ? 'Install Mobile App' : 'Install Desktop App';
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
        Settings
      </Typography>

      {/* App Installation Section */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DownloadIcon color="primary" />
          Download Application
        </Typography>
        
        <List>
          <ListItem>
            <ListItemIcon>
              {getInstallIcon()}
            </ListItemIcon>
            <ListItemText
              primary={getInstallText()}
              secondary={
                isInstalled
                  ? 'Finance Tracker is installed and ready to use offline'
                  : 'Install this app for a better experience with offline support'
              }
            />
            <ListItemSecondaryAction>
              {!isInstalled && (
                <Button
                  variant="contained"
                  onClick={isInstallable ? handleInstallApp : handleDownloadApp}
                  size="small"
                >
                  {isInstallable ? 'Install Now' : 'Install Guide'}
                </Button>
              )}
            </ListItemSecondaryAction>
          </ListItem>
        </List>

        {!isInstalled && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <strong>Installation Benefits:</strong>
            <br />
            • Works offline • Faster loading • Native app experience • Push notifications
          </Alert>
        )}
      </Paper>

      {/* Appearance Settings */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PaletteIcon color="primary" />
          Appearance
        </Typography>
        
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Theme</InputLabel>
          <Select
            value={themeMode}
            label="Theme"
            onChange={handleThemeChange}
          >
            <MenuItem value="light">Light</MenuItem>
            <MenuItem value="dark">Dark</MenuItem>
            <MenuItem value="auto">Auto (System)</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel>Currency</InputLabel>
          <Select
            value={currency}
            label="Currency"
            onChange={handleCurrencyChange}
          >
            <MenuItem value="INR">₹ Indian Rupee (INR)</MenuItem>
            <MenuItem value="USD">$ US Dollar (USD)</MenuItem>
            <MenuItem value="EUR">€ Euro (EUR)</MenuItem>
            <MenuItem value="GBP">£ British Pound (GBP)</MenuItem>
            <MenuItem value="JPY">¥ Japanese Yen (JPY)</MenuItem>
            <MenuItem value="CAD">C$ Canadian Dollar (CAD)</MenuItem>
            <MenuItem value="AUD">A$ Australian Dollar (AUD)</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Notifications Settings */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationsIcon color="primary" />
          Notifications
        </Typography>
        
        <FormControlLabel
          control={
            <Switch
              checked={notifications}
              onChange={handleNotificationsChange}
            />
          }
          label="Enable push notifications"
        />
      </Paper>

      {/* Security Settings */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SecurityIcon color="primary" />
          Security
        </Typography>
        
        <FormControlLabel
          control={
            <Switch
              checked={biometricAuth}
              onChange={handleBiometricChange}
            />
          }
          label="Enable biometric authentication"
        />
      </Paper>

      {/* Data Management */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Data Management
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={handleExportData}
          >
            Export Data
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<ImportIcon />}
            disabled
          >
            Import Data
          </Button>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialog(true)}
          fullWidth
        >
          Delete Account
        </Button>
      </Paper>

      {/* App Information */}
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InfoIcon color="primary" />
          App Information
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Finance Advisor & Expense Tracker
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Version: 1.0.0
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Built with React, TypeScript, and Firebase
        </Typography>
      </Paper>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete your account? This action cannot be undone and will permanently remove all your data.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteAccount} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={4000}
        onClose={() => setShowAlert(false)}
      >
        <Alert onClose={() => setShowAlert(false)} severity="success">
          {alertMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;
