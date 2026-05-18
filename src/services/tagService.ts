import { prisma } from '../utils/prisma';

export const createTagService = async (user_id: number, name: string, color?: string) => {
  const existing = await prisma.tags.findFirst({ where: { author_id: user_id, name } });
  if (existing) throw new Error('Tag already exists.');

  const tag = await prisma.tags.create({
    data: { author_id: user_id, name, color: color ?? '#8e9768' },
  });
  return { id: tag.id, name: tag.name, color: tag.color };
};

export const updateTagService = async (tag_id: number, user_id: number, data: { name?: string; color?: string }) => {
  const tag = await prisma.tags.findUnique({ where: { id: tag_id } });
  if (!tag || tag.author_id !== user_id) throw new Error('No permission.');
  return prisma.tags.update({ where: { id: tag_id }, data });
};

export const getTagsService = async (user_id: number) => {
  const tags = await prisma.tags.findMany({
    where: { author_id: user_id },
    orderBy: { name: 'asc' },
  });
  return tags.map((tag) => ({ id: tag.id, name: tag.name }));
};

export const deleteTagService = async (tag_id: number, user_id: number) => {
  const tag = await prisma.tags.findUnique({ where: { id: tag_id } });
  if (!tag) throw new Error('Tag not found.');
  if (tag.author_id !== user_id) throw new Error('No permission.');

  await prisma.tags.delete({ where: { id: tag_id } });
  return { message: 'Tag deleted.' };
};