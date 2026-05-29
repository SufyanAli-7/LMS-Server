import { Router } from 'express';
import { createCourse, getCourses, updateCourse, deleteCourse, getCourseById, getAllCoursesPublic } from '../controllers/course.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const courseRouter = Router();

courseRouter.post('/', authMiddleware, createCourse);
courseRouter.get('/', authMiddleware, getCourses);
courseRouter.get('/public/all', getAllCoursesPublic);
courseRouter.get('/:courseId', getCourseById);
courseRouter.put('/:courseId', authMiddleware, updateCourse);
courseRouter.delete('/:courseId', authMiddleware, deleteCourse);

export default courseRouter;
