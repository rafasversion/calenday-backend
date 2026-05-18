import { prisma } from '../utils/prisma';
import fs from 'fs';
import path from 'path';
import { ref_type, attachment_type, recurrence_type } from '@prisma/client';

const deletePhysicalFiles = (attachments: any[]) => {
  attachments.forEach(file => {
    const fileName = file.url.split('/').pop();
    const filePath = path.join(__dirname, '../../uploads', fileName);
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (err) { console.error(err); }
    }
  });
};

const formatEvent = (event: any) => ({
  id: event.id,
  title: event.title,
  description: event.description,
  date_start: event.date_start?.toISOString(),
  date_end: event.date_end?.toISOString() ?? null,
  location: event.location ?? null,
  color: event.color,
  recurrence: event.recurrence,
  notify_at: event.notify_at?.toISOString() ?? null,
  author: event.users?.username,
  author_id: event.users?.id,
  attachments: event.attachments?.map((a: any) => ({ id: a.id, url: a.url, type: a.type })),
});

export const createEventService = async (
  user_id: number,
  title: string,
  description: string | undefined,
  date_start: string,
  date_end: string | undefined,
  location: string | undefined,
  recurrence: recurrence_type = 'none',
  color: string = '#3182ce',
  notify_at: string | undefined,
  files: { url: string; mimetype: string }[] = [],
) => {
  const start = new Date(date_start);
  const end = date_end ? new Date(date_end) : null;

  if (end && end <= start) {
    throw new Error('The end date must be later than the start date.');
  }

  const event = await prisma.events.create({
    data: {
      author_id: user_id,
      title,
      description,
      date_start: start,
      date_end: end,
      location,
      color,
      recurrence,
      notify_at: notify_at ? new Date(notify_at) : null,
    },
  });

  if (files.length > 0) {
    const attachmentsData = files.map(file => ({
      ref_id: event.id,
      ref_type: 'event' as ref_type,
      url: file.url,
      type: (file.mimetype.startsWith('image/') ? 'image' :
        file.mimetype.startsWith('video/') ? 'video' : 'file') as attachment_type
    }));
    await prisma.attachments.createMany({ data: attachmentsData });
  }

  return getEventService(event.id);
};

export const getEventService = async (event_id: number) => {
  const event = await prisma.events.findUnique({
    where: { id: event_id },
    include: {
      users: { select: { id: true, username: true } },
    },
  });

  if (!event) throw new Error('Event not found.');

  const attachments = await prisma.attachments.findMany({
    where: { ref_id: event_id, ref_type: 'event' as ref_type }
  });

  return formatEvent({ ...event, attachments });
};

export const getEventsService = async (user_id: number) => {
  const events = await prisma.events.findMany({
    where: { author_id: user_id },
    include: {
      users: { select: { id: true, username: true } },
    },
    orderBy: { date_start: 'asc' },
  });

  return Promise.all(events.map(async (event) => {
    const attachments = await prisma.attachments.findMany({
      where: { ref_id: event.id, ref_type: 'event' as ref_type }
    });
    return formatEvent({ ...event, attachments });
  }));
};

export const updateEventService = async (event_id: number, user_id: number, data: any) => {
  const event = await prisma.events.findUnique({ where: { id: event_id } });
  if (!event || event.author_id !== user_id) throw new Error('No permission.');

  await prisma.events.update({
    where: { id: event_id },
    data: {
      ...(data.title && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.date_start && { date_start: new Date(data.date_start) }),
      ...(data.date_end && { date_end: new Date(data.date_end) }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.color && { color: data.color }),
      ...(data.recurrence && { recurrence: data.recurrence as recurrence_type }),
      ...(data.notify_at !== undefined && { notify_at: data.notify_at ? new Date(data.notify_at) : null }),
    },
  });

  return getEventService(event_id);
};

export const deleteEventService = async (event_id: number, user_id: number) => {
  const event = await prisma.events.findUnique({ where: { id: event_id } });
  if (!event || event.author_id !== user_id) throw new Error('No permission.');

  const attachments = await prisma.attachments.findMany({
    where: { ref_id: event_id, ref_type: 'event' as ref_type }
  });

  if (attachments.length > 0) {
    deletePhysicalFiles(attachments);
    await prisma.attachments.deleteMany({ where: { ref_id: event_id, ref_type: 'event' as ref_type } });
  }

  await prisma.events.delete({ where: { id: event_id } });
  return { message: 'Event and files deleted.' };
};