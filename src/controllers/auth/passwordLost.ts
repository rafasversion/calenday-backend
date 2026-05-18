import { Request, Response } from 'express';
import { prisma } from '../../utils/prisma';
import { sendMail } from '../../utils/mailer';
import crypto from 'crypto';

export const passwordLost = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });

    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) return res.json({ message: 'If this email exists, a reset link was sent.' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 1000 * 60 * 60);

    await prisma.users.update({
      where: { id: user.id },
      data: { reset_token: token, reset_token_expiry: expiry },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?login=${user.username}&key=${token}`;
    await sendMail(email, 'Reset your password', `<a href="${resetUrl}">Click here</a>`);

    return res.json({ message: 'If this email exists, a reset link was sent.' });
  } catch (error: any) {
    return res.status(500).json({ error: 'Error processing request.' });
  }
};