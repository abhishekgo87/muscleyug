import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import accountRoutes from './routes/accountRoutes';
import authRoutes from './routes/authRoutes';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', env.trustProxy);
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '500kb' }));

app.use('/api/auth', authRoutes);
app.use('/api/me', accountRoutes);

app.get('/', (_req, res) => {
  res.send('Muscleyug backend is running!');
});

app.use(notFound);
app.use(errorHandler);

export default app;
