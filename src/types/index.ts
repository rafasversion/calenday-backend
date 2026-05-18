import { Request } from 'express';
export interface JWTPayload {
  id: number;
  email: string;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
  userTimezone?: string;
}

export interface UserResponse {
  id: number;
  username: string;
  name: string;
  email: string;
  userPicture: string | null;
  googleUser: boolean;
}

export interface TaskData {
  id: number;
  authorId: number;
  title: string;
  description: string;
  dateStart: Date;
  dateEnd: Date;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "done";
  attachments: Attachment[];
  tags: Tag[];
}

export interface Attachment {
  url: string;
  type: "image" | "file" | "video";
}

export interface Tag {
  id: number;
  authorId: number;
  taskId: number;
  name: string;
  color: string;
}