import { Router } from 'express';
import { enrollInCourse, checkEnrollment, getMyEnrollments } from '../controllers/enrollment.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const enrollmentRouter = Router();

enrollmentRouter.post('/enroll', authMiddleware, enrollInCourse);
enrollmentRouter.get('/check/:courseId', authMiddleware, checkEnrollment);
enrollmentRouter.get('/my-courses', authMiddleware, getMyEnrollments);

export default enrollmentRouter;
