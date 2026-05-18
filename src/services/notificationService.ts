import { prisma } from '../utils/prisma';

export const getNotificationsService = async (user_id: number) => {
  return await prisma.notifications.findMany({
    where: { user_id },
    orderBy: { created_at: 'desc' },
  });
};

export const markAsReadService = async (user_id: number) => {
  await prisma.notifications.updateMany({
    where: { user_id, is_read: false },
    data: { is_read: true },
  });
  return { message: 'Notifications marked as read.' };
};