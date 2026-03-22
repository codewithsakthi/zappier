import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAuthUserId } from '@/lib/auth';

export async function GET(req: Request) {
  const userId = getAuthUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const workflows = await prisma.workflow.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { steps: true },
    });
    return NextResponse.json(workflows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch workflows' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const userId = getAuthUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, steps } = await req.json();

    const workflow = await prisma.workflow.create({
      data: {
        userId,
        name,
        state: 'active',
      },
    });

    // Create steps mapping
    let previousStepId = null;
    const createdSteps = [];

    // Iterate backwards to link nextStepId properly
    for (let i = steps.length - 1; i >= 0; i--) {
      const step = steps[i];
      const createdStep = await prisma.workflowStep.create({
        data: {
          workflowId: workflow.id,
          type: step.type,
          actionId: step.actionId,
          config: step.config,
          nextStepId: previousStepId,
        },
      });
      previousStepId = createdStep.id;
      createdSteps.unshift(createdStep);
    }

    return NextResponse.json({ ...workflow, steps: createdSteps }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create workflow' }, { status: 500 });
  }
}
