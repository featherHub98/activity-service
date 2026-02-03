import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { redis } from '../config/redis';

interface LogBody {
  action: string; 
}

export const logActivity = async (req: Request, res: Response): Promise<void> => {
  try {

    const userId = req.user?.userId;
    const { action }: LogBody = req.body;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    
    if (!action) {
      res.status(400).json({ message: 'Action is required' });
      return;
    }
  
    const log = await prisma.activityLog.create({
      data: {
        userId,
        action,
      },
    });

    await redis.del(`activity:${userId}`);

    res.status(201).json({ message: 'Activity logged', log });
  } catch (error) {
    console.error('Log Activity Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getActivity = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const cacheKey = `activity:${userId}`;
    const cachedData = await redis.get(cacheKey);

    if (cachedData) {
      console.log('Serving from Cache');
      res.status(200).json(JSON.parse(cachedData));
      return;
    }

    console.log('Cache Miss, Fetching from DB');
    const activities = await prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });


    await redis.setex(cacheKey, 3600, JSON.stringify(activities));

    res.status(200).json(activities);
  } catch (error) {
    console.error('Get Activity Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};