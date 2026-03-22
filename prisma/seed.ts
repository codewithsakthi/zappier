import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcryptjs';

dotenv.config();

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL must be set');

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter } as any);

  console.log('🌱 Seeding database...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@zappier.com' },
    update: {},
    create: {
      email: 'demo@zappier.com',
      password: hashedPassword,
      name: 'Demo User',
    },
  });
  console.log(`✅ User created: ${user.email}`);

  // Create a sample workflow
  const workflow = await prisma.workflow.create({
    data: {
      userId: user.id,
      name: 'Webhook → HTTP Request',
      state: 'active',
    },
  });

  // Create workflow steps (trigger → action)
  const actionStep = await prisma.workflowStep.create({
    data: {
      workflowId: workflow.id,
      type: 'action',
      actionId: 'http-request',
      config: JSON.stringify({
        url: 'https://httpbin.org/post',
        method: 'POST',
        body: '{{previousStepData}}',
      }),
      nextStepId: null,
    },
  });

  await prisma.workflowStep.create({
    data: {
      workflowId: workflow.id,
      type: 'trigger',
      actionId: 'webhook-trigger',
      config: '{}',
      nextStepId: actionStep.id,
    },
  });

  console.log(`✅ Workflow created: "${workflow.name}" (${workflow.id})`);
  console.log(`   Webhook URL: POST /api/webhooks/${workflow.id}`);

  // Create a second workflow
  const workflow2 = await prisma.workflow.create({
    data: {
      userId: user.id,
      name: 'Webhook → Email',
      state: 'active',
    },
  });

  const emailStep = await prisma.workflowStep.create({
    data: {
      workflowId: workflow2.id,
      type: 'action',
      actionId: 'email-send',
      config: JSON.stringify({
        to: 'admin@example.com',
        subject: 'Workflow Notification',
        body: 'Received data: {{previousStepData}}',
      }),
      nextStepId: null,
    },
  });

  await prisma.workflowStep.create({
    data: {
      workflowId: workflow2.id,
      type: 'trigger',
      actionId: 'webhook-trigger',
      config: '{}',
      nextStepId: emailStep.id,
    },
  });

  console.log(`✅ Workflow created: "${workflow2.name}" (${workflow2.id})`);
  console.log(`   Webhook URL: POST /api/webhooks/${workflow2.id}`);

  console.log('\n🎉 Seed complete!');
  console.log('   Login: demo@zappier.com / password123');

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});
