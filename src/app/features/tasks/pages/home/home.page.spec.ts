import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TASK_REPOSITORY } from '../../domain/task-repository.token';
import type { TaskRepositoryPort } from '../../domain/task-repository.port';
import { HomePage } from './home.page';

const repositoryStub: TaskRepositoryPort = {
  loadAll: () => [],
  saveAll: () => {},
};

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TASK_REPOSITORY, useValue: repositoryStub }],
    });
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
