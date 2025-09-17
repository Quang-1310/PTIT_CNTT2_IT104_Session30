import React from 'react'
import TodoList from './TodoList'

export default function ManageTodo() {
  return (
    <div style={{width:"50%", display:"flex", flexDirection:"column", alignItems:"center", margin:"auto"}}>
        <h1>Quản lý công việc</h1>    
        <TodoList/>
    </div>
  )
}
