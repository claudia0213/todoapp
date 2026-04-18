import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBadge,
  IonButton,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { FeatureFlagsService } from '../../../../core/services/feature-flags.service';
import { TASK_CATEGORY_PRESETS } from '../../../../core/constants/task-categories';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    IonBadge,
    IonButton,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage implements OnInit {
  private readonly taskService = inject(TaskService);
  readonly featureFlags = inject(FeatureFlagsService);

  readonly categoryPresets = TASK_CATEGORY_PRESETS;

  newTask = '';
  newTaskCategory: string = TASK_CATEGORY_PRESETS[0];

  readonly filteredTasks$ = this.taskService.filteredTasks$;
  readonly categoryFilter$ = this.taskService.categoryFilter$;
  readonly distinctCategories$ = this.taskService.distinctCategories$;

  ngOnInit(): void {
    this.taskService.setCategoryFilter('all');
  }

  onFilterChange(ev: CustomEvent): void {
    const v = (ev.detail as { value: string }).value;
    this.taskService.setCategoryFilter(v === 'all' ? 'all' : String(v));
  }

  addTask(): void {
    const title = this.newTask.trim();
    if (!title) {
      return;
    }
    this.taskService.create({
      title,
      completed: false,
      category: this.newTaskCategory || 'general',
    });
    this.newTask = '';
  }

  toggleTask(id: string): void {
    const t = this.taskService.getById(id);
    if (t) {
      this.taskService.update(id, { completed: !t.completed });
    }
  }

  deleteTask(id: string): void {
    this.taskService.delete(id);
  }
}
