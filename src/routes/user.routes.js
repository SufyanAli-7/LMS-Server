import { Router } from 'express';
import { getUserData, getAllUsers, deleteUser, updateUserProfile, getDashboardStats } from '../controllers/user.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const userRouter = Router();

userRouter.get('/data', authMiddleware, getUserData);
userRouter.put('/profile', authMiddleware, updateUserProfile);
userRouter.get('/dashboard-stats', authMiddleware, getDashboardStats);

userRouter.get('/admin-all-users', authMiddleware, getAllUsers);
userRouter.delete('/admin-delete-users/:userId', authMiddleware, deleteUser);

export default userRouter;
