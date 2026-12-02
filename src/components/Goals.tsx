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
  LinearProgress,
  IconButton,
  Chip,
  Fab
} from '@mui/material';
import {
  Add,
  Savings,
  Edit,
  Delete,
  CheckCircle,
  AttachMoney
} from '@mui/icons-material';
import { ref, push, onValue, remove, update } from 'firebase/database';
import { database } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency, getCurrencySymbol } from '../utils/currency';
import type { Goal } from '../types';

const Goals = () => {
  const { currentUser, userProfile } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isContributeDialogOpen, setIsContributeDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [contributionAmount, setContributionAmount] = useState('');

  const currency = userProfile?.currency || userProfile?.settings?.currency || 'INR';

  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    deadline: '',
    description: ''
  });

  useEffect(() => {
    if (!currentUser) return;

    const goalsRef = ref(database, `goals/${currentUser.uid}`);
    const unsubscribe = onValue(goalsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const goalsList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        setGoals(goalsList);
      } else {
        setGoals([]);
      }
    });

    return unsubscribe;
  }, [currentUser]);

  const handleSubmit = async () => {
    if (!currentUser || !formData.title || !formData.targetAmount || !formData.deadline) {
      return;
    }

    const goalData = {
      ...formData,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: editingGoal?.currentAmount || 0,
      userId: currentUser.uid,
      createdAt: editingGoal?.createdAt || new Date().toISOString(),
      completed: false
    };

    try {
      if (editingGoal) {
        const goalRef = ref(database, `goals/${currentUser.uid}/${editingGoal.id}`);
        await update(goalRef, goalData);
      } else {
        const goalsRef = ref(database, `goals/${currentUser.uid}`);
        await push(goalsRef, goalData);
      }

      handleCloseDialog();
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const handleContribute = async () => {
    if (!currentUser || !selectedGoal || !contributionAmount) return;

    const newAmount = selectedGoal.currentAmount + parseFloat(contributionAmount);
    const isCompleted = newAmount >= selectedGoal.targetAmount;

    try {
      const goalRef = ref(database, `goals/${currentUser.uid}/${selectedGoal.id}`);
      await update(goalRef, {
        currentAmount: newAmount,
        completed: isCompleted
      });

      // Also add this as a transaction
      const transactionData = {
        type: 'expense',
        amount: parseFloat(contributionAmount),
        category: 'Savings',
        description: `Contribution to goal: ${selectedGoal.title}`,
        date: new Date().toISOString().split('T')[0],
        userId: currentUser.uid,
        createdAt: new Date().toISOString()
      };

      const transactionsRef = ref(database, `transactions/${currentUser.uid}`);
      await push(transactionsRef, transactionData);

      setIsContributeDialogOpen(false);
      setSelectedGoal(null);
      setContributionAmount('');
    } catch (error) {
      console.error('Error contributing to goal:', error);
    }
  };

  const handleDelete = async (goalId: string) => {
    if (!currentUser) return;

    try {
      const goalRef = ref(database, `goals/${currentUser.uid}/${goalId}`);
      await remove(goalRef);
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      targetAmount: goal.targetAmount.toString(),
      deadline: goal.deadline,
      description: goal.description
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingGoal(null);
    setFormData({
      title: '',
      targetAmount: '',
      deadline: '',
      description: ''
    });
  };

  const activeGoals = goals.filter(goal => !goal.completed);
  const completedGoals = goals.filter(goal => goal.completed);

  const totalTargetAmount = activeGoals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalCurrentAmount = activeGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Financial Goals
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setIsDialogOpen(true)}
        >
          Add Goal
        </Button>
      </Box>

      {/* Summary Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Goals Overview
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2, mb: 2 }}>
            <Box>
              <Typography color="textSecondary">Active Goals</Typography>
              <Typography variant="h5">{activeGoals.length}</Typography>
            </Box>
            <Box>
              <Typography color="textSecondary">Completed Goals</Typography>
              <Typography variant="h5">{completedGoals.length}</Typography>
            </Box>
            <Box>
              <Typography color="textSecondary">Total Target</Typography>
              <Typography variant="h5">{formatCurrency(totalTargetAmount, currency)}</Typography>
            </Box>
            <Box>
              <Typography color="textSecondary">Total Saved</Typography>
              <Typography variant="h5">{formatCurrency(totalCurrentAmount, currency)}</Typography>
            </Box>
          </Box>
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="body2">Overall Progress</Typography>
              <Typography variant="body2">{overallProgress.toFixed(1)}%</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(overallProgress, 100)}
              sx={{ height: 10, borderRadius: 5 }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Active Goals */}
      <Typography variant="h5" gutterBottom>
        Active Goals
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, mb: 4 }}>
        {activeGoals.map((goal) => {
          const progress = (goal.currentAmount / goal.targetAmount) * 100;
          const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          
          return (
            <Card key={goal.id}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box flex={1}>
                    <Typography variant="h6" gutterBottom>
                      {goal.title}
                    </Typography>
                    <Typography color="textSecondary" variant="body2" gutterBottom>
                      {goal.description}
                    </Typography>
                    <Chip
                      label={daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                      color={daysLeft > 30 ? 'success' : daysLeft > 7 ? 'warning' : 'error'}
                      size="small"
                    />
                  </Box>
                  <Box display="flex" gap={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AttachMoney />}
                      onClick={() => {
                        setSelectedGoal(goal);
                        setIsContributeDialogOpen(true);
                      }}
                    >
                      Contribute
                    </Button>
                    <IconButton size="small" onClick={() => handleEdit(goal)}>
                      <Edit />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(goal.id)}>
                      <Delete />
                    </IconButton>
                  </Box>
                </Box>
                
                <Box mb={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body2">
                      {formatCurrency(goal.currentAmount, currency)} / {formatCurrency(goal.targetAmount, currency)}
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {progress.toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(progress, 100)}
                    color={progress >= 100 ? 'success' : 'primary'}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
                
                <Typography variant="caption" color="textSecondary">
                  Target Date: {new Date(goal.deadline).toLocaleDateString()}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
        
        {activeGoals.length === 0 && (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <Savings sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="textSecondary" gutterBottom>
                  No active goals yet
                </Typography>
                <Typography color="textSecondary" mb={2}>
                  Start by setting your first financial goal!
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setIsDialogOpen(true)}
                >
                  Add Your First Goal
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <>
          <Typography variant="h5" gutterBottom>
            Completed Goals
          </Typography>
          <Box sx={{ display: 'grid', gap: 2 }}>
            {completedGoals.map((goal) => (
              <Card key={goal.id} sx={{ opacity: 0.8 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box flex={1}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <CheckCircle color="success" />
                        <Typography variant="h6">
                          {goal.title}
                        </Typography>
                        <Chip label="Completed" color="success" size="small" />
                      </Box>
                      <Typography color="textSecondary" variant="body2">
                        {goal.description}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        Target: {formatCurrency(goal.targetAmount, currency)} • Achieved: {formatCurrency(goal.currentAmount, currency)}
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => handleDelete(goal.id)}>
                      <Delete />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        </>
      )}

      {/* Add/Edit Goal Dialog */}
      <Dialog open={isDialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingGoal ? 'Edit Goal' : 'Add New Goal'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Goal Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
              placeholder="e.g., Emergency Fund, Vacation, New Car"
            />

            <TextField
              type="number"
              label="Target Amount"
              value={formData.targetAmount}
              onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
              fullWidth
              InputProps={{
                startAdornment: <Typography>{getCurrencySymbol(currency)}</Typography>
              }}
            />

            <TextField
              type="date"
              label="Target Date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
              placeholder="Describe your goal..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingGoal ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Contribute to Goal Dialog */}
      <Dialog open={isContributeDialogOpen} onClose={() => setIsContributeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Contribute to {selectedGoal?.title}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Current: {formatCurrency(selectedGoal?.currentAmount || 0, currency)} / {formatCurrency(selectedGoal?.targetAmount || 0, currency)}
            </Typography>
            <TextField
              type="number"
              label="Contribution Amount"
              value={contributionAmount}
              onChange={(e) => setContributionAmount(e.target.value)}
              fullWidth
              InputProps={{
                startAdornment: <Typography>{getCurrencySymbol(currency)}</Typography>
              }}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsContributeDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleContribute} variant="contained">
            Contribute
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

export default Goals;
