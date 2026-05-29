import User from '../models/user.model.js';
import Course from '../models/course.model.js';
import Enrollment from '../models/enrollment.model.js';
import Lesson from '../models/lesson.model.js';
import bcrypt from 'bcryptjs';

export const getUserData = async (req, res) => {
    try{
        const userId = req.userId;
        // - password only
        const user = await User.findById(userId).select('-password');
        if(!user){
            return res.status(404).json({message: 'User not found'});
        }
        return res.status(200).json({message: 'User data', user});
    }catch(error){
        return res.status(500).json({message: error.message});
    }
}   


export const getAllUsers = async (req, res) => {
    try{
        const id = req.userId;
        const role = req.userRole;

        if(!id || !role){
            return res.status(401).json({message: 'Unauthorized'});
        }

        if(role !== 'admin'){
            return res.status(403).json({message: 'Unauthorized'});
        }
        // - password only
        const users = await User.find().select('-password');
        return res.status(200).json({message: 'User data', users});
    }catch(error){
        return res.status(500).json({message: error.message});
    }
}   


export const deleteUser = async (req, res) => {
    try{
        const id = req.userId;
        const role = req.userRole;
        const userId = req.params.userId;

        if(!id || !role){
            return res.status(401).json({message: 'Unauthorized'});
        }

        if(role !== 'admin'){
            return res.status(403).json({message: 'Unauthorized'});
        }
        const user = await User.findByIdAndDelete(userId);
        if(user){
            return res.status(200).json({message: 'User deleted successfully', user});
        }
        return res.status(404).json({message: 'User not found'});
    }catch(error){
        return res.status(500).json({message: error.message});
    }
}

// Update active user profile details
export const updateUserProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const { name, email, password } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ message: 'Email is already in use by another account.' });
            }
            user.email = email;
        }

        if (name) {
            user.name = name;
        }

        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        const updatedUser = await User.findById(userId).select('-password');

        return res.status(200).json({ 
            message: 'Profile updated successfully!', 
            user: updatedUser 
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

// Retrieve dynamic counts for Admin, Instructor, or Student dashboards
export const getDashboardStats = async (req, res) => {
    try {
        const userId = req.userId;
        const role = req.userRole;

        if (!userId || !role) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (role === 'admin') {
            const totalStudents = await User.countDocuments({ role: 'student' });
            const totalInstructors = await User.countDocuments({ role: 'instructor' });
            const totalCourses = await Course.countDocuments();
            const totalLessons = await Lesson.countDocuments();

            return res.status(200).json({
                message: 'Admin stats retrieved successfully',
                stats: {
                    totalStudents,
                    totalCourses,
                    totalInstructors,
                    totalLessons
                }
            });
        } else if (role === 'instructor') {
            const courses = await Course.find({ instructor: userId });
            const courseIds = courses.map(c => c._id);
            const totalCourses = courses.length;

            const totalLessons = await Lesson.countDocuments({ course: { $in: courseIds } });
            
            // Unique students enrolled in this instructor's courses
            const studentEnrollments = await Enrollment.distinct('user', { course: { $in: courseIds } });
            const totalStudents = studentEnrollments.length;

            // Simple revenue calculation based on instructor course prices
            const totalEarnings = courses.reduce((acc, curr) => acc + (curr.price || 0), 0) * totalStudents;

            return res.status(200).json({
                message: 'Instructor stats retrieved successfully',
                stats: {
                    totalStudents,
                    totalLessons,
                    totalCourses,
                    totalEarnings: totalEarnings || 0
                }
            });
        } else {
            // Student
            const enrollments = await Enrollment.find({ user: userId });
            const enrolledCourses = enrollments.length;
            const completedCourses = enrollments.filter(e => e.status === 'completed').length;
            const totalProgress = enrollments.length > 0 
                ? Math.round(enrollments.reduce((acc, curr) => acc + (curr.progress || 0), 0) / enrollments.length)
                : 0;

            const learningHours = enrolledCourses * 10.5;

            return res.status(200).json({
                message: 'Student stats retrieved successfully',
                stats: {
                    enrolledCourses,
                    completedCourses,
                    totalProgress,
                    learningHours
                }
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};