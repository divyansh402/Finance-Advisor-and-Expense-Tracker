import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Avatar,
  IconButton,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  MenuItem,
  Alert
} from '@mui/material';
import {
  Edit,
  Save,
  Cancel,
  CameraAlt,
  Person,
  AccountBalance,
  Notifications,
  Palette
} from '@mui/icons-material';
import { ref, update } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { currentUser, userProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    monthlyIncome: '',
    currency: 'INR',
    notifications: true,
    theme: 'light'
  });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || '',
        bio: userProfile.bio || '',
        monthlyIncome: userProfile.monthlyIncome?.toString() || '',
        currency: userProfile.currency || userProfile.settings?.currency || 'INR',
        notifications: userProfile.settings?.notifications ?? true,
        theme: userProfile.settings?.theme || 'light'
      });
    }
  }, [userProfile]);

  const handleSave = async () => {
    if (!currentUser) return;

    try {
      const updatedProfile = {
        ...userProfile,
        displayName: formData.displayName,
        bio: formData.bio,
        monthlyIncome: parseFloat(formData.monthlyIncome) || 0,
        settings: {
          currency: formData.currency,
          notifications: formData.notifications,
          theme: formData.theme
        }
      };

      const userRef = ref(database, `users/${currentUser.uid}`);
      await update(userRef, updatedProfile);
      
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to update profile. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleCancel = () => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || '',
        bio: userProfile.bio || '',
        monthlyIncome: userProfile.monthlyIncome?.toString() || '',
        currency: userProfile.currency || userProfile.settings?.currency || 'INR',
        notifications: userProfile.settings?.notifications ?? true,
        theme: userProfile.settings?.theme || 'light'
      });
    }
    setIsEditing(false);
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>
        Profile Settings
      </Typography>

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Profile Header */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" alignItems="center" gap={3} mb={3}>
            <Box position="relative">
              <Avatar
                src={currentUser?.photoURL || ''}
                sx={{ 
                  width: 80, 
                  height: 80,
                  border: '4px solid',
                  borderColor: 'primary.light'
                }}
              >
                {formData.displayName?.[0]?.toUpperCase()}
              </Avatar>
              <IconButton
                size="small"
                sx={{
                  position: 'absolute',
                  bottom: -5,
                  right: -5,
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': { bgcolor: 'primary.dark' }
                }}
              >
                <CameraAlt fontSize="small" />
              </IconButton>
            </Box>
            
            <Box flex={1}>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                {formData.displayName || 'User'}
              </Typography>
              <Typography color="textSecondary" gutterBottom>
                {currentUser?.email}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Member since {new Date(userProfile?.createdAt || '').toLocaleDateString()}
              </Typography>
            </Box>

            <Button
              variant={isEditing ? "outlined" : "contained"}
              startIcon={isEditing ? <Cancel /> : <Edit />}
              onClick={isEditing ? handleCancel : () => setIsEditing(true)}
              sx={{ borderRadius: 2 }}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </Box>

          {formData.bio && !isEditing && (
            <Paper sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="body1">
                {formData.bio}
              </Typography>
            </Paper>
          )}
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Person color="primary" />
            <Typography variant="h6" fontWeight={600}>
              Personal Information
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gap: 3 }}>
            <TextField
              label="Display Name"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              disabled={!isEditing}
              fullWidth
              variant="outlined"
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />

            <TextField
              label="Bio"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              disabled={!isEditing}
              fullWidth
              multiline
              rows={3}
              placeholder="Tell us about yourself..."
              variant="outlined"
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Financial Information */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <AccountBalance color="primary" />
            <Typography variant="h6" fontWeight={600}>
              Financial Information
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gap: 3 }}>
            <TextField
              label="Monthly Income"
              type="number"
              value={formData.monthlyIncome}
              onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
              disabled={!isEditing}
              fullWidth
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
              }}
              variant="outlined"
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />

            <TextField
              select
              label="Preferred Currency"
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              disabled={!isEditing}
              fullWidth
              variant="outlined"
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            >
              <MenuItem value="INR">Indian Rupee (₹)</MenuItem>
              <MenuItem value="USD">US Dollar ($)</MenuItem>
              <MenuItem value="EUR">Euro (€)</MenuItem>
              <MenuItem value="GBP">British Pound (£)</MenuItem>
            </TextField>
          </Box>
        </CardContent>
      </Card>

      {/* App Preferences */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Palette color="primary" />
            <Typography variant="h6" fontWeight={600}>
              App Preferences
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gap: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.notifications}
                  onChange={(e) => setFormData({ ...formData, notifications: e.target.checked })}
                  disabled={!isEditing}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications fontSize="small" />
                  <Typography>Push Notifications</Typography>
                </Box>
              }
            />

            <TextField
              select
              label="Theme"
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
              disabled={!isEditing}
              fullWidth
              variant="outlined"
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            >
              <MenuItem value="light">Light</MenuItem>
              <MenuItem value="dark">Dark</MenuItem>
              <MenuItem value="auto">Auto</MenuItem>
            </TextField>
          </Box>
        </CardContent>
      </Card>

      {/* Save Button */}
      {isEditing && (
        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            variant="contained"
            size="large"
            startIcon={<Save />}
            onClick={handleSave}
            sx={{ 
              borderRadius: 3,
              px: 4,
              py: 1.5,
              textTransform: 'none',
              fontSize: '1.1rem'
            }}
          >
            Save Changes
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default Profile;
