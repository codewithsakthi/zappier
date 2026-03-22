import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { enqueueWorkflow } from '@/lib/queue';

export async function POST(req: Request, { params }: { params: Promise<{ workflowId: string }> }) {
  try {
    const { workflowId } = await params;
    const body = await req.json().catch(() => ({}));
    
    // Check if workflow exists and is active
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    if (workflow.state !== 'active') {
      return NextResponse.json({ error: 'Workflow is not active' }, { status: 400 });
    }

    // Add to BullMQ
    await enqueueWorkflow(workflowId, body);

    return NextResponse.json({ success: true, message: 'Webhook received and workflow queued' }, { status: 200 });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
