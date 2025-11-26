export interface Item {
  readonly done: boolean;
  label: string;
}

export type TodoListData = Item[];
