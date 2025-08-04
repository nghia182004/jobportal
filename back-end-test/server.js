import express from "express";
import path from "path";
import cors from "cors";
import errorHandler from "./middleware/errorHandle.js";
import { logger } from "./middleware/logEvents.js";
import { fileURLToPath } from 'url';
import cookieParser from "cookie-parser";
import root2 from "./routes/root.js";
import employeesRoute from "./routes/api/employees.js";
import registerRouter from "./routes/register.js";
import authRouter from "./routes/auth.js";
import verifyJWT from "./middleware/verifyJWT.js";
import refreshRouter from "./routes/refresh.js";
import logoutRouter from "./routes/logout.js";
import userRoute from "./routes/api/users.js";
import adminRoute from "./routes/api/admin.js";
import cloudinary from "./cloudinary/cloudinary.js";

import uploadRouter from "./routes/upload.js";
import AiRouter from "./routes/aistudio.js";
import attachmentRoutes from "./routes/uploadAttachments.js";
import resumesRoutes from "./routes/uploadResumes.js";
import sendMailRouter from "./routes/sendmail.js";
import router3 from "./routes/testsubject.js";


const app = express();
const PORT = process.env.PORT || 3500;


// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware

app.use(cors({
    origin: [
        'https://myjobportal-dybvhrb2dph0geby.eastus-01.azurewebsites.net',
        'https://myjobportalflask-b9hzgmg3bhe8hga3.eastus2-01.azurewebsites.net',
        process.env.REACT_APP_API_ADDRESS,
        'http://127.0.0.1:5500',
        'http://localhost:3500',
        'http://localhost:5173',
        'http://localhost:3000'
    ],
    credentials: true,
    optionsSuccessStatus: 200
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cookieParser());


// Static files
app.use('/', root2);

app.use((req, res, next) => {
    console.log(`Incoming request: ${req.method} ${req.originalUrl}`);
    next();
});

app.use('/testsubject', router3);

app.use("/generate", AiRouter)

// Routes

app.use('/register', registerRouter)
app.use('/auth', authRouter)
app.use("/refresh", refreshRouter)
app.use("/logout", logoutRouter)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/attachments', express.static(path.join(__dirname, 'attachments')));
app.use('/resumes', express.static(path.join(__dirname, 'resumes')));
app.use('/email', sendMailRouter)

app.use(verifyJWT);
app.use('/employees', employeesRoute)
app.use("/users", userRoute)
app.use("/admin", adminRoute)
app.use('/api', uploadRouter);
app.use('/api2', attachmentRoutes);
app.use('/api3', resumesRoutes);


// Error handling
app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));