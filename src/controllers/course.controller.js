import Course from '../models/course.model.js';
import Lesson from '../models/lesson.model.js';

// Create a new course (Instructor only)
export const createCourse = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;

        if (!id || role !== 'instructor') {
            return res.status(403).json({ message: 'Forbidden. Instructors only.' });
        }

        const { title, description, price, category, thumbnailURL } = req.body;

        if (!title || !description || price === undefined || !category || !thumbnailURL) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const newCourse = await Course.create({
            title,
            description,
            price: Number(price),
            category,
            thumbnailURL,
            instructor: id
        });

        return res.status(201).json({ message: 'Course created successfully', course: newCourse });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get all courses (Admin sees all, Instructor sees only their own)
export const getCourses = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;

        if (!id || (role !== 'admin' && role !== 'instructor')) {
            return res.status(403).json({ message: 'Unauthorized access.' });
        }

        let query = {};
        if (role === 'instructor') {
            query.instructor = id;
        }

        const courses = await Course.find(query)
            .populate('instructor', 'name email')
            .sort({ createdAt: -1 });

        const coursesWithLessonsCount = await Promise.all(
            courses.map(async (course) => {
                const lessonsCount = await Lesson.countDocuments({ course: course._id });
                return {
                    ...course.toObject(),
                    lessonsCount
                };
            })
        );

        return res.status(200).json({ message: 'Courses retrieved successfully', courses: coursesWithLessonsCount });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Update a course (Instructor only, ownership checked)
export const updateCourse = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;
        const { courseId } = req.params;

        if (!id || role !== 'instructor') {
            return res.status(403).json({ message: 'Forbidden.' });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found.' });
        }

        // Check ownership
        if (course.instructor.toString() !== id) {
            return res.status(403).json({ message: 'Forbidden. You do not own this course.' });
        }

        const { title, description, price, category, thumbnailURL } = req.body;

        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            {
                title: title || course.title,
                description: description || course.description,
                price: price !== undefined ? Number(price) : course.price,
                category: category || course.category,
                thumbnailURL: thumbnailURL || course.thumbnailURL
            },
            { new: true }
        );

        return res.status(200).json({ message: 'Course updated successfully', course: updatedCourse });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Delete a course (checks ownership for Instructor, allows Admin unconditionally)
export const deleteCourse = async (req, res) => {
    try {
        const id = req.userId;
        const role = req.userRole;
        const { courseId } = req.params;

        if (!id || (role !== 'admin' && role !== 'instructor')) {
            return res.status(403).json({ message: 'Unauthorized.' });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found.' });
        }

        // If instructor, check ownership
        if (role === 'instructor' && course.instructor.toString() !== id) {
            return res.status(403).json({ message: 'Forbidden. You do not own this course.' });
        }

        // Delete associated lessons
        await Lesson.deleteMany({ course: courseId });

        // Delete course
        await Course.findByIdAndDelete(courseId);

        return res.status(200).json({ message: 'Course and associated lessons deleted successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get a single course by its ID
export const getCourseById = async (req, res) => {
    try {
        const { courseId } = req.params;
        const course = await Course.findById(courseId).populate('instructor', 'name email');
        if (!course) {
            return res.status(404).json({ message: 'Course not found.' });
        }
        return res.status(200).json({ message: 'Course retrieved successfully', course });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Get all courses publicly (for frontend course catalog)
export const getAllCoursesPublic = async (req, res) => {
    try {
        const courses = await Course.find({})
            .populate('instructor', 'name email')
            .sort({ createdAt: -1 });

        const coursesWithLessonsCount = await Promise.all(
            courses.map(async (course) => {
                const lessonsCount = await Lesson.countDocuments({ course: course._id });
                return {
                    ...course.toObject(),
                    lessonsCount
                };
            })
        );

        return res.status(200).json({ message: 'Courses retrieved successfully', courses: coursesWithLessonsCount });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};
