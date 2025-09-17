import axios from 'axios';
import React, { useState } from 'react'

type TodoType = {
  id: number;
  name: string;
  isCompleted: boolean;
};

type AddTodoProps = {
  onAddSuccess: (newTask: TodoType) => void;
};

export default function AddTodo({ onAddSuccess }: AddTodoProps) {
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
        setName(event.target.value);
    }
    const handleClick = async () => {
        if(name === ""){
            setError("Tên công việc không được để trống");
            return
        }
        try {
            const listTodo = await axios.get("http://localhost:3000/todoList")
            const isExist = listTodo.data.some((todo: { name: string }) => todo.name.toLowerCase() === name.toLowerCase());   
            if(isExist){
                setError("Đã tồn tại công việc")
                return
            } 

            const response = await axios.post("http://localhost:3000/todoList", 
                {name: name, isCompleted: false}
            )   
            setName("");
            setError("");
            onAddSuccess(response.data);
        } catch (error) {
            console.log("Error", error);
        }

    }
  return (
    <>
        <div style={{boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px", display:'flex', flexDirection:"column", gap:"10px", width:"70%", padding:"20px", margin:"20px 0"}}>
            <input style={{padding:"10px", border:"1px solid gray", borderRadius:"5px"}} type="text" placeholder='Nhập tên công việc' onChange={handleInput}/>
            <button style={{padding:"10px", border:"1px solid gray", borderRadius:"5px", color:"white", backgroundColor:"#3e64ed"}} onClick={handleClick}>Thêm công việc</button>
            {error && <p style={{color:"red"}}>{error}</p>}
        </div>

        <div style={{boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px", display:'flex', gap:"10px", width:"70%", padding:"20px", margin:"20px 0", justifyContent:"center"}}>
            <button style={{padding:"10px", border:"1px solid gray", borderRadius:"5px", cursor:"pointer"}}>Tất cả</button>
            <button style={{padding:"10px", border:"1px solid gray", borderRadius:"5px", cursor:"pointer"}}>Hoàn Thành</button>
            <button style={{padding:"10px", border:"1px solid gray", borderRadius:"5px", cursor:"pointer"}}>Đang thực hiện</button>
        </div>
    </>

  )
}


