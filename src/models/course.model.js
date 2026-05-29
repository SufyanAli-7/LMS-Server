import mongoose from "mongoose";

const Schema = mongoose.Schema;

const courseSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    instructor: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true
    },
    thumbnailURL: {
        type: String,
        required: true
    },   
    
}, {timestamps: true}) 

const Course = mongoose.model('Course', courseSchema);

export default Course;