import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  AccountBalance,
  TrendingUp,
  TrendingDown,
  Savings,
  Add,
  AttachMoney,
  ShoppingCart
} from '@mui/icons-material';
import { ref, onValue, query, orderByChild, limitToLast } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/currency';
import type { Transaction, Goal } from '../types';

const Dashboard = () => {
  const { currentUser, userProfile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [monthlyBudget] = useState(50000); // Default budget in rupees

  const currency = userProfile?.currency || userProfile?.settings?.currency || 'INR';

  useEffect(() => {
    if (!currentUser) return;

    // Fetch recent transactions
    const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
    const recentTransactionsQuery = query(
      transactionsRef,
      orderByChild('createdAt'),
      limitToLast(10)
    );

    const unsubscribeTransactions = onValue(recentTransactionsQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const transactionsList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).reverse();
        setTransactions(transactionsList);

        // Calculate totals for current month
        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthlyTransactions = transactionsList.filter(t => 
          t.date.startsWith(currentMonth)
        );
        
        const income = monthlyTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = monthlyTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        setTotalIncome(income);
        setTotalExpenses(expenses);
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
        setGoals(goalsList.filter(g => !g.completed));
      }
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeGoals();
    };
  }, [currentUser]);

  const balance = totalIncome - totalExpenses;
  const budgetUsed = (totalExpenses / monthlyBudget) * 100;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Summary Cards */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 2 }}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Monthly Income
                  </Typography>
                  <Typography variant="h5">
                    {formatCurrency(totalIncome, currency)}
                  </Typography>
                </Box>
                <TrendingUp color="success" fontSize="large" />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Monthly Expenses
                  </Typography>
                  <Typography variant="h5">
                    {formatCurrency(totalExpenses, currency)}
                  </Typography>
                </Box>
                <TrendingDown color="error" fontSize="large" />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Balance
                  </Typography>
                  <Typography variant="h5" color={balance >= 0 ? 'success.main' : 'error.main'}>
                    {formatCurrency(balance, currency)}
                  </Typography>
                </Box>
                <AccountBalance color={balance >= 0 ? 'success' : 'error'} fontSize="large" />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active Goals
                  </Typography>
                  <Typography variant="h5">
                    {goals.length}
                  </Typography>
                </Box>
                <Savings color="primary" fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Budget Progress and Goals */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Budget
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">
                    {formatCurrency(totalExpenses, currency)} / {formatCurrency(monthlyBudget, currency)}
                  </Typography>
                  <Chip
                    label={`${budgetUsed.toFixed(1)}%`}
                    color={budgetUsed > 100 ? 'error' : budgetUsed > 80 ? 'warning' : 'success'}
                    size="small"
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(budgetUsed, 100)}
                  color={budgetUsed > 100 ? 'error' : budgetUsed > 80 ? 'warning' : 'success'}
                  sx={{ height: 10, borderRadius: 5 }}
                />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Active Goals
                </Typography>
                <Button size="small" startIcon={<Add />}>
                  Add Goal
                </Button>
              </Box>
              <List dense>
                {goals.slice(0, 3).map((goal) => {
                  const progress = (goal.currentAmount / goal.targetAmount) * 100;
                  return (
                    <ListItem key={goal.id} sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Savings />
                      </ListItemIcon>
                      <ListItemText
                        primary={goal.title}
                        secondary={
                          <Box>
                            <Typography variant="caption">
                              {formatCurrency(goal.currentAmount, currency)} / {formatCurrency(goal.targetAmount, currency)}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(progress, 100)}
                              sx={{ mt: 0.5 }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                  );
                })}
                {goals.length === 0 && (
                  <Typography color="textSecondary" align="center">
                    No active goals. Start by setting your first financial goal!
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Box>

        {/* Recent Transactions */}
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Recent Transactions
              </Typography>
              <Button size="small" startIcon={<Add />}>
                Add Transaction
              </Button>
            </Box>
            <List>
              {transactions.slice(0, 5).map((transaction) => (
                <ListItem key={transaction.id} sx={{ px: 0 }}>
                  <ListItemIcon>
                    {transaction.type === 'income' ? (
                      <AttachMoney color="success" />
                    ) : (
                      <ShoppingCart color="error" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={transaction.description}
                    secondary={`${transaction.category} • ${new Date(transaction.date).toLocaleDateString()}`}
                  />
                  <Typography
                    variant="body2"
                    color={transaction.type === 'income' ? 'success.main' : 'error.main'}
                    fontWeight="bold"
                  >
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
                  </Typography>
                </ListItem>
              ))}
              {transactions.length === 0 && (
                <Typography color="textSecondary" align="center">
                  No transactions yet. Start by adding your first transaction!
                </Typography>
              )}
            </List>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;
