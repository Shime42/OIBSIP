const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");

const pendingList = document.getElementById("pendingList");
const completedList = document.getElementById("completedList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function formatDate(date) {
    return new Date(date).toLocaleString();
}

function render() {

    pendingList.innerHTML = "";
    completedList.innerHTML = "";

    const pending = tasks.filter(task => !task.completed);
    const completed = tasks.filter(task => task.completed);

    document.getElementById("pendingCount").textContent = pending.length;
    document.getElementById("completedCount").textContent = completed.length;

    document.getElementById("pendingEmpty").style.display =
        pending.length ? "none" : "block";

    document.getElementById("completedEmpty").style.display =
        completed.length ? "none" : "block";

    pending.forEach(task => createTask(task, pendingList));
    completed.forEach(task => createTask(task, completedList));

    saveTasks();
}

function createTask(task, list) {

    const li = document.createElement("li");

    if(task.completed){
        li.classList.add("completed");
    }

    const left = document.createElement("div");

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const time = document.createElement("small");

    if(task.completed){
        time.textContent =
            `Added: ${formatDate(task.created)} | Completed: ${formatDate(task.completedTime)}`;
    }else{
        time.textContent =
            `Added: ${formatDate(task.created)}`;
    }

    left.appendChild(text);
    left.appendChild(time);

    const actions = document.createElement("div");
    actions.className = "actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = task.completed
        ? "Undo"
        : "Complete";

    toggleBtn.onclick = () => {
        task.completed = !task.completed;

        if(task.completed){
            task.completedTime = Date.now();
        }else{
            task.completedTime = null;
        }

        render();
    };

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";

    editBtn.onclick = () => {

        const updated = prompt("Edit task:", task.text);

        if(updated !== null && updated.trim() !== ""){
            task.text = updated.trim();
            render();
        }

    };

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    deleteBtn.onclick = () => {

        tasks = tasks.filter(t => t.id !== task.id);

        render();

    };

    actions.append(toggleBtn, editBtn, deleteBtn);

    li.append(left, actions);

    list.appendChild(li);

}

addBtn.onclick = () => {

    const text = input.value.trim();

    if(text === "") return;

    tasks.push({

        id: Date.now(),

        text,

        completed:false,

        created:Date.now(),

        completedTime:null

    });

    input.value="";

    render();

};

input.addEventListener("keypress", e => {

    if(e.key==="Enter"){
        addBtn.click();
    }

});

render();