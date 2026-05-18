import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import helmet from 'helmet';
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import taskRoutes from './routes/task';
import tagRoutes from './routes/tags';
import notificationRoutes from './routes/notification';
import eventRoutes from './routes/event';

dotenv.config();


const app: Express = express();

app.use(helmet({
  crossOriginResourcePolicy: false,
}));

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', taskRoutes);
app.use('/api', tagRoutes);
app.use('/api', notificationRoutes);
app.use('/api', eventRoutes);

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {


  if (err.message?.includes('Apenas')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found.' });
});

export default app;