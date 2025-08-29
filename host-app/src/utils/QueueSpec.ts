import { Queue } from './Queue';

describe('A Queue', () => {
  it('should be empty after initialization', () => {
    const queue = new Queue();

    expect(queue.getSize()).toEqual(0);
  });

  it('should enqueue items', () => {
    const queue = new Queue();

    queue.enqueue('one');
    queue.enqueue('two');
    queue.enqueue('one');

    expect(queue.getSize()).toEqual(3);
  });

  it('should dequeue items in FIFO order', () => {
    const queue = new Queue();

    queue.enqueue('one');
    queue.enqueue('two');
    queue.enqueue('three');

    expect(queue.dequeue()).toEqual('one');
    expect(queue.dequeue()).toEqual('two');
    expect(queue.dequeue()).toEqual('three');
    expect(queue.dequeue()).toEqual(undefined);
  });

  it('should peek at the front of the queue without de-queuing it', () => {
    const queue = new Queue();

    queue.enqueue('one');
    queue.enqueue('two');

    expect(queue.peek()).toEqual('one');
    expect(queue.getSize()).toEqual(2);
  });

  it('should be able to clear the queue', () => {
    const queue = new Queue();

    queue.enqueue('one');
    queue.enqueue('two');
    queue.clear();

    expect(queue.peek()).toEqual(undefined);
    expect(queue.getSize()).toEqual(0);
  });

  it('should iterate over the queue', () => {
    const queue = new Queue();

    queue.enqueue('one');
    queue.enqueue('two');
    queue.enqueue('three');

    const queueValues = [];
    for (const queueValue of queue) {
      queueValues.push(queueValue);
    }

    expect(queueValues).toEqual(['one', 'two', 'three']);
  });
});
