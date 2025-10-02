// Elementos DOM
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');
const confirmModal = document.getElementById('confirmModal');
const confirmDeleteBtn = document.getElementById('confirmDelete');
const cancelDeleteBtn = document.getElementById('cancelDelete');
const successAlert = document.getElementById('successAlert');
const errorAlert = document.getElementById('errorAlert');

// Elementos de estatísticas
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');

// Variáveis de estado
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let taskToDelete = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    updateStats();

    // Event Listeners
    taskForm.addEventListener('submit', addTask);
    statusFilter.addEventListener('change', renderTasks);
    priorityFilter.addEventListener('change', renderTasks);
    confirmDeleteBtn.addEventListener('click', deleteTask);
    cancelDeleteBtn.addEventListener('click', () => {
        confirmModal.style.display = 'none';
    });
});

// Função para adicionar tarefa
function addTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    
    // Validar se o título não está vazio
    if (!title.trim()) {
        showAlert(errorAlert, 'Digite um título para a tarefa!');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim(),
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateStats();
    showAlert(successAlert, 'Tarefa adicionada com sucesso!');
    
    // Reset do formulário
    taskForm.reset();
}

// Função para renderizar tarefas
function renderTasks() {
    const statusFilterValue = statusFilter.value;
    const priorityFilterValue = priorityFilter.value;
    
    // Filtrar tarefas
    let filteredTasks = tasks.filter(task => {
        const statusMatch = statusFilterValue === 'all' || 
            (statusFilterValue === 'completed' && task.completed) ||
            (statusFilterValue === 'pending' && !task.completed);
        
        const priorityMatch = priorityFilterValue === 'all' || 
            task.priority === priorityFilterValue;
        
        return statusMatch && priorityMatch;
    });
    
    // Ordenar por prioridade (alta -> média -> baixa) e por data
    filteredTasks.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    // Renderizar tarefas
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div>📝</div>
                <h3>Nenhuma tarefa encontrada</h3>
                <p>Adicione uma nova tarefa para começar</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''} ${task.priority}-priority">
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                <div class="task-meta">
                    <span class="task-priority priority-${task.priority}">
                        ${task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Média' : 'Baixa'} Prioridade
                    </span>
                    <span>${formatDate(task.createdAt)}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="btn ${task.completed ? 'btn-warning' : 'btn-success'} btn-sm" onclick="toggleTask(${task.id})">
                    ${task.completed ? 'Reabrir' : 'Concluir'}
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDelete(${task.id})">
                    Excluir
                </button>
            </div>
        </li>
    `).join('');
}

// Função para escapar HTML (segurança)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Função para formatar data
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('pt-BR');
}

// Função para alternar status da tarefa
function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
    updateStats();
}

// Função para confirmar exclusão
function confirmDelete(id) {
    taskToDelete = id;
    confirmModal.style.display = 'flex';
}

// Função para excluir tarefa
function deleteTask() {
    if (taskToDelete) {
        tasks = tasks.filter(task => task.id !== taskToDelete);
        saveTasks();
        renderTasks();
        updateStats();
        confirmModal.style.display = 'none';
        taskToDelete = null;
    }
}

// Função para atualizar estatísticas
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
}

// Função para salvar tarefas no localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Função para exibir alertas
function showAlert(alertElement, message) {
    if (message) {
        alertElement.textContent = message;
    }
    alertElement.style.display = 'block';
    alertElement.style.animation = 'none';
    void alertElement.offsetWidth; // Trigger reflow
    alertElement.style.animation = 'slideInRight 0.5s ease, fadeOut 0.5s ease 2.5s forwards';
    
    setTimeout(() => {
        alertElement.style.display = 'none';
    }, 3000);
}

// Fechar modal clicando fora
confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
        confirmModal.style.display = 'none';
    }
});