import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ActionSheetController,
  IonBadge,
  IonButton,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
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
import { TASK_CATEGORY_PRESETS } from '../../../../core/constants/task-categories';
import { Task } from '../../models/task.model';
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
    IonIcon,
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
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly actionSheetCtrl = inject(ActionSheetController);

  readonly categoryPresets = TASK_CATEGORY_PRESETS;

  /** Popover compacto + alineado al select para que no invada el margen derecho. */
  readonly categorySelectPopoverOpts = {
    cssClass: 'category-select-popover-compact',
    side: 'bottom',
    alignment: 'end',
  };

  newTask = '';
  newTaskCategory: string = TASK_CATEGORY_PRESETS[0];

  /** Ligado al filtro del servicio (el segment necesita este modelo, no solo el async). */
  segmentFilter: string = 'all';

  readonly filteredTasks$ = this.taskService.filteredTasks$;
  readonly filterSegmentCategories$ = this.taskService.filterSegmentCategories$;
  readonly hasTasks$ = this.taskService.hasTasks$;

  constructor() {
    this.taskService.categoryFilter$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        this.segmentFilter = v === 'all' ? 'all' : v;
        this.cdr.markForCheck();
      });
  }

  ngOnInit(): void {
    this.taskService.setCategoryFilter('all');
  }

  onFilterSegmentChange(ev: CustomEvent): void {
    const raw = (ev.detail as { value?: string }).value;
    const v = raw === 'all' || raw == null || raw === '' ? 'all' : String(raw);
    this.taskService.setCategoryFilter(v);
    this.segmentFilter = v === 'all' ? 'all' : v;
    this.cdr.markForCheck();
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
    this.cdr.markForCheck();
  }

  /** Usa el estado del checkbox de Ionic (`detail.checked`), no un toggle manual. */
  onCompletedChange(task: Task, ev: Event): void {
    const checked = (ev as CustomEvent<{ checked: boolean }>).detail.checked;
    this.taskService.update(task.id, { completed: checked });
    this.cdr.markForCheck();
  }

  /** Cambiar categoría desde la lista (menú inferior; al crear sigues usando el select). */
  async openChangeCategory(task: Task): Promise<void> {
    const cats = this.categoryOptionsFor(task);
    const sheet = await this.actionSheetCtrl.create({
      header: 'Elegir categoría',
      buttons: [
        ...cats.map((cat) => ({
          text: cat,
          handler: () => {
            this.taskService.update(task.id, { category: cat });
            this.cdr.markForCheck();
          },
        })),
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  private categoryOptionsFor(task: Task): string[] {
    const set = new Set<string>([...this.categoryPresets, task.category]);
    return Array.from(set).filter(Boolean).sort();
  }

  badgeClassForCategory(category: string): string {
    switch (category.toLowerCase()) {
      case 'trabajo':
        return 'cat-badge-trabajo';
      case 'personal':
        return 'cat-badge-personal';
      case 'general':
        return 'cat-badge-general';
      default:
        return 'cat-badge-otra';
    }
  }

  deleteTask(id: string): void {
    this.taskService.delete(id);
    this.cdr.markForCheck();
  }
}
