import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Fab
} from '@mui/material';
import {
  Add,
  AttachMoney,
  ShoppingCart,
  Delete,
  Edit,
  FilterList
} from '@mui/icons-material';
import { ref, push, onValue, remove, update } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import type { Transaction } from '../types';

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'],
  expense: ['Food', 'Transportation', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Other Expense']
};

const Transactions = () => {
  const { currentUser } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (!currentUser) return;

    const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
    const unsubscribe = onValue(transactionsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const transactionsList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setTransactions(transactionsList);
      } else {
        setTransactions([]);
      }
    });

    return unsubscribe;
  }, [currentUser]);

  const handleSubmit = async () => {
    if (!currentUser || !formData.amount || !formData.category || !formData.description) {
      console.warn('Missing required fields or user not authenticated');
      return;
    }

    console.log('Attempting to save transaction:', { currentUser: currentUser.uid, formData });

    const transactionData = {
      ...formData,
      amount: parseFloat(formData.amount),
      userId: currentUser.uid,
      createdAt: new Date().toISOString()
    };

    try {
      if (editingTransaction) {
        // Update existing transaction
        console.log('Updating transaction:', editingTransaction.id);
        const transactionRef = ref(database, `transactions/${currentUser.uid}/${editingTransaction.id}`);
        await update(transactionRef, transactionData);
        console.log('✅ Transaction updated successfully');
      } else {
        // Add new transaction
        console.log('Adding new transaction to path:', `transactions/${currentUser.uid}`);
        const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
        const result = await push(transactionsRef, transactionData);
        console.log('✅ Transaction added successfully with ID:', result.key);
      }

      handleCloseDialog();
    } catch (error) {
      console.error('❌ Error saving transaction:', error);
      
      // More detailed error logging
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error code:', (error as unknown as { code?: string }).code);
        console.error('Error details:', (error as unknown as { details?: unknown }).details);
      }
      
      // Show user-friendly error (you might want to add a state for this)
      alert(`Failed to save transaction: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleDelete = async (transactionId: string) => {
    if (!currentUser) return;

    try {
      const transactionRef = ref(database, `transactions/${currentUser.uid}/${transactionId}`);
      await remove(transactionRef);
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      date: transaction.date
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTransaction(null);
    setFormData({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const filteredTransactions = transactions.filter(transaction => {
    if (filterType !== 'all' && transaction.type !== filterType) return false;
    if (filterCategory !== 'all' && transaction.category !== filterCategory) return false;
    return true;
  });

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Transactions
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setIsDialogOpen(true)}
        >
          Add Transaction
        </Button>
      </Box>

      {/* Summary Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2, mb: 3 }}>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Total Income
            </Typography>
            <Typography variant="h5" color="success.main">
              +${totalIncome.toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Total Expenses
            </Typography>
            <Typography variant="h5" color="error.main">
              -${totalExpenses.toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography color="textSecondary" gutterBottom>
              Net Balance
            </Typography>
            <Typography variant="h5" color={totalIncome - totalExpenses >= 0 ? 'success.main' : 'error.main'}>
              ${(totalIncome - totalExpenses).toFixed(2)}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
            <FilterList />
            <Typography variant="body2">Filter by:</Typography>
            <TextField
              select
              size="small"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="income">Income</MenuItem>
              <MenuItem value="expense">Expense</MenuItem>
            </TextField>
            <TextField
              select
              size="small"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="all">All Categories</MenuItem>
              {[...CATEGORIES.income, ...CATEGORIES.expense].map(category => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Transactions ({filteredTransactions.length})
          </Typography>
          <List>
            {filteredTransactions.map((transaction) => (
              <ListItem key={transaction.id} divider>
                <ListItemIcon>
                  {transaction.type === 'income' ? (
                    <AttachMoney color="success" />
                  ) : (
                    <ShoppingCart color="error" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body1">
                        {transaction.description}
                      </Typography>
                      <Chip
                        label={transaction.category}
                        size="small"
                        color={transaction.type === 'income' ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Box>
                  }
                  secondary={new Date(transaction.date).toLocaleDateString()}
                />
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography
                    variant="h6"
                    color={transaction.type === 'income' ? 'success.main' : 'error.main'}
                  >
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </Typography>
                  <IconButton size="small" onClick={() => handleEdit(transaction)}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDelete(transaction.id)}>
                    <Delete />
                  </IconButton>
                </Box>
              </ListItem>
            ))}
            {filteredTransactions.length === 0 && (
              <Box textAlign="center" py={4}>
                <Typography color="textSecondary">
                  No transactions found. Add your first transaction to get started!
                </Typography>
              </Box>
            )}
          </List>
        </CardContent>
      </Card>

      {/* Add/Edit Transaction Dialog */}
      <Dialog open={isDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              select
              label="Type"
              value={formData.type}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  type: e.target.value as 'income' | 'expense',
                  category: '' // Reset category when type changes
                });
              }}
              fullWidth
            >
              <MenuItem value="income">Income</MenuItem>
              <MenuItem value="expense">Expense</MenuItem>
            </TextField>

            <TextField
              type="number"
              label="Amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              fullWidth
              InputProps={{
                startAdornment: <Typography>$</Typography>
              }}
            />

            <TextField
              select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              fullWidth
            >
              {CATEGORIES[formData.type].map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />

            <TextField
              type="date"
              label="Date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingTransaction ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => setIsDialogOpen(true)}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Transactions;
