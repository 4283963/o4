import express from 'express';
import cors from 'cors';
import path from 'path';
import { errorMiddleware, notFoundMiddleware } from '../middleware/error.middleware';
import { authRoutes, transferRoutes, templateRoutes } from '../routes';

export const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadPath = process.env.UPLOAD_PATH || './uploads';
app.use('/uploads', express.static(path.join(__dirname, '../../', uploadPath)));

app.use('/api/auth', authRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/templates', templateRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);
