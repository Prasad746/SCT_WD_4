/* DATA */
let lists = JSON.parse(localStorage.getItem("lists")) || {}

let currentList = Object.keys(lists)[0] || "Default"

if(!lists[currentList]){
lists[currentList] = []
}

/* DOM */
const listsEl = document.getElementById("lists")
const taskList = document.getElementById("taskList")

/* SAVE */
function save(){
localStorage.setItem("lists", JSON.stringify(lists))
}

/* SAFE TASK ACCESS */
function getTasks(){
if(!lists[currentList]) lists[currentList] = []
return lists[currentList]
}

/* GREETING */
function showGreeting(){

let h = new Date().getHours()
let message = ""

if(h < 12){
message = "🌅 24°C • Soft Morning"
}
else if(h < 17){
message = "☀️ 30°C • Warm Afternoon"
}
else{
message = "🌙 26°C • Cool Evening"
}

document.getElementById("greeting").textContent = message

document.getElementById("today").textContent =
new Date().toDateString()
}

/* LISTS */
function renderLists(){

listsEl.innerHTML = ""

for(let list in lists){

let li = document.createElement("li")
li.textContent = list

li.onclick = ()=>{
currentList = list
renderLists()
renderTasks()
}

if(list === currentList){
li.classList.add("active")
}

listsEl.appendChild(li)
}
}

/* FILTER + SORT */
function processTasks(){

let tasks = getTasks()

let search = document.getElementById("searchInput").value.toLowerCase()
let filter = document.getElementById("filterStatus").value

return tasks
.filter(t => {

let matchSearch = t.name.toLowerCase().includes(search)

let matchFilter =
filter === "all" ||
(filter === "active" && !t.completed) ||
(filter === "completed" && t.completed)

return matchSearch && matchFilter

})
.sort((a,b)=>{

/* incomplete first */
if(a.completed !== b.completed){
return a.completed - b.completed
}

/* then by time */
let t1 = a.time || "23:59"
let t2 = b.time || "23:59"

return t1.localeCompare(t2)

})
}

/* RENDER TASKS */
function renderTasks(){

taskList.innerHTML = ""

let tasks = processTasks()

tasks.forEach(task => {

let li = document.createElement("li")

/* TOP */
let top = document.createElement("div")
top.className = "taskTop"

/* LEFT */
let left = document.createElement("div")
left.className = "taskLeft"

/* CHECKBOX */
let checkbox = document.createElement("input")
checkbox.type = "checkbox"
checkbox.checked = task.completed

checkbox.onchange = ()=>{
task.completed = checkbox.checked
save()
renderTasks()
}

/* TITLE */
let title = document.createElement("input")
title.value = task.name
title.className = "taskTitle"

if(task.completed) title.classList.add("done")

title.onblur = ()=>{
task.name = title.value
save()
}

title.onkeypress = (e)=>{
if(e.key === "Enter") title.blur()
}

left.appendChild(checkbox)
left.appendChild(title)

/* ACTIONS */
let actions = document.createElement("div")
actions.className = "taskActions"

/* DELETE */
let del = document.createElement("button")
del.textContent = "🗑"

del.onclick = ()=>{
let arr = getTasks()
let i = arr.indexOf(task)
arr.splice(i,1)
save()
renderTasks()
}

actions.appendChild(del)

top.appendChild(left)
top.appendChild(actions)

/* META */
let meta = document.createElement("div")
meta.className = "taskMeta"

meta.innerHTML = `
<span>📅 ${task.date || "No date"}</span>
<span>⏰ ${task.time || "No time"}</span>
<span class="priority-${task.priority}">${task.priority}</span>
`

li.appendChild(top)
li.appendChild(meta)

taskList.appendChild(li)

})

/* EMPTY STATE */
document.getElementById("emptyState").style.display =
tasks.length === 0 ? "block" : "none"
}

/* ADD TASK */
function addTask(){

let name = document.getElementById("taskInput").value.trim()
let date = document.getElementById("taskDate").value
let time = document.getElementById("taskTime").value
let priority = document.getElementById("taskPriority").value

if(!name) return

getTasks().push({
name,
date,
time,
priority,
completed:false
})

/* reset inputs */
document.getElementById("taskInput").value = ""
document.getElementById("taskDate").value = ""
document.getElementById("taskTime").value = ""

/* update */
save()
renderTasks()
}

/* EVENTS */
document.getElementById("addTaskBtn").onclick = addTask

document.getElementById("searchInput").oninput = renderTasks
document.getElementById("filterStatus").onchange = renderTasks

document.getElementById("taskInput").addEventListener("keypress", e=>{
if(e.key === "Enter") addTask()
})

document.getElementById("newListBtn").onclick = ()=>{
let name = prompt("List name")
if(!name) return

lists[name] = []
currentList = name

save()
renderLists()
renderTasks()
}

/* INIT */
showGreeting()
renderLists()
renderTasks()