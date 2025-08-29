class Node<T> {
  public value: T;
  public next?: Node<T>;

  constructor(value: T) {
    this.value = value;
  }
}

export class Queue<T> {
  private head?: Node<T>;
  private tail: Node<T>;
  private size: number;

  constructor() {
    this.clear();
  }

  public enqueue(value: T) {
    const node = new Node(value);

    if (this.head) {
      this.tail.next = node;
      this.tail = node;
    } else {
      this.head = node;
      this.tail = node;
    }

    this.size++;
  }

  public dequeue(): T {
    const current = this.head;
    if (!current) {
      return;
    }

    this.head = this.head.next;
    this.size--;
    return current.value;
  }

  public peek(): undefined | T {
    if (!this.head) {
      return;
    }

    return this.head.value;
  }

  public clear(): void {
    this.head = undefined;
    this.tail = undefined;
    this.size = 0;
  }

  public getSize(): number {
    return this.size;
  }

  *[Symbol.iterator]() {
    let current = this.head;

    while (current) {
      yield current.value;
      current = current.next;
    }
  }
}
