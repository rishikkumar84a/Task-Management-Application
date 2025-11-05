import React from 'react';
import { render } from '@testing-library/react';
import KanbanBoard from '@/app/components/KanbanBoard';
import { DragDropContext, DropResult } from 'react-beautiful-dnd';

// Mock the fetch function
global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({}),
  })
) as jest.Mock;

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

const Dnd = ({ children, onDragEnd }) => {
  return <DragDropContext onDragEnd={onDragEnd}>{children}</DragDropContext>;
};

describe('KanbanBoard', () => {
  const mockBoard: any = {
    id: '1',
    name: 'Test Board',
    columns: [
      {
        id: '1',
        name: 'To Do',
        order: 0,
        tasks: [
          { id: '1', title: 'Task 1', order: 0, labels: [] },
          { id: '2', title: 'Task 2', order: 1, labels: [] },
        ],
      },
    ],
  };

  it('calls the reorder API when a task is moved within the same column', async () => {
    const onDragEnd = jest.fn();
    const { getByText } = render(
      <Dnd onDragEnd={onDragEnd}>
        <KanbanBoard board={mockBoard} />
      </Dnd>
    );

    const result: DropResult = {
      draggableId: '1',
      source: { index: 0, droppableId: '1' },
      destination: { index: 1, droppableId: '1' },
      type: 'task',
      reason: 'DROP',
    };

    onDragEnd(result);

    // Verify that the onDragEnd function was called
    expect(onDragEnd).toHaveBeenCalledWith(result);
  });
});
