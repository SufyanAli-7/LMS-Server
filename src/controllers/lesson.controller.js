import Lesson from '../models/lesson.model.js';
import Course from '../models/course.model.js';
import Enrollment from '../models/enrollment.model.js';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';

// Add a new lesson to a course (Instructor only, ownership checked)
export const addLesson = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;

        if (!id || role !== 'instructor') {
            return res.status(403).json({ message: 'Forbidden. Instructors only.' });
        }

        const { title, videoUrl, content, order, courseId } = req.body;

        if (!title || !videoUrl || !courseId) {
            return res.status(400).json({ message: 'Title, Video URL, and Course are required.' });
        }

        // Verify course exists and belongs to this instructor
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found.' });
        }

        if (course.instructor.toString() !== id) {
            return res.status(403).json({ message: 'Forbidden. You do not own this course.' });
        }

        const newLesson = await Lesson.create({
            title,
            videoUrl,
            content: content || '',
            order: order !== undefined ? Number(order) : 1,
            course: courseId
        });

        return res.status(201).json({ message: 'Lesson added successfully', lesson: newLesson });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get all lessons for a specific course (curriculum titles public, videos protected)
export const getCourseLessons = async (req, res) => {
    try {
        const { courseId } = req.params;

        // Fetch lessons
        const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });

        // Let's determine if caller has full video access
        let hasVideoAccess = false;

        let token = req.cookies?.token;
        if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (token) {
            try {
                const decodedToken = jwt.verify(token, config.JWT_SECRET);
                if (decodedToken) {
                    const userId = decodedToken.id;
                    const userRole = decodedToken.role;

                    if (userRole === 'admin') {
                        hasVideoAccess = true;
                    } else if (userRole === 'instructor') {
                        // Check if instructor owns this course
                        const course = await Course.findById(courseId);
                        if (course && course.instructor.toString() === userId) {
                            hasVideoAccess = true;
                        }
                    } else if (userRole === 'student') {
                        // Check if student is enrolled
                        const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
                        if (enrollment) {
                            hasVideoAccess = true;
                        }
                    }
                }
            } catch (jwtErr) {
                console.error('JWT verify failed in public endpoint', jwtErr);
            }
        }

        // Map lessons to optionally hide videoUrl
        const sanitizedLessons = lessons.map(lesson => {
            const lessonObj = lesson.toObject();
            if (!hasVideoAccess) {
                // Hide videoUrl for guests or non-enrolled users
                lessonObj.videoUrl = '';
            }
            return lessonObj;
        });

        return res.status(200).json({ message: 'Lessons retrieved successfully', lessons: sanitizedLessons });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Delete a lesson (Instructor only, course ownership checked)
export const deleteLesson = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;
        const { lessonId } = req.params;

        if (!id || (role !== 'admin' && role !== 'instructor')) {
            return res.status(403).json({ message: 'Forbidden.' });
        }

        const lesson = await Lesson.findById(lessonId);
        if (!lesson) {
            return res.status(404).json({ message: 'Lesson not found.' });
        }

        // If instructor, verify ownership of the course linked to this lesson
        if (role === 'instructor') {
            const course = await Course.findById(lesson.course);
            if (!course || course.instructor.toString() !== id) {
                return res.status(403).json({ message: 'Forbidden. You do not own the parent course.' });
            }
        }

        await Lesson.findByIdAndDelete(lessonId);

        return res.status(200).json({ message: 'Lesson deleted successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get a single lesson by its ID
export const getLessonById = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const lesson = await Lesson.findById(lessonId);
        if (!lesson) {
            return res.status(404).json({ message: 'Lesson not found.' });
        }
        return res.status(200).json({ message: 'Lesson retrieved successfully', lesson });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Update a lesson (Instructor only, course ownership checked)
export const updateLesson = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;
        const { lessonId } = req.params;

        if (!id || role !== 'instructor') {
            return res.status(403).json({ message: 'Forbidden.' });
        }

        const lesson = await Lesson.findById(lessonId);
        if (!lesson) {
            return res.status(404).json({ message: 'Lesson not found.' });
        }

        // Verify ownership of the parent course
        const course = await Course.findById(lesson.course);
        if (!course || course.instructor.toString() !== id) {
            return res.status(403).json({ message: 'Forbidden. You do not own the parent course.' });
        }

        const { title, videoUrl, content, order } = req.body;

        const updatedLesson = await Lesson.findByIdAndUpdate(
            lessonId,
            {
                title: title || lesson.title,
                videoUrl: videoUrl || lesson.videoUrl,
                content: content !== undefined ? content : lesson.content,
                order: order !== undefined ? Number(order) : lesson.order
            },
            { new: true }
        );

        return res.status(200).json({ message: 'Lesson updated successfully', lesson: updatedLesson });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};
