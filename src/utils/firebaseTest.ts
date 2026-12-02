import { ref, set, get } from 'firebase/database';
import { database } from '../config/firebase';

export const testFirebaseConnection = async () => {
  try {
    // Test write
    const testRef = ref(database, 'test/connection');
    await set(testRef, {
      timestamp: new Date().toISOString(),
      message: 'Test connection successful'
    });
    
    // Test read
    const snapshot = await get(testRef);
    if (snapshot.exists()) {
      console.log('Firebase connection test successful:', snapshot.val());
      return true;
    } else {
      console.error('Firebase read test failed');
      return false;
    }
  } catch (error) {
    console.error('Firebase connection test failed:', error);
    return false;
  }
};
