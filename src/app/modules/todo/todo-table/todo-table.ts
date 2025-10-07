import { Component, Input, SimpleChanges, ViewChild, AfterViewInit, OnInit, OnChanges } from '@angular/core';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { TodoService } from '../services/todo';
import { Todo } from '../interfaces/todo';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { TodoForms } from '../todo-forms/todo-forms';
import { TodoDetails } from '../todo-details/todo-details';

import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-todo-table',
  standalone: true, 
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  templateUrl: './todo-table.html',
  styleUrls: ['./todo-table.css']
})
export class TodoTable implements OnInit, AfterViewInit, OnChanges {
  @Input() todos: Todo[] = [];
  displayedColumns: string[] = ['id', 'title', 'description', 'isCompleted', 'action'];
  dataSource = new MatTableDataSource<Todo>([]);
  searchSubject = new Subject();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private dialog: MatDialog, private todoService: TodoService) {}

  ngOnInit(): void {
    this.searchSubject
      .pipe(debounceTime(1000), takeUntil(this.todoService.unsubscribe))
      .subscribe((searchText: any) => {
        const filterValue = searchText;
        this.dataSource.filter = filterValue.trim().toLowerCase();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.dataSource = new MatTableDataSource<Todo>(this.todos);
    this.dataSource.paginator = this.paginator;
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  get filteredData() {
    return this.dataSource.filteredData;
  }

  onRowClick(row: Todo) {
    this.dialog.open(TodoDetails, {
      data: row,
      panelClass: 'custom-dialog-container',
      height: '300px',
      width: '450px',
    });
  }

  addTodo(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    const dialogRef = this.dialog.open(TodoForms, {
      width: '400px',
      data: null,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.todoService.addTodo(result).subscribe(() => {
          alert('Todo added successfully');
          this.todoService.todoChange.next(true);
        });
      }
    });
  }

  editTodo(event: Event, row: Todo) {
    event.stopPropagation();
    event.preventDefault();
    const dialogRef = this.dialog.open(TodoForms, {
      width: '400px',
      data: row,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.todoService.updateTodo(result).subscribe(() => {
          alert('Todo updated successfully');
          this.todoService.todoChange.next(true);
        });
      }
    });
  }
}
