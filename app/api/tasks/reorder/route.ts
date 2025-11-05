import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { tasks } = await request.json();

    if (!Array.isArray(tasks)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const updatedTasks = await prisma.$transaction(
      tasks.map((task: { id: string; order: number }) =>
        prisma.task.update({
          where: {
            id: task.id,
          },
          data: {
            order: task.order,
          },
        })
      )
    );

    return NextResponse.json(updatedTasks);
  } catch (error) {
    console.error('Failed to reorder tasks:', error);
    return NextResponse.json({ error: 'Failed to reorder tasks' }, { status: 500 });
  }
}
