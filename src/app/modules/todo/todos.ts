import { Component } from '@angular/core';
import { TodoService } from './services/todo';
import { takeUntil } from 'rxjs';
import { TodoTable } from './todo-table/todo-table';
import { Todo } from './interfaces/todo'; 
@Component({
  selector: 'app-todos',
  imports: [TodoTable],
  templateUrl: './todos.html',
})
export class Todos {
todos: Todo[] = [];

 constructor(private todoService:TodoService){

 }
  ngOnDestroy(): void {
    this.todoService.unsubscribe.next(true)
  }

 ngOnInit(): void {
   this.fetchTodos();
   this.todoService.todoChange.pipe(takeUntil(this.todoService.unsubscribe)).subscribe({
    next:()=>{
      this.fetchTodos()
    },
    error:()=>{
      alert('failed to fetch Todos, try after some time')
    }
   })
 }

 fetchTodos(){
  this.todoService.fetchTodos().subscribe({
    next:(res:Todo[])=>{
      this.todos = res
   
    },
    error:(err)=>{
   console.log(err)
    }
  })
 }
 

}
