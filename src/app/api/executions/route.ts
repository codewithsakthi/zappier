import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUserId } from '@/lib/auth';

export async function GET(req: Request) {
  const userId = getAuthUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const executions = await prisma.execution.findMany({
      where: { workflow: { userId } },
      orderBy: { startedAt: 'desc' },
      include: {
        workflow: { select: { name: true } },
        logs: true,
      },
    });
    return NextResponse.json(executions);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch executions' }, { status: 500 });
  }
}
