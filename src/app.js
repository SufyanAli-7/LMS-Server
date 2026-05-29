import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import courseRouter from './routes/course.routes.js';
import lessonRouter from './routes/lesson.routes.js';
import enrollmentRouter from './routes/enrollment.routes.js';
import config from './config/config.js';
const app = express()

const allowedOrigins = [
    'http://localhost:5173',
    'https://lms-client-blush.vercel.app',
    'https://lms-client-nine-lemon.vercel.app'
];

if (config.CLIENT_URL) {
    allowedOrigins.push(config.CLIENT_URL.trim().replace(/^['"]|['"]$/g, ''));
}

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        
        const isAllowed = allowedOrigins.some(allowed => {
            const cleanOrigin = origin.trim().replace(/\/$/, '');
            const cleanAllowed = allowed.trim().replace(/\/$/, '');
            return cleanOrigin.toLowerCase() === cleanAllowed.toLowerCase();
        });
        
        if (isAllowed) {
            callback(null, true);
        } else {
            callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
    },
    credentials: true
}));
app.use(cookieParser());
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
    res.send('<h1>Server is running</h1>')
})

app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/course', courseRouter);
app.use('/api/lesson', lessonRouter);
app.use('/api/enrollment', enrollmentRouter);

export default app