import Enrollment from '../models/enrollment.model.js';
import Course from '../models/course.model.js';

// Enroll a student in a course
export const enrollInCourse = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;
        const { courseId } = req.body;

        if (!id || role !== 'student') {
            return res.status(403).json({ message: 'Forbidden. Only students can enroll in courses.' });
        }

        if (!courseId) {
            return res.status(400).json({ message: 'Course ID is required.' });
        }

        // Verify course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found.' });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({ user: id, course: courseId });
        if (existingEnrollment) {
            return res.status(400).json({ message: 'You are already enrolled in this course.' });
        }

        // Create enrollment record
        const newEnrollment = await Enrollment.create({
            user: id,
            course: courseId,
            status: 'enrolled',
            progress: 0
        });

        return res.status(201).json({ 
            message: 'Enrolled in course successfully!', 
            enrollment: newEnrollment 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Check if a student is already enrolled in a course
export const checkEnrollment = async (req, res) => {
    try {
        const id = req.userId;
        const { courseId } = req.params;

        if (!id) {
            return res.status(401).json({ message: 'Unauthorized.' });
        }

        const enrollment = await Enrollment.findOne({ user: id, course: courseId });

        return res.status(200).json({ 
            message: 'Enrollment check completed', 
            enrolled: !!enrollment 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get all enrolled courses for the logged-in student
export const getMyEnrollments = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;

        if (!id || role !== 'student') {
            return res.status(403).json({ message: 'Forbidden. Students only.' });
        }

        // Fetch enrollments with populated course and instructor details
        const enrollments = await Enrollment.find({ user: id })
            .populate({
                path: 'course',
                populate: {
                    path: 'instructor',
                    select: 'name email'
                }
            })
            .sort({ createdAt: -1 });

        // Filter out any enrollments whose courses were deleted in the meantime
        const activeEnrollments = enrollments.filter(e => e.course !== null);

        return res.status(200).json({ 
            message: 'Enrolled courses retrieved successfully', 
            enrollments: activeEnrollments 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};
