# Firebase Database Rules Setup

## Problem: Data Not Saving

The most common reason for data not saving in Firebase Realtime Database is incorrect database rules.

## Solution: Update Firebase Database Rules

### Step 1: Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `finance-c50f9`
3. Go to **Realtime Database** in the left sidebar
4. Click on the **Rules** tab

### Step 2: Update the Rules
Replace the existing rules with the content from `firebase-database-rules.json` in this project:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "transactions": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "goals": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "advice": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "test": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

### Step 3: Publish the Rules
1. Click **Publish** to save the new rules
2. The changes take effect immediately

## Testing the Fix

### Method 1: Using the Debug Page
1. Run the app: `npm run dev`
2. Log in with Google
3. Navigate to `/debug` in your browser
4. Click the test buttons to verify the connection

### Method 2: Manual Testing
1. Go to the Transactions page
2. Try adding a new transaction
3. Check if it appears in the list
4. Verify in Firebase Console under **Data** tab

## Security Notes

These rules ensure that:
- Users can only read/write their own data (`$uid === auth.uid`)
- All access requires authentication (`auth != null`)
- Data is organized by user ID for security and privacy

## Common Issues

### If data still doesn't save:
1. **Check Authentication**: Make sure you're logged in
2. **Check Network**: Ensure you have internet connection
3. **Check Browser Console**: Look for error messages (F12 → Console)
4. **Clear Cache**: Hard refresh the page (Ctrl+Shift+R)

### If authentication issues:
1. Verify Google OAuth is enabled in Firebase Auth
2. Check if your domain is added to authorized domains
3. Ensure Firebase Auth is properly configured

## Default Currency Fix

The app now defaults to INR (₹) instead of USD ($). All currency displays should show the correct symbol based on your profile settings.
