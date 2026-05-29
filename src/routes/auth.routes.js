import { Router } from 'express';
import { adminAddInstructor, adminLogin, instructorLogin, studentLogin, logout, register } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const authRouter = Router();

authRouter.post('/register', register);
authRouter.post('/student/login', studentLogin);
authRouter.post('/instructor/login', instructorLogin);
authRouter.post('/admin/login', adminLogin);
authRouter.post('/logout', logout);

authRouter.post('/admin-add-instructor', authMiddleware, adminAddInstructor)

export default authRouter;
