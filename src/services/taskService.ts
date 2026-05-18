import { prisma } from '../utils/prisma';
import fs from 'fs';
import path from 'path';
import { task_status, task_priority, ref_type } from '@prisma/client';

const deletePhysicalFiles = (attachments: any[]) => {
  attachments.forEach(file => {
    const fileName = file.url.split('/').pop();
    const filePath = path.join(__dirname, '../../uploads', fileName);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error(`Error deleting file: ${filePath}`, err);
      }
    }
  });
};

const formatTask = (task: any) => ({
  id: task.id,
  title: task.title,
  description: task.description,
  date_start: task.date_start?.toISOString(),
  date_end: task.date_end?.toISOString(),
  status: task.status,
  priority: task.priority,
  author: task.users?.username,
  author_id: task.users?.id,
  attachments: task.attachments?.map((a: any) => ({ id: a.id, url: a.url, type: a.type })),
  tags: task.task_tags?.map((tt: any) => ({ id: tt.tags.id, name: tt.tags.name })),
  notify_at: task.notify_at?.toISOString(),
});

export const createTaskService = async (
  user_id: number,
  title: string,
  description: string | undefined,
  date_start: string,
  date_end: string,
  priority: task_priority = 'medium',
  status: task_status = 'todo',
  files: { url: string; mimetype: string }[] = [],
  tag_ids: number[] = [],
  notify_at?: string,
) => {
  const start = new Date(date_start);
  const end = new Date(date_end);

  if (end <= start) throw new Error('The end date must be later than the start date.');
  if (files.length > 5) throw new Error('Maximum of 5 attachments allowed.');

  const mainTask = await prisma.tasks.create({
    data: {
      author_id: user_id,
      title,
      description,
      date_start: start,
      date_end: end,
      priority,
      status,
      notify_at: notify_at ? new Date(notify_at) : end,
    },
  });

  if (files.length > 0) {
    const attachmentsData = files.map((file) => {
      let type: 'image' | 'video' | 'file' = 'file';
      if (file.mimetype.startsWith('image/')) type = 'image';
      else if (file.mimetype.startsWith('video/')) type = 'video';
      return {
        ref_id: mainTask.id,
        ref_type: 'task' as ref_type,
        url: file.url,
        type
      };
    });
    await prisma.attachments.createMany({ data: attachmentsData });
  }

  if (tag_ids.length > 0) {
    const validTags = await prisma.tags.findMany({
      where: { id: { in: tag_ids }, author_id: user_id },
    });
    if (validTags.length > 0) {
      await prisma.task_tags.createMany({
        data: validTags.map((tag) => ({ task_id: mainTask.id, tag_id: tag.id })),
      });
    }
  }

  return getTaskService(mainTask.id);
};

export const getTaskService = async (task_id: number) => {
  const task = await prisma.tasks.findUnique({
    where: { id: task_id },
    include: {
      users: { select: { id: true, username: true, user_picture: true } },
      task_tags: { include: { tags: true } },
    },
  });

  if (!task) throw new Error('Task not found.');

  const attachments = await prisma.attachments.findMany({
    where: { ref_id: task_id, ref_type: 'task' as ref_type }
  });

  return formatTask({ ...task, attachments });
};

export const getTasksService = async (
  user_id: number,
  total: number = 21,
  page: number = 1,
  priority?: task_priority,
  status?: task_status,
  date_start?: string,
  date_end?: string,
  text?: string,
) => {
  const cleanText = text?.trim();

  const where: any = {
    author_id: user_id,
    ...(status && { status }),
    ...(priority && { priority }),
    ...(cleanText && cleanText.length > 0 && {
      OR: [
        {
          title: {
            contains: cleanText,
          },
        },
        {
          description: {
            contains: cleanText,
          },
        },
      ],
    }),
    ...(date_start || date_end
      ? {
        date_start: {
          ...(date_start && { gte: new Date(date_start) }),
          ...(date_end && { lte: new Date(date_end) }),
        },
      }
      : {}),

  };

  const [tasks, total_count] = await Promise.all([
    prisma.tasks.findMany({
      where,
      include: {
        users: { select: { id: true, username: true, user_picture: true } },
        task_tags: { include: { tags: true } },
      },
      orderBy: { date_start: 'asc' },
      skip: (page - 1) * total,
      take: total,
    }),
    prisma.tasks.count({ where }),
  ]);

  const tasksWithAttachments = await Promise.all(tasks.map(async (task) => {
    const attachments = await prisma.attachments.findMany({
      where: { ref_id: task.id, ref_type: 'task' as ref_type }
    });
    return formatTask({ ...task, attachments });
  }));

  return {
    tasks: tasksWithAttachments,
    total: total_count,
    page,
    total_pages: Math.ceil(total_count / total),
  };
};

export const updateTaskService = async (
  task_id: number,
  user_id: number,
  data: any
) => {
  const task = await prisma.tasks.findUnique({ where: { id: task_id } });
  if (!task || task.author_id !== user_id) throw new Error('No permission or task not found.');

  if (data.date_start && data.date_end) {
    if (new Date(data.date_end) <= new Date(data.date_start)) {
      throw new Error('The end date must be later than the start date.');
    }
  }

  await prisma.tasks.update({
    where: { id: task_id },
    data: {
      ...(data.title && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.date_start && { date_start: new Date(data.date_start) }),
      ...(data.date_end && { date_end: new Date(data.date_end) }),
      ...(data.priority && { priority: data.priority as task_priority }),
      ...(data.status && { status: data.status as task_status }),
      ...(data.notify_at !== undefined && { notify_at: data.notify_at ? new Date(data.notify_at) : null }),
    },
  });

  if (data.tag_ids !== undefined) {
    await prisma.task_tags.deleteMany({ where: { task_id } });
    if (data.tag_ids.length > 0) {
      const validTags = await prisma.tags.findMany({
        where: { id: { in: data.tag_ids }, author_id: user_id },
      });
      await prisma.task_tags.createMany({
        data: validTags.map((tag) => ({ task_id, tag_id: tag.id })),
      });
    }
  }

  return getTaskService(task_id);
};

export const deleteTaskService = async (task_id: number, user_id: number) => {
  const task = await prisma.tasks.findUnique({
    where: { id: task_id }
  });

  if (!task || task.author_id !== user_id) throw new Error('No permission.');

  const attachments = await prisma.attachments.findMany({
    where: { ref_id: task_id, ref_type: 'task' as ref_type }
  });

  if (attachments.length > 0) {
    deletePhysicalFiles(attachments);
    await prisma.attachments.deleteMany({
      where: { ref_id: task_id, ref_type: 'task' as ref_type }
    });
  }

  await prisma.tasks.delete({ where: { id: task_id } });
  return { message: 'Task deleted.' };
};