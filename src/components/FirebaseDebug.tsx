import { useEffect, useState } from 'react';
import { ref, push, get, set } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { Box, Button, Typography, Card, CardContent } from '@mui/material';

const FirebaseDebug = () => {
  const { currentUser } = useAuth();
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  const addDebugMessage = (message: string) => {
    setDebugInfo(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testBasicWrite = async () => {
    try {
      addDebugMessage('Testing basic write...');
      const testRef = ref(database, 'test/basic');
      await set(testRef, {
        timestamp: new Date().toISOString(),
        message: 'Basic test'
      });
      addDebugMessage('✅ Basic write successful');
    } catch (error) {
      addDebugMessage(`❌ Basic write failed: ${error}`);
    }
  };

  const testUserWrite = async () => {
    if (!currentUser) {
      addDebugMessage('❌ No current user');
      return;
    }

    try {
      addDebugMessage(`Testing user write for UID: ${currentUser.uid}`);
      const userTestRef = ref(database, `test/users/${currentUser.uid}`);
      await set(userTestRef, {
        timestamp: new Date().toISOString(),
        email: currentUser.email,
        message: 'User-specific test'
      });
      addDebugMessage('✅ User write successful');
    } catch (error) {
      addDebugMessage(`❌ User write failed: ${error}`);
    }
  };

  const testTransactionWrite = async () => {
    if (!currentUser) {
      addDebugMessage('❌ No current user');
      return;
    }

    try {
      addDebugMessage('Testing transaction write...');
      const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
      const newTransaction = {
        type: 'expense',
        amount: 100,
        category: 'Test',
        description: 'Debug test transaction',
        date: new Date().toISOString().split('T')[0],
        userId: currentUser.uid,
        createdAt: new Date().toISOString()
      };
      
      await push(transactionsRef, newTransaction);
      addDebugMessage('✅ Transaction write successful');
    } catch (error) {
      addDebugMessage(`❌ Transaction write failed: ${error}`);
    }
  };

  const testRead = async () => {
    if (!currentUser) {
      addDebugMessage('❌ No current user');
      return;
    }

    try {
      addDebugMessage('Testing transaction read...');
      const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
      const snapshot = await get(transactionsRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        const count = Object.keys(data).length;
        addDebugMessage(`✅ Read successful: Found ${count} transactions`);
      } else {
        addDebugMessage('✅ Read successful: No transactions found');
      }
    } catch (error) {
      addDebugMessage(`❌ Read failed: ${error}`);
    }
  };

  useEffect(() => {
    addDebugMessage(`Current user: ${currentUser ? currentUser.email : 'Not logged in'}`);
    addDebugMessage(`User UID: ${currentUser ? currentUser.uid : 'N/A'}`);
    addDebugMessage(`Database URL: ${database.app.options.databaseURL}`);
    addDebugMessage(`Auth state: ${currentUser ? 'Authenticated' : 'Not authenticated'}`);
    
    // Check if user has a valid token
    if (currentUser) {
      currentUser.getIdToken().then(token => {
        addDebugMessage(`✅ Valid auth token exists (length: ${token.length})`);
      }).catch(error => {
        addDebugMessage(`❌ Auth token error: ${error}`);
      });
    }
  }, [currentUser]);

  return (
    <Box sx={{ p: 3, maxWidth: 800 }}>
      <Typography variant="h5" gutterBottom>
        Firebase Debug Console
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Button onClick={testBasicWrite} variant="outlined" sx={{ mr: 1, mb: 1 }}>
          Test Basic Write
        </Button>
        <Button onClick={testUserWrite} variant="outlined" sx={{ mr: 1, mb: 1 }}>
          Test User Write
        </Button>
        <Button onClick={testTransactionWrite} variant="outlined" sx={{ mr: 1, mb: 1 }}>
          Test Transaction Write
        </Button>
        <Button onClick={testRead} variant="outlined" sx={{ mr: 1, mb: 1 }}>
          Test Read
        </Button>
        <Button onClick={() => setDebugInfo([])} variant="outlined" sx={{ mr: 1, mb: 1 }}>
          Clear Log
        </Button>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Debug Log:</Typography>
          <Box sx={{ 
            fontFamily: 'monospace', 
            fontSize: '0.875rem',
            backgroundColor: '#f5f5f5',
            p: 2,
            borderRadius: 1,
            maxHeight: 400,
            overflow: 'auto'
          }}>
            {debugInfo.length === 0 ? (
              <Typography color="textSecondary">No debug messages yet...</Typography>
            ) : (
              debugInfo.map((message, index) => (
                <div key={index} style={{ marginBottom: 4 }}>
                  {message}
                </div>
              ))
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default FirebaseDebug;
