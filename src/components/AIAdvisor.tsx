import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Psychology,
  TrendingUp,
  Savings,
  AttachMoney,
  LightbulbOutlined,
  Send
} from '@mui/icons-material';
import { ref, push, onValue } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency, getCurrencySymbol } from '../utils/currency';
import type { Transaction, Goal, AIAdvice } from '../types';

const AI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyCC94G16oXxUFtkuKjRN3bixszxCIQCtj4';

// Try multiple model endpoints as Google has been updating their API
const AI_ENDPOINTS = [
  'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent',
  'https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent',
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent'
];

const callGeminiAPI = async (requestBody: { contents: Array<{ parts: Array<{ text: string }> }> }): Promise<{ candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }> => {
  let lastError = null;
  
  for (const endpoint of AI_ENDPOINTS) {
    try {
      console.log(`Trying endpoint: ${endpoint}`);
      
      const response = await fetch(`${endpoint}?key=${AI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      console.log(`Response status for ${endpoint}:`, response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`Success with endpoint: ${endpoint}`);
        return data;
      } else {
        const errorText = await response.text();
        console.warn(`Failed with ${endpoint}: ${response.status} - ${errorText}`);
        lastError = new Error(`${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.warn(`Error with ${endpoint}:`, error);
      lastError = error;
    }
  }
  
  throw lastError || new Error('All endpoints failed');
};

const AIAdvisor = () => {
  const { currentUser, userProfile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [advice, setAdvice] = useState<AIAdvice[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');

  const currency = userProfile?.currency || userProfile?.settings?.currency || 'INR';

  useEffect(() => {
    if (!currentUser) return;

    // Fetch transactions
    const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
    const unsubscribeTransactions = onValue(transactionsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const transactionsList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setTransactions(transactionsList);
      }
    });

    // Fetch goals
    const goalsRef = ref(database, `goals/${currentUser.uid}`);
    const unsubscribeGoals = onValue(goalsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const goalsList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setGoals(goalsList);
      }
    });

    // Fetch saved advice
    const adviceRef = ref(database, `advice/${currentUser.uid}`);
    const unsubscribeAdvice = onValue(adviceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const adviceList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setAdvice(adviceList);
      }
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeGoals();
      unsubscribeAdvice();
    };
  }, [currentUser]);

  const generateFinancialSummary = () => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    
    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const categorySpending = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const activeGoals = goals.filter(g => !g.completed);
    const totalGoalAmount = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = activeGoals.reduce((sum, g) => sum + g.currentAmount, 0);

    return {
      monthlyIncome,
      monthlyExpenses,
      monthlyBalance: monthlyIncome - monthlyExpenses,
      categorySpending,
      activeGoals: activeGoals.length,
      totalGoalAmount,
      totalSaved,
      savingsProgress: totalGoalAmount > 0 ? (totalSaved / totalGoalAmount) * 100 : 0
    };
  };

  const testAIConnection = async () => {
    try {
      setLoading(true);
      setResponse('Testing AI connection...');
      console.log('Testing AI connection...');
      
      const testRequestBody = {
        contents: [{
          parts: [{
            text: 'Hello, please respond with "AI connection successful"'
          }]
        }]
      };

      const data = await callGeminiAPI(testRequestBody);
      console.log('Test Response Data:', data);
      const testResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received';
      setResponse(`Connection test successful: ${testResponse}`);
      
    } catch (error) {
      console.error('Test connection error:', error);
      setResponse(`Connection test error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const askAI = async (userQuestion: string) => {
    if (!userQuestion.trim()) return;

    setLoading(true);
    setResponse('');

    try {
      const financialSummary = generateFinancialSummary();
      
      const prompt = `You are a financial advisor AI. Based on the following financial data, provide helpful advice:

Current Financial Situation:
- Monthly Income: ${formatCurrency(financialSummary.monthlyIncome, currency)}
- Monthly Expenses: ${formatCurrency(financialSummary.monthlyExpenses, currency)}
- Monthly Balance: ${formatCurrency(financialSummary.monthlyBalance, currency)}
- Active Goals: ${financialSummary.activeGoals}
- Total Goal Amount: ${formatCurrency(financialSummary.totalGoalAmount, currency)}
- Total Saved: ${formatCurrency(financialSummary.totalSaved, currency)}
- Savings Progress: ${financialSummary.savingsProgress.toFixed(1)}%

Spending by Category: ${JSON.stringify(financialSummary.categorySpending, null, 2)}

User Question: ${userQuestion}

Please provide specific, actionable financial advice based on this data. Keep the response concise and practical.`;

      const requestBody = {
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      };

      console.log('Making AI API request...');
      console.log('Request body:', JSON.stringify(requestBody, null, 2));

      const data = await callGeminiAPI(requestBody);
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate advice at the moment.';
      
      setResponse(aiResponse);

      // Save advice to database
      if (currentUser) {
        const adviceData: Omit<AIAdvice, 'id'> = {
          userId: currentUser.uid,
          advice: aiResponse,
          category: 'budget',
          createdAt: new Date().toISOString()
        };

        const adviceRef = ref(database, `advice/${currentUser.uid}`);
        await push(adviceRef, adviceData);
      }

    } catch (error) {
      console.error('Error getting AI advice:', error);
      
      // More detailed error logging
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        setResponse(`Sorry, I encountered an error while generating advice: ${error.message}. Please try again later.`);
      } else {
        console.error('Unknown error:', error);
        setResponse('Sorry, I encountered an unknown error while generating advice. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getQuickAdvice = async (type: string) => {
    const questions = {
      budgeting: "How can I better manage my monthly budget based on my current spending patterns?",
      savings: "What's the best strategy to increase my savings and reach my financial goals faster?",
      spending: "Are there areas where I'm overspending and how can I cut back?",
      goals: "How should I prioritize my financial goals and allocate money towards them?"
    };

    await askAI(questions[type as keyof typeof questions]);
  };

  const financialSummary = generateFinancialSummary();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        AI Financial Advisor
      </Typography>

      {/* Financial Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Your Financial Overview
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
            <Box>
              <Typography color="textSecondary">Monthly Balance</Typography>
              <Typography variant="h6" color={financialSummary.monthlyBalance >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(financialSummary.monthlyBalance, currency)}
              </Typography>
            </Box>
            <Box>
              <Typography color="textSecondary">Active Goals</Typography>
              <Typography variant="h6">{financialSummary.activeGoals}</Typography>
            </Box>
            <Box>
              <Typography color="textSecondary">Savings Progress</Typography>
              <Typography variant="h6">{financialSummary.savingsProgress.toFixed(1)}%</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Quick Advice Buttons */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Get Quick Advice
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<Psychology />}
              onClick={testAIConnection}
              disabled={loading}
              color="secondary"
            >
              Test AI Connection
            </Button>
            <Button
              variant="outlined"
              startIcon={<AttachMoney />}
              onClick={() => getQuickAdvice('budgeting')}
              disabled={loading}
            >
              Budgeting Tips
            </Button>
            <Button
              variant="outlined"
              startIcon={<Savings />}
              onClick={() => getQuickAdvice('savings')}
              disabled={loading}
            >
              Savings Strategy
            </Button>
            <Button
              variant="outlined"
              startIcon={<TrendingUp />}
              onClick={() => getQuickAdvice('spending')}
              disabled={loading}
            >
              Spending Analysis
            </Button>
            <Button
              variant="outlined"
              startIcon={<LightbulbOutlined />}
              onClick={() => getQuickAdvice('goals')}
              disabled={loading}
            >
              Goal Planning
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Ask Custom Question */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Ask Your Financial Question
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="Ask me anything about your finances..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
            />
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <Send />}
              onClick={() => askAI(question)}
              disabled={loading || !question.trim()}
              sx={{ minWidth: 100 }}
            >
              {loading ? 'Thinking...' : 'Ask'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* AI Response */}
      {response && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <Psychology color="primary" />
              <Typography variant="h6">AI Advice</Typography>
            </Box>
            <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
              <Typography variant="body1" style={{ whiteSpace: 'pre-wrap' }}>
                {response}
              </Typography>
            </Paper>
          </CardContent>
        </Card>
      )}

      {/* Financial Insights */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Financial Insights
          </Typography>
          <List>
            {financialSummary.monthlyBalance < 0 && (
              <ListItem>
                <ListItemIcon>
                  <Alert severity="error" sx={{ p: 0, minWidth: 'auto' }}>
                    ⚠️
                  </Alert>
                </ListItemIcon>
                <ListItemText
                  primary="Negative Monthly Balance"
                  secondary="Your expenses exceed your income this month. Consider reviewing your spending."
                />
              </ListItem>
            )}
            
            {financialSummary.savingsProgress < 25 && financialSummary.activeGoals > 0 && (
              <ListItem>
                <ListItemIcon>
                  <LightbulbOutlined color="warning" />
                </ListItemIcon>
                <ListItemText
                  primary="Low Savings Progress"
                  secondary="You're making good progress on your goals, but you might consider increasing your savings rate."
                />
              </ListItem>
            )}

            {financialSummary.monthlyBalance > 500 && (
              <ListItem>
                <ListItemIcon>
                  <TrendingUp color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Strong Financial Position"
                  secondary="Great job! You have a healthy monthly surplus. Consider investing or increasing your goal contributions."
                />
              </ListItem>
            )}

            {Object.keys(financialSummary.categorySpending).length === 0 && (
              <ListItem>
                <ListItemIcon>
                  <LightbulbOutlined color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="Start Tracking Expenses"
                  secondary="Add some transactions to get personalized insights about your spending patterns."
                />
              </ListItem>
            )}
          </List>
        </CardContent>
      </Card>

      {/* Previous Advice */}
      {advice.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Previous Advice
            </Typography>
            <List>
              {advice.slice(0, 3).map((item) => (
                <ListItem key={item.id} divider>
                  <ListItemIcon>
                    <Psychology color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>
                        {item.advice.length > 200 ? `${item.advice.substring(0, 200)}...` : item.advice}
                      </Typography>
                    }
                    secondary={new Date(item.createdAt).toLocaleDateString()}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default AIAdvisor;
