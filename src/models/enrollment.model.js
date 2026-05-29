import mongoose from "mongoose";

const Schema = mongoose.Schema

const enrollmentSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    course: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },
    status: {
        type: String,
        enum: ["enrolled", "in-progress", "completed"],
        default: "enrolled"
    },
    progress: {
        type: Number,
        default: 0
    },
    enrolledAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    }
}, 
{
    timestamps: true
});

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

export default Enrollment;
