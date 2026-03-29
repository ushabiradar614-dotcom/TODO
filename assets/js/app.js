const cl = console.log;

const BASE_URL = "https://todo-crud-async-await-default-rtdb.firebaseio.com";

const todoForm = document.getElementById('todoForm');
const todoItem = document.getElementById('todoItem');
const addTodoBtn = document.getElementById('addtodoBtn');
const updateTodoBtn = document.getElementById('updatetodoBtn');
const todoList = document.getElementById('todoList');

let todoArr = [];
let EDIT_ID = "";

// ================= GENERIC FETCH =================
const makeApiCall = async (method, endpoint, body = null) => {
  try {
    let options = {
      method,
      headers: { "Content-Type": "application/json" }
    };

    if (body) options.body = JSON.stringify(body);

    let res = await fetch(`${BASE_URL}/${endpoint}.json`, options);

    if (!res.ok) throw new Error("API Error");

    return await res.json();
  } catch (err) {
    console.error(err);
  }
};

// ================= CREATE UI =================
const createLists = (arr) => {
  let result = "";

  arr.forEach(todo => {
    result += `
      <li class="list-group-item d-flex justify-content-between align-items-center" id="${todo.todoId}">
        <strong>${todo.todoItem}</strong>
        <div>
          <i class="fa-solid fa-pen-to-square text-success me-3" onclick="onEdit(this)"></i>
          <i class="fa-solid fa-trash text-danger" onclick="onRemove(this)"></i>
        </div>
      </li>`;
  });

  todoList.innerHTML = result;
};

// ================= GET =================
const fetchTodos = async () => {
  let data = await makeApiCall("GET", "all");

  todoArr = [];

  for (let key in data) {
    todoArr.push({
      ...data[key],
      firebaseId: key
    });
  }

  createLists(todoArr);
};

fetchTodos();

// ================= ADD =================
async function onSubEve(e) {
  e.preventDefault();

  let TODOOBJ = {
    todoItem: todoItem.value,
    todoId: Date.now()
  };

  let res = await makeApiCall("POST", "all", TODOOBJ);

  TODOOBJ.firebaseId = res.name;

  todoArr.push(TODOOBJ);
  createLists(todoArr);

  Swal.fire("Added!", "Todo added successfully", "success");

  todoForm.reset();
}

// ================= DELETE =================
async function onRemove(ele) {
  let li = ele.closest('li');
  let id = li.id;

  let confirmDel = confirm("Are you sure?");
  if (!confirmDel) return;

  let obj = todoArr.find(t => t.todoId == id);

  await makeApiCall("DELETE", `all/${obj.firebaseId}`);

  todoArr = todoArr.filter(t => t.todoId != id);

  li.remove();

  Swal.fire("Deleted!", "Todo removed", "success");
}

// ================= EDIT =================
function onEdit(ele) {
  let li = ele.closest('li');
  EDIT_ID = li.id;

  let obj = todoArr.find(t => t.todoId == EDIT_ID);

  todoItem.value = obj.todoItem;

  addtodoBtn.classList.add('d-none');
  updatetodoBtn.classList.remove('d-none');
}

// ================= UPDATE =================
async function onTodoUpdate() {
  let UPDATE_OBJ = {
    todoItem: todoItem.value,
    todoId: +EDIT_ID
  };

  let obj = todoArr.find(t => t.todoId == EDIT_ID);

  await makeApiCall("PATCH", `all/${obj.firebaseId}`, UPDATE_OBJ);

  let index = todoArr.findIndex(t => t.todoId == EDIT_ID);

  todoArr[index] = { ...UPDATE_OBJ, firebaseId: obj.firebaseId };

  createLists(todoArr);

  addtodoBtn.classList.remove('d-none');
  updatetodoBtn.classList.add('d-none');

  todoForm.reset();

  Swal.fire("Updated!", "Todo updated", "success");
}

// ================= EVENTS =================
todoForm.addEventListener('submit', onSubEve);
updatetodoBtn.addEventListener('click', onTodoUpdate);