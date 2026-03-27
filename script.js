const goalInput = document.getElementById("goalInput");
const saveGoalBtn = document.getElementById("saveGoalBtn");
const goalText = document.getElementById("goalText");

const krInput = document.getElementById("krInput");
const addKrBtn = document.getElementById("addKrBtn");
const krList = document.getElementById("krList");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

let tasks = {
  big: [],
  medium: [],
  small: []
};

saveGoalBtn.addEventListener("click", () => {
  goalText.textContent = goalInput.value;
  localStorage.setItem("goal", goalInput.value);
  goalInput.value = "";
});

addKrBtn.addEventListener("click", () => {
  if (krInput.value.trim() !== "") {
    createListItem(krInput.value, krList, false);
    saveKR(krInput.value);
    krInput.value = "";
  }
});

function addTask(type) {
  const inputMap = {
    big: document.getElementById("bigStoneInput"),
    medium: document.getElementById("mediumStoneInput"),
    small: document.getElementById("smallStoneInput")
  };

  const input = inputMap[type];

  if (input.value.trim() !== "") {
    const task = {
      text: input.value,
      done: false
    };

    tasks[type].push(task);
    saveTasks();
    renderTasks();
    input.value = "";
  }
}

function createListItem(text, parent, isTask = true, taskObj = null, type = null, index = null) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;

  if (taskObj && taskObj.done) {
    span.classList.add("completed");
  }

  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "8px";

  if (isTask) {
    const doneBtn = document.createElement("button");
    doneBtn.textContent = "✓";
    doneBtn.onclick = () => {
      tasks[type][index].done = !tasks[type][index].done;
      saveTasks();
      renderTasks();
    };
    actions.appendChild(doneBtn);
  }

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "X";
  deleteBtn.onclick = () => {
    if (isTask) {
      tasks[type].splice(index, 1);
      saveTasks();
      renderTasks();
    } else {
      li.remove();
    }
  };

  actions.appendChild(deleteBtn);
  li.appendChild(span);
  li.appendChild(actions);
  parent.appendChild(li);
}

function renderTasks() {
  document.getElementById("bigList").innerHTML = "";
  document.getElementById("mediumList").innerHTML = "";
  document.getElementById("smallList").innerHTML = "";

  tasks.big.forEach((task, index) => {
    createListItem(task.text, document.getElementById("bigList"), true, task, "big", index);
  });

  tasks.medium.forEach((task, index) => {
    createListItem(task.text, document.getElementById("mediumList"), true, task, "medium", index);
  });

  tasks.small.forEach((task, index) => {
    createListItem(task.text, document.getElementById("smallList"), true, task, "small", index);
  });

  updateProgress();
}

function updateProgress() {
  const allTasks = [...tasks.big, ...tasks.medium, ...tasks.small];
  const doneTasks = allTasks.filter(task => task.done).length;
  const totalTasks = allTasks.length;

  const percent = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  progressFill.style.width = percent + "%";
  progressText.textContent = `${percent}% concluído`;

  if (percent === 100 && totalTasks > 0) {
    showCompletionPostIt();
  } else {
    hideCompletionPostIt();
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveKR(kr) {
  const savedKRs = JSON.parse(localStorage.getItem("krs")) || [];
  savedKRs.push(kr);
  localStorage.setItem("krs", JSON.stringify(savedKRs));
}

function loadData() {
  const savedGoal = localStorage.getItem("goal");
  if (savedGoal) {
    goalText.textContent = savedGoal;
  }

  const savedTasks = JSON.parse(localStorage.getItem("tasks"));
  if (savedTasks) {
    tasks = savedTasks;
  }

  const savedKRs = JSON.parse(localStorage.getItem("krs")) || [];
  savedKRs.forEach(kr => createListItem(kr, krList, false));

  renderTasks();
}

function showCompletionPostIt() {
  let postIt = document.getElementById("completionPostIt");

  if (!postIt) {
    postIt = document.createElement("div");
    postIt.id = "completionPostIt";

    postIt.style.position = "fixed";
    postIt.style.right = "30px";
    postIt.style.top = "180px";
    postIt.style.width = "280px";
    postIt.style.background = "#529e4b";
    postIt.style.color = "#1f2937";
    postIt.style.padding = "20px";
    postIt.style.borderRadius = "18px";
    postIt.style.boxShadow = "0 10px 25px rgba(0,0,0,0.15)";
    postIt.style.zIndex = "9999";
    postIt.style.border = "2px solid #429e65";

    postIt.innerHTML = `
      <h3 style="margin-bottom: 12px; font-size: 20px;">🎉 Parabéns!</h3>
      <p style="margin-bottom: 12px; line-height: 1.5;">
        Você concluiu 100% do seu planejamento.
      </p>
      <button id="downloadPostItBtn" style="
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 10px;
        background: #2563eb;
        color: white;
        font-weight: bold;
        cursor: pointer;
      ">
        Baixar post-it
      </button>
    `;

    document.body.appendChild(postIt);

    document.getElementById("downloadPostItBtn").addEventListener("click", downloadPostIt);
  }

  postIt.style.display = "block";
}

function hideCompletionPostIt() {
  const postIt = document.getElementById("completionPostIt");
  if (postIt) {
    postIt.style.display = "none";
  }
}

function downloadPostIt() {
  const goal = localStorage.getItem("goal") || "Objetivo não definido";

  const allTasks = [...tasks.big, ...tasks.medium, ...tasks.small];
  const doneTasks = allTasks.filter(task => task.done).length;

  const content = `
OKR DAS PEDRAS - META CONCLUÍDA

Objetivo:
${goal}

Progresso:
100% concluído

Resumo:
Você concluiu ${doneTasks} tarefa(s) do seu planejamento.

Parabéns pela sua evolução!
Projeto criado por Jeann Souza.
  `.trim();

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = "post-it-okr-concluido.txt";
  link.click();

  URL.revokeObjectURL(link.href);
}

loadData();