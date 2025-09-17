import React, { useEffect, useState } from "react";
import { List, Checkbox, Typography, Modal, Spin } from "antd";
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from "@ant-design/icons";
import axios from "axios";
import AddTodo from "./AddTodo";
import Swal from "sweetalert2";

const { Text } = Typography;

type TodoType = {
  id: number;
  name: string;
  isCompleted: boolean;
};

const TodoList = () => {
  const [tasks, setTasks] = useState<TodoType[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nameDelete, setNameDelete] = useState<TodoType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalUpdateOpen, setIsModalUpdateOpen] = useState(false);
  const [nameUpdate, setNameUpdate] = useState("");
  const [todoUpdate, setTodoUpdate] = useState<TodoType | null>(null);
  const [error, setError] = useState("");
  

  const showModal = (item: TodoType) => {
    setNameDelete(item);
    setIsModalOpen(true);
  };

  const handleOk = () => {
    if (!nameDelete) return;
    axios.delete(`http://localhost:3000/todoList/${nameDelete.id}`).then(() => {
      setTasks((prev) => prev.filter((task) => task.id !== nameDelete.id));
    });
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showModalUpdate = (item: TodoType) => {
    setNameUpdate(item.name);
    setTodoUpdate(item);
    setIsModalUpdateOpen(true);
  }

  const changeInputModalUpdate = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNameUpdate(event.target.value);
  }

  const handleOkModalUpdate = async () => {
    if(!nameUpdate){
      setError("Tên công việc không được để trống")
      return
    }
    const listTodo = await axios.get("http://localhost:3000/todoList")
    const isExist = listTodo.data.some((todo: { name: string }) => todo.name.toLowerCase() === nameUpdate.toLowerCase());   
    if(isExist){
      setError("Đã tồn tại công việc")
      return
    } 
    axios.patch(`http://localhost:3000/todoList/${todoUpdate?.id}`, {name: nameUpdate})

    setTasks((prev) => prev.map((task) => task.id === todoUpdate?.id ? { ...task, name: nameUpdate } : task))
    setIsModalUpdateOpen(false);
    setError("");
  }

  const handleCancelModalUpdate = () => {
    setIsModalUpdateOpen(false);
  };

  useEffect(() => {
    setIsLoading(true)
    axios.get("http://localhost:3000/todoList")
    .then((response) => setTasks(response.data))
    .finally(() => setIsLoading(false));
  }, []);

  const toggleTask = async (id: number) => {
    const updatedTasks = tasks.map((t) =>
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
    );
    setTasks(updatedTasks);

    const updatedTask = updatedTasks.find((t) => t.id === id);
    if (updatedTask) {
      await axios.patch(`http://localhost:3000/todoList/${id}`, {
        isCompleted: updatedTask.isCompleted,
      });
    }
    const allCompleted = updatedTasks.every((task) => task.isCompleted === true);
    if(allCompleted){
      Swal.fire({
      title: "Tất cả công việc đã hoàn thành",
      icon: "success",
      draggable: true
    });
    }
  };

  const addTask = (newTask: TodoType) => {
    setTasks((prev) => [...prev, newTask]);
  };

  return (
    <>
      <AddTodo onAddSuccess={addTask} />
      {isLoading && <Spin size="large" />}
      <List
        style={{
          width: "70%",
          maxHeight: tasks.length > 5 ? 300 : "auto",
          overflowY: tasks.length > 5 ? "auto" : "visible",
        }}
        dataSource={tasks}
        renderItem={(item) => (
          <List.Item
            actions={[
              <EditOutlined style={{ color: "orange", cursor: "pointer" }} onClick={() => showModalUpdate(item)}/>,
              <DeleteOutlined style={{ color: "red", cursor: "pointer" }} onClick={() => showModal(item)} />,
            ]}
          >
            <Checkbox checked={item.isCompleted} onChange={() => toggleTask(item.id)}>
              {item.isCompleted ? <Text delete>{item.name}</Text> : <Text>{item.name}</Text>}
            </Checkbox>
          </List.Item>
        )}
      />

      <div
        style={{
          width: "70%",
          display: "flex",
          gap: "10px",
          margin: "20px 0",
          justifyContent: "space-between",
        }}
      >
        <button
          style={{
            width: "calc(50% - 10px)",
            padding: "10px 0",
            color: "white",
            backgroundColor: "#f45053",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Xoá công việc hoàn thành
        </button>
        <button
          style={{
            width: "calc(50% - 10px)",
            padding: "10px 0",
            color: "white",
            backgroundColor: "#f45053",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Xoá tất cả công việc
        </button>
      </div>

      <Modal title="Xác nhận" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
        <div style={{ display: "flex", gap: "20px" }}>
          <ExclamationCircleOutlined style={{ color: "red" }} />
          <p>Bạn có chắc chắn muốn xoá công việc {nameDelete?.name} không?</p>
        </div>
      </Modal>

      <Modal title="Sửa công việc" okText="Cập nhật" cancelText="Huỷ" open={isModalUpdateOpen} onOk={handleOkModalUpdate} onCancel={handleCancelModalUpdate}>
        <div>
          <input value={nameUpdate} type="text" style={{width:"100%", padding:"10px", border:"1px solid gray", borderRadius:"5px"}} onChange={changeInputModalUpdate}/> 
          {error && <p style={{color:"red"}}>{error}</p>}
        </div>
      </Modal>
    </>
  );
};

export default TodoList;
