import { Component, Inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Todo } from '../interfaces/todo';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-todo-forms',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: './todo-forms.html',
  styleUrls: ['./todo-forms.css'],
})
export class TodoForms {
  todoForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<TodoForms>,
    @Inject(MAT_DIALOG_DATA) public data: Todo | null
  ) {}

  ngOnInit(): void {
    this.todoForm = this.fb.group({
      title: [this.data?.title || '', Validators.required],
      description: [this.data?.description || '', Validators.required],
      isCompleted: [this.data?.isCompleted || false],
    });
  }

  submit() {
    if (this.todoForm.valid) {
      this.dialogRef.close({ ...this.todoForm.value, id: this.data?.id });
    }
  }

  close() {
    this.dialogRef.close();
  }
}
