import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUserId } from '@/lib/auth';
import { enqueueWorkflow } from '@/lib/queue';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = getAuthUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    if (workflow.state !== 'active') {
      return NextResponse.json({ error: 'Workflow is not active' }, { status: 400 });
    }

    // Allow passing a payload for manual trigger
    const body = await req.json().catch(() => ({}));

    await enqueueWorkflow(workflow.id, body);

    return NextResponse.json({ success: true, message: 'Workflow triggered' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to trigger workflow' }, { status: 500 });
  }
}
