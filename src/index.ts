process.env.PRISMA_QUERY_ENGINE_TYPE = 'binary';

import app from './app';
import { prisma } from './utils/prisma';
import cron from 'node-cron';

const PORT = process.env.PORT || 3000;

const startNotificationCron = () => {
  cron.schedule('* * * * *', async () => {
    const startOfMinute = new Date(new Date().setSeconds(0, 0));
    const endOfMinute = new Date(new Date().setSeconds(59, 999));


    const tasks = await prisma.tasks.findMany({
      where: { notify_at: { gte: startOfMinute, lte: endOfMinute } },
    });

    for (const task of tasks) {
      await prisma.notifications.create({
        data: {
          user_id: task.author_id,
          message: `Lembrete: "${task.title}" está chegando!`,
          type: 'task',
          ref_id: task.id,
          ref_type: 'task',
        },
      });
    }

    const events = await prisma.events.findMany({
      where: { notify_at: { gte: startOfMinute, lte: endOfMinute } },
    });

    for (const event of events) {
      await prisma.notifications.create({
        data: {
          user_id: event.author_id,
          message: `Evento em breve: "${event.title}"`,
          type: 'event',
          ref_id: event.id,
          ref_type: 'event',
        },
      });
    }
  });
};

const startServer = async () => {
  try {
    console.log('Connected database.');
    app.listen(PORT, () => {
      console.log(`Server running on: ${PORT}`);
    });
    startNotificationCron();
    console.log('Notification cron started.');
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

startServer();