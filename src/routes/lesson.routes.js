import { Router } from 'express';
import { addLesson, getCourseLessons, deleteLesson, getLessonById, updateLesson } from '../controllers/lesson.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const lessonRouter = Router();

lessonRouter.post('/', authMiddleware, addLesson);
lessonRouter.get('/course/:courseId', getCourseLessons);
lessonRouter.get('/:lessonId', authMiddleware, getLessonById);
lessonRouter.put('/:lessonId', authMiddleware, updateLesson);
lessonRouter.delete('/:lessonId', authMiddleware, deleteLesson);

export default lessonRouter;
