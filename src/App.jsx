import React, { useEffect, useMemo, useState } from "react";
import "animate.css";
import {
  Badge,
  Button,
  Card,
  DatePicker,
  Empty,
  Modal,
  Select,
  Tag,
  Input,
} from "antd";
import { Plus } from "lucide-react";
import moment from "moment";
import { usePlanner } from "./store/usePlanner";

const StatusFilter = ({ value, onChange }) => (
  <Select size="small" value={value} onChange={onChange} style={{ minWidth: 120 }}>
    <Select.Option value="All">All</Select.Option>
    <Select.Option value="Pending">Pending</Select.Option>
    <Select.Option value="inProgress">InProgress</Select.Option>
    <Select.Option value="completed">Completed</Select.Option>
  </Select>
);

const TaskCard = ({ item, onStatus, onDelete }) => (
  <Card hoverable className="!relative !bg-slate-300" >
    <Card.Meta title={item.title} description={null}  />
    {/* Scrollable description area inside the card */}
    <div
      className="mt-2 text-sm text-slate-600 max-h-56 md:max-h-64 overflow-y-auto pr-2"
      style={{ overscrollBehavior: "contain" }}
    >
      {item.description || "There is no description for this task"}
    </div>

    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 ">
      <div className="flex items-center gap-2 bg">
        {item.status === "Pending" && <Tag>{item.status}</Tag>}
        {item.status === "inProgress" && <Tag color="geekblue">{item.status}</Tag>}
        {item.status === "completed" && <Tag color="lime">{item.status}</Tag>}
        <Tag onClick={() => onDelete(item.id)} color="red">Delete</Tag>
      </div>
      <Select
        size="small"
        placeholder="Change Status"
        onChange={(s) => onStatus(item.id, s)}
        style={{ minWidth: 140 }}
        value={item.status}
      >
        <Select.Option value="Pending">Pending</Select.Option>
        <Select.Option value="inProgress">InProgress</Select.Option>
        <Select.Option value="completed">Completed</Select.Option>
      </Select>
    </div>

    <div className="text-xs text-slate-500 mt-2">
      {/* show chosen task date; fallback to createdAt */}
      {item.date
        ? moment(item.date, "YYYY-MM-DD").format("DD MM YYYY")
        : moment(item.createdAt).format("DD:MM:YYYY hh:mm A")}
    </div>
  </Card>
);

const Column = ({ title, color, priority, tasks, onAddClick, onStatus, onDelete }) => {
  const [filter, setFilter] = useState("All");
  const filtered = useMemo(
    () => (filter === "All" ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter]
  );

  return (
    <div style={{ height: "100%", minHeight: 0 }}>
      <Badge.Ribbon text={title} color={color}>
        <div className="bg-white rounded-lg h-full min-h-0 p-4" style={{ overflow: "visible" }}>
          <div className="flex items-center justify-between mb-3">
            <span>Filter status</span>
            <StatusFilter value={filter} onChange={setFilter} />
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10">
              <Empty description={`There is no task added as ${priority} priority`} />
              <Button type="primary" className="mt-3" onClick={onAddClick} icon={<Plus />}>
                Add task
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {filtered.map((item) => (
                <div key={item.id} className="relative overflow-visible">
                  <TaskCard item={item} onStatus={onStatus} onDelete={onDelete} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Badge.Ribbon>
    </div>
  );
};

const App = () => {
  const { tasks, addTask, deleteTask, updateStatus, deleteAll } = usePlanner();

  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState(moment().format("h:mm:ss a"));

  // Add Task form state (includes date)
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "highest",
    date: moment().format("YYYY-MM-DD"),
  });

  // Header date filter
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const t = setInterval(() => setClock(moment().format("h:mm:ss a")), 1000);
    return () => clearInterval(t);
  }, []);

  const createTask = () => {
    if (!form.title || !form.description || !form.date) return;
    addTask({
      title: form.title,
      description: form.description,
      priority: form.priority,
      date: form.date, // store task date for filtering
    });
    setOpen(false);
    setForm({
      title: "",
      description: "",
      priority: "highest",
      date: moment().format("YYYY-MM-DD"),
    });
  };

  // Apply date filter first
  const visibleTasks = useMemo(() => {
    if (!selectedDate) return tasks;
    return tasks.filter((t) => t.date === selectedDate);
  }, [tasks, selectedDate]);

  // Derived lists
  const highest = visibleTasks.filter((t) => t.priority === "highest");
  const medium = visibleTasks.filter((t) => t.priority === "medium");
  const lowest = visibleTasks.filter((t) => t.priority === "lowest");
  const completed = visibleTasks.filter((t) => t.status === "completed");

  // Counters reflect filtered view
  const counts = {
    total: visibleTasks.length,
    pending: visibleTasks.filter((t) => t.status === "Pending").length,
    inProgress: visibleTasks.filter((t) => t.status === "inProgress").length,
    completed: visibleTasks.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="bg-gray-100 h-screen overflow-hidden">
      {/* Header */}
      <nav className="text-white bg-gradient-to-r from-rose-500 via-slate-600 to-slate-700 h-[60px] fixed top-0 left-0 w-full flex justify-between items-center px-4 md:px-8">
        <div className="text-xl font-bold">Task Planner</div>
        <div className="flex items-center gap-2">
          <div className="font-bold">{clock}</div>
          {/* Header date filter: choose a day to view tasks */}
          <DatePicker
            placeholder="dd-mm-yyyy"
            value={selectedDate ? moment(selectedDate, "YYYY-MM-DD") : null}
            onChange={(d) => setSelectedDate(d ? moment(d).format("YYYY-MM-DD") : "")}
            allowClear
          />
          <Button type="primary" icon={<Plus />} onClick={() => setOpen(true)}>
            Add task
          </Button>
          <Button danger onClick={deleteAll}>Delete all tasks</Button>
        </div>
      </nav>

      {/* Columns: Highest -> Medium -> Lowest -> Completed */}
      {/* Columns: Highest -> Medium -> Lowest -> Completed */}
{/* Columns: Highest -> Medium -> Lowest -> Completed */}
{/* <section className="fixed top-[60px] left-0 h-[calc(100%-120px)] w-full overflow-x-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 p-4 md:p-8 bg-blue-400"> */}
<section className="fixed top-[60px] left-0 h-[calc(100%-120px)] w-full bg-slate-500 p-4 flex  gap-4 overflow-x-auto overflow-y-hidden">

{/* Highest */}
<div className="min-w-[410px] h-[500px] overflow-hidden rounded-2xl p-4 my-10 ">
  <Badge.Ribbon text="Highest" color="pink">
    <div className="rounded-xl h-full min-h-0 p-4 w-fit bg-white min-w-full">
      <div className="flex items-center justify-between mb-3">
        <span>Filter status</span>
        <StatusFilter value="All" onChange={() => {}} />
      </div>

      {/* Scrollable area */}
      <div className="h-[400px] min-h-full overflow-y-auto pr-2">
        {highest.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Empty description="There is no task added as highest priority" />
            <Button
              type="primary"
              className="mt-3"
              onClick={() => setOpen(true)}
              icon={<Plus />}
            >
              Add task
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {highest.map((item) => (
              <TaskCard
                key={item.id}
                item={item}
                onStatus={updateStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </Badge.Ribbon>
</div>

{/* Medium (jaise tumne diya hai) */}
<div className="min-w-[410px] h-[500px] overflow-hidden rounded-2xl p-4 my-10 ">
  <Badge.Ribbon text="Medium" color="geekblue">
    <div className="rounded-xl h-[500px] min-h-0  p-4 w-fit bg-white min-w-full">
      <div className="flex items-center justify-between mb-3">
        <span>Filter status</span>
        <StatusFilter value="All" onChange={() => {}} />
      </div>

      {/* Scrollable area */}
      <div className="h-[400px] min-h-0 overflow-y-auto pr-2">
        {medium.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Empty description="There is no task added as medium priority" />
            <Button
              type="primary"
              className="mt-3"
              onClick={() => setOpen(true)}
              icon={<Plus />}
            >
              Add task
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {medium.map((item) => (
              <TaskCard
                key={item.id}
                item={item}
                onStatus={updateStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </Badge.Ribbon>
</div>

{/* Lowest */}
<div className="min-w-[410px] h-[500px] overflow-hidden rounded-2xl p-4 my-10">
  <Badge.Ribbon text="Lowest" color="orange">
    <div className="rounded-xl h-[500px] min-h-0 p-4 w-fit bg-white min-w-full">
      <div className="flex items-center justify-between mb-3">
        <span>Filter status</span>
        <StatusFilter value="All" onChange={() => {}} />
      </div>

      {/* Scrollable area */}
      <div className="h-[400px] min-h-0 overflow-y-auto pr-2">
        {lowest.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Empty description="There is no task added as lowest priority" />
            <Button
              type="primary"
              className="mt-3"
              onClick={() => setOpen(true)}
              icon={<Plus />}
            >
              Add task
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {lowest.map((item) => (
              <TaskCard
                key={item.id}
                item={item}
                onStatus={updateStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </Badge.Ribbon>
</div>

{/* Completed */}
<div className="min-w-[400px] h-[500px] overflow-hidden rounded-2xl p-4 my-10">
  <Badge.Ribbon text="Completed" color="green">
    <div className="rounded-xl h-[500px] min-h-0 p-4 w-fit bg-white min-w-full">
      <div className="flex items-center justify-between mb-3">
        <span>Filter</span>
        <Select size="small" value="All completed" disabled style={{ minWidth: 140 }}>
          <Select.Option value="All completed">All completed</Select.Option>
        </Select>
      </div>

      {/* Scrollable area */}
      <div className="h-[400px] min-h-0 overflow-y-auto pr-2">
        {completed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Empty description="There is no completed task" />
          </div>
        ) : (
          <div className="grid gap-4">
            {completed.map((item) => (
              <TaskCard
                key={item.id}
                item={item}
                onStatus={updateStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </Badge.Ribbon>
</div>



</section>



      {/* Footer counters reflect filtered view */}
      <footer className="text-white bg-gradient-to-l from-rose-500 via-slate-600 to-slate-700 h-[60px] fixed bottom-0 left-0 w-full flex items-center justify-between px-4 md:px-8">
        {/* <div>Satyam Sharma | All Rights Reserved</div> */}
        <a href="https://github.com/sharmasatyam121104-devloper" className="hover:underline cursor-pointer ">Satyam Sharma | All Rights Reserved</a>
        <div className="flex items-center gap-4">
          <span>Total: {counts.total}</span>
          <span>Pending: {counts.pending}</span>
          <span>InProgress: {counts.inProgress}</span>
          <span>Completed: {counts.completed}</span>
        </div>
      </footer>

      {/* Add Task modal with date field */}
      <Modal open={open} footer={null} onCancel={() => setOpen(false)} maskClosable={false}>
        <h3 className="text-lg font-semibold mb-3">Add task</h3>
        <div className="flex flex-col gap-3">
          <Input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
          />
          <Input.TextArea
            rows={4}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
          />
          <Select
            value={form.priority}
            onChange={(p) => setForm((s) => ({ ...s, priority: p }))}
            options={[
              { value: "highest", label: "Highest" },
              { value: "medium", label: "Medium" },
              { value: "lowest", label: "Lowest" },
            ]}
          />
          {/* Task date picker */}
          <DatePicker
            value={form.date ? moment(form.date, "YYYY-MM-DD") : null}
            onChange={(d) =>
              setForm((s) => ({ ...s, date: d ? moment(d).format("YYYY-MM-DD") : "" }))
            }
          />
          <Button type="primary" onClick={createTask}>Submit</Button>
        </div>
      </Modal>
    </div>
  );
};

export default App;
