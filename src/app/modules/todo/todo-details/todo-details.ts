import { Component, Inject } from '@angular/core';
import { Todo } from '../interfaces/todo';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-todo-details',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ],
  templateUrl: './todo-details.html',
  styleUrls: ['./todo-details.css']
})
export class TodoDetails {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Todo,
    private dialogRef: MatDialogRef<TodoDetails>
  ) {}

  close() {
    this.dialogRef.close();
  }
}
