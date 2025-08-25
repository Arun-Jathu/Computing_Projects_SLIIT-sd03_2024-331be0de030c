import express from 'express';
import jwt from 'jsonwebtoken';
import { Course } from '../Models/Course.js';
import { User } from '../Models/user.js';

const router = express.Router();
const SECRET_KEY = process.env.KEY || 'your_secret_key';

// Sample courses
const courses = [
    { name: 'Math' },
    { name: 'Science' },
    // Add more courses as needed
];

// Endpoint to get courses (public)
router.get('/api/courses', (req, res) => {
    res.json(courses);
});

// Add a new course
router.post('/add', async (req, res) => {
    const { title, description } = req.body;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const newCourse = new Course({
            title,
            teacher: decoded.UserId, // Use the teacher's ID from the token
            description,
        });

        await newCourse.save();

        // Update the user's courses array
        teacher.courses.push(newCourse._id);
        await teacher.save();

        return res.json({ status: true, message: "Course added successfully", course: newCourse });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while adding the course" });
    }
});

// Get courses for the logged-in user
router.get('/user-courses', async (req, res) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const user = await User.findById(decoded.UserId).populate('courses');

        return res.json({
            username: user.username,
            courses: user.courses
        });
    } catch (error) {
        console.error('Error in user-courses endpoint:', error);
        return res.status(500).json({ message: "An error occurred" });
    }
});


// Update a course
router.put('/edit/:courseId', async (req, res) => {
    const { courseId } = req.params;
    const { title, description } = req.body;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course || course.teacher.toString() !== decoded.UserId) {
            return res.status(404).json({ message: "Course not found or not authorized" });
        }

        course.title = title || course.title;
        course.description = description || course.description;
        await course.save();

        return res.json({ status: true, message: "Course updated successfully", course });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while updating the course" });
    }
});

// Delete a course
router.delete('/delete/:courseId', async (req, res) => {
    const { courseId } = req.params;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== decoded.UserId) {
            return res.status(403).json({ message: "Not authorized to delete this course" });
        }

        await Course.deleteOne({ _id: courseId });

        // Remove the course from the teacher's courses array
        teacher.courses.pull(courseId);
        await teacher.save();

        return res.json({ status: true, message: "Course deleted successfully" });
    } catch (error) {
        console.error('Error deleting course:', error);
        return res.status(500).json({ message: "An error occurred while deleting the course" });
    }
});

// Accept student enrollment request
router.post('/enroll', async (req, res) => {
    const { courseId, studentId } = req.body;

    try {
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Check if the student is already enrolled
        if (course.students.includes(studentId)) {
            return res.status(400).json({ message: "Student is already enrolled in this course" });
        }

        course.students.push(studentId);
        course.requested_students = course.requested_students.filter(id => id.toString() !== studentId);
        await course.save();

        // Add the course to the user's courses list
        const student = await User.findById(studentId);
        if (student) {
            student.courses.push(courseId);
            await student.save();
        }

        return res.json({ status: true, message: "Student enrolled successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while enrolling the student" });
    }
});


// Get students enrolled in a course
router.get('/:courseId/enrolled-students', async (req, res) => {
    const { courseId } = req.params;

    try {
        const course = await Course.findById(courseId).populate('students', 'name email');
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Return the list of enrolled students
        return res.json({ students: course.students });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while retrieving enrolled students" });
    }
});



// Request enrollment to a course
router.post('/request-enrollment', async (req, res) => {
    const {courseId} = req.body;
    const token = req.cookies.token;
    console.log('Request body:', req.body);
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        // Verify the token and get the user data
        const decoded = jwt.verify(token, SECRET_KEY);
        const student = await User.findById(decoded.UserId);

        const studentId = student._id;

        // Find the course by ID
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Check if the student is already enrolled
        if (course.students.includes(studentId)) {
            return res.status(400).json({ message: "Student is already enrolled in this course" });
        }

        // Check if the student has already requested enrollment
        if (course.requested_students.includes(studentId)) {
            return res.status(400).json({ message: "Student has already requested enrollment" });
        }

        // Add the student to the requested_students array
        course.requested_students.push(studentId);
        await course.save();

        return res.json({ status: true, message: "Enrollment request sent successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while requesting enrollment" });
    }
});


router.get('/:courseId/requested-students', async (req, res) => {
    const { courseId } = req.params;
    
    try {
        // Find the course by ID
        const course = await Course.findById(courseId).populate('requested_students', 'name email');
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Return the list of students who requested enrollment
        const requestedStudents = course.requested_students;

        return res.json({ status: true, requestedStudents });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while fetching requested students" });
    }
});




router.get('/random', async (req, res) => {
    try {
        const randomCourses = await Course.aggregate([
            { $sample: { size: 15 } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'teacher',
                    foreignField: '_id',
                    as: 'teacherDetails'
                }
            },
            {
                $unwind: {
                    path: '$teacherDetails',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    title: 1,
                    description: 1,
                    created_at: 1,
                    teacher: {
                        $concat: [
                            { $ifNull: ['$teacherDetails.firstName', ''] },
                            ' ',
                            { $ifNull: ['$teacherDetails.lastName', ''] }
                        ]
                    },
                    lessons: 1
                }
            }
        ]);
        res.json(randomCourses);
    } catch (error) {
        console.error('Error fetching random courses:', error);
        res.status(500).json({ message: 'An error occurred while fetching random courses' });
    }
});



// Endpoint to search for courses by title or description
router.get('/search', async (req, res) => {
    const { query } = req.query;

    if (!query) {
        return res.status(400).json({ message: 'Query parameter is required' });
    }

    try {
        const searchedCourses = await Course.find({
            $or: [
                { title: { $regex: query, $options: 'i' } }, // Case-insensitive search in title
                { description: { $regex: query, $options: 'i' } } // Case-insensitive search in description
            ]
        });

        res.json(searchedCourses);
    } catch (error) {
        console.error('Error searching for courses:', error);
        res.status(500).json({ message: 'An error occurred while searching for courses' });
    }
});

router.put('/edit/:courseId', async (req, res) => {
    const { courseId } = req.params;
    const { title, description } = req.body;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course || course.teacher.toString() !== decoded.UserId) {
            return res.status(404).json({ message: "Course not found or not authorized" });
        }

        course.title = title || course.title;
        course.description = description || course.description;
        await course.save();

        return res.json({ status: true, message: "Course updated successfully", course });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "An error occurred while updating the course" });
    }
});


router.delete('/delete/:courseId', async (req, res) => {
    const { courseId } = req.params;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== decoded.UserId) {
            return res.status(403).json({ message: "Not authorized to delete this course" });
        }

        await Course.deleteOne({ _id: courseId });

        // Remove the course from the teacher's courses array
        teacher.courses.pull(courseId);
        await teacher.save();

        return res.json({ status: true, message: "Course deleted successfully" });
    } catch (error) {
        console.error('Error deleting course:', error);
        return res.status(500).json({ message: "An error occurred while deleting the course" });
    }
});


// Reject student enrollment request
router.post('/reject-enrollment', async (req, res) => {
    const { courseId, studentId } = req.body;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course || course.teacher.toString() !== decoded.UserId) {
            return res.status(404).json({ message: "Course not found or not authorized" });
        }

        // Check if the student has requested enrollment
        if (!course.requested_students.includes(studentId)) {
            return res.status(400).json({ message: "Student has not requested enrollment in this course" });
        }

        // Remove the student from requested_students
        course.requested_students = course.requested_students.filter(id => id.toString() !== studentId);
        await course.save();

        return res.json({ status: true, message: "Enrollment request rejected" });
    } catch (error) {
        console.error('Error rejecting enrollment request:', error);
        return res.status(500).json({ message: "An error occurred while rejecting the enrollment request" });
    }
});



// Unenroll a student from a course
router.post('/unenroll', async (req, res) => {
    const { courseId, studentId } = req.body;
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const teacher = await User.findById(decoded.UserId);

        if (!teacher || teacher.role !== 'Teacher') {
            return res.status(400).json({ message: "Invalid teacher ID" });
        }

        const course = await Course.findById(courseId);

        if (!course || course.teacher.toString() !== decoded.UserId) {
            return res.status(404).json({ message: "Course not found or not authorized" });
        }

        // Check if the student is enrolled
        if (!course.students.includes(studentId)) {
            return res.status(400).json({ message: "Student is not enrolled in this course" });
        }

        // Remove the student from the course's students array
        course.students = course.students.filter(id => id.toString() !== studentId);
        await course.save();

        // Remove the course from the student's list of courses
        const student = await User.findById(studentId);
        if (student) {
            student.courses = student.courses.filter(id => id.toString() !== courseId);
            await student.save();
        }

        return res.json({ status: true, message: "Student unenrolled successfully" });
    } catch (error) {
        console.error('Error unenrolling student:', error);
        return res.status(500).json({ message: "An error occurred while unenrolling the student" });
    }
});






export { router as CourseRouter };
