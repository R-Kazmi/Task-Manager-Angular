import { Component, OnInit, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Task } from '../../model';

@Component({
  selector: 'app-task-manager',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './task-manager.html',
  styleUrl: './task-manager.css',
})
export class TaskManagerComponent implements OnInit {
  tasks = signal<Task[]>([]);
  currentFilter = signal<'all' | 'active' | 'completed'>('all');
  filterOptions: Array<'all' | 'active' | 'completed'> = ['all', 'active', 'completed'];

  filteredTasks = computed(() => {
    const filter = this.currentFilter();
    const allTasks = this.tasks();

    switch (filter) {
      case 'active':
        return allTasks.filter((task) => !task.completed);
      case 'completed':
        return allTasks.filter((task) => task.completed);
      default:
        return allTasks;
    }
  });

  totalTasks = computed(() => this.tasks().length);
  completedTasks = computed(() => this.tasks().filter((t) => t.completed).length);
  activeTasks = computed(() => this.tasks().filter((t) => !t.completed).length);

  taskForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      priority: ['medium'],
    });
    effect(() => {
      const currentTasks = this.tasks();
      if (currentTasks.length > 0) {
        localStorage.setItem('angular-tasks', JSON.stringify(currentTasks));
      }
    });
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    const savedTasks = localStorage.getItem('angular-tasks');
    if (savedTasks) {
      this.tasks.set(JSON.parse(savedTasks));
    } else {
      this.loadSampleData();
    }
  }

  loadSampleData(): void {
    const sampleTasks: Task[] = [
      {
        id: Date.now(),
        title: 'Learn Angular Signals',
        description: 'Understand the new reactive primitive in Angular 16+',
        completed: false,
        priority: 'high',
        createdAt: new Date().toISOString(),
      },
      {
        id: Date.now() + 1,
        title: 'Build standalone components',
        description: 'Create components without NgModule',
        completed: true,
        priority: 'medium',
        createdAt: new Date().toISOString(),
      },
    ];
    this.tasks.set(sampleTasks);
  }

  addTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const newTask: Task = {
      id: Date.now(),
      title: this.taskForm.value.title,
      description: this.taskForm.value.description || '',
      completed: false,
      priority: this.taskForm.value.priority,
      createdAt: new Date().toISOString(),
    };

    this.tasks.update((tasks) => [...tasks, newTask]);

    this.taskForm.reset({ priority: 'medium' });
  }

  toggleTask(taskId: number): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    );
  }

  updateTask(updatedTask: Task): void {
    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );
  }

  deleteTask(taskId: number): void {
    this.tasks.update(tasks =>
      tasks.filter(task => task.id !== taskId)
    );
  }

  clearCompleted(): void {
    this.tasks.update(tasks =>
      tasks.filter(task => !task.completed)
    );
  }

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority}`;
  }
}
