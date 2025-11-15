// ===========================
// CONFIGURAÇÕES E CONSTANTES
// ===========================
const API_BASE_URL = '/api';
const ENDPOINTS = {
    todos: `${API_BASE_URL}/todos`,
    stats: `${API_BASE_URL}/todos/stats`,
    seed: `${API_BASE_URL}/todos/seed`,
    clearCompleted: `${API_BASE_URL}/todos/completed`,
    health: `${API_BASE_URL}/health`
};

// ===========================
// CLASSES PARA GERENCIAMENTO
// ===========================
class TodoApp {
    constructor() {
        this.todos = [];
        this.filters = {
            status: '',
            priority: '',
            search: ''
        };
        
        this.initializeElements();
        this.bindEvents();
        this.loadTodos();
        this.loadStats();
    }

    // Inicializar elementos DOM
    initializeElements() {
        // Formulário
        this.todoForm = document.getElementById('todo-form');
        
        // Filtros
        this.filterStatus = document.getElementById('filter-status');
        this.filterPriority = document.getElementById('filter-priority');
        this.filterSearch = document.getElementById('filter-search');
        this.clearFiltersBtn = document.getElementById('clear-filters');
        
        // Lista e estados
        this.todosList = document.getElementById('todos-list');
        this.loadingEl = document.getElementById('loading');
        this.emptyStateEl = document.getElementById('empty-state');
        
        // Ações
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.seedDataBtn = document.getElementById('seed-data');
        
        // Estatísticas
        this.totalTodosEl = document.getElementById('total-todos');
        this.completedTodosEl = document.getElementById('completed-todos');
        this.pendingTodosEl = document.getElementById('pending-todos');
        
        // Toast e Modal
        this.toastEl = document.getElementById('toast');
        this.confirmModal = document.getElementById('confirm-modal');
        this.confirmMessage = document.getElementById('confirm-message');
        this.confirmOk = document.getElementById('confirm-ok');
        this.confirmCancel = document.getElementById('confirm-cancel');
    }

    // Vincular eventos
    bindEvents() {
        // Formulário
        this.todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        
        // Filtros
        this.filterStatus.addEventListener('change', () => this.applyFilters());
        this.filterPriority.addEventListener('change', () => this.applyFilters());
        this.filterSearch.addEventListener('input', () => this.debounce(() => this.applyFilters(), 300)());
        this.clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        
        // Ações
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.seedDataBtn.addEventListener('click', () => this.seedData());
        
        // Modal
        this.confirmCancel.addEventListener('click', () => this.hideConfirmModal());
        this.confirmModal.addEventListener('click', (e) => {
            if (e.target === this.confirmModal) this.hideConfirmModal();
        });
    }

    // ===========================
    // MÉTODOS DE API
    // ===========================
    
    async apiRequest(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            this.showToast('Erro na comunicação com o servidor', 'error');
            throw error;
        }
    }

    async loadTodos() {
        this.showLoading(true);
        try {
            const response = await this.apiRequest(ENDPOINTS.todos);
            this.todos = response.data || [];
            this.renderTodos();
            this.loadStats();
        } catch (error) {
            this.showToast('Erro ao carregar tarefas', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async loadStats() {
        try {
            const response = await this.apiRequest(ENDPOINTS.stats);
            if (response.success && response.data) {
                this.updateStats(response.data);
            }
        } catch (error) {
            console.warn('Erro ao carregar estatísticas:', error);
        }
    }

    async createTodo(todoData) {
        try {
            const response = await this.apiRequest(ENDPOINTS.todos, {
                method: 'POST',
                body: JSON.stringify(todoData)
            });
            
            if (response.success) {
                this.showToast('Tarefa criada com sucesso!', 'success');
                this.loadTodos();
                return response.data;
            }
        } catch (error) {
            this.showToast('Erro ao criar tarefa', 'error');
            throw error;
        }
    }

    async updateTodo(id, updates) {
        try {
            const response = await this.apiRequest(`${ENDPOINTS.todos}/${id}`, {
                method: 'PUT',
                body: JSON.stringify(updates)
            });
            
            if (response.success) {
                this.showToast('Tarefa atualizada!', 'success');
                this.loadTodos();
                return response.data;
            }
        } catch (error) {
            this.showToast('Erro ao atualizar tarefa', 'error');
            throw error;
        }
    }

    async toggleTodo(id) {
        try {
            const response = await this.apiRequest(`${ENDPOINTS.todos}/${id}/toggle`, {
                method: 'PATCH'
            });
            
            if (response.success) {
                const todo = response.data;
                const message = todo.completed ? 'Tarefa concluída!' : 'Tarefa reaberta!';
                this.showToast(message, 'success');
                this.loadTodos();
                return response.data;
            }
        } catch (error) {
            this.showToast('Erro ao alterar status da tarefa', 'error');
            throw error;
        }
    }

    async deleteTodo(id) {
        try {
            const response = await this.apiRequest(`${ENDPOINTS.todos}/${id}`, {
                method: 'DELETE'
            });
            
            if (response.success) {
                this.showToast('Tarefa removida!', 'success');
                this.loadTodos();
            }
        } catch (error) {
            this.showToast('Erro ao remover tarefa', 'error');
            throw error;
        }
    }

    async clearCompleted() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        if (completedCount === 0) {
            this.showToast('Não há tarefas concluídas para remover', 'warning');
            return;
        }

        const confirmed = await this.showConfirmModal(
            `Deseja remover todas as ${completedCount} tarefas concluídas?`
        );
        
        if (confirmed) {
            try {
                const response = await this.apiRequest(ENDPOINTS.clearCompleted, {
                    method: 'DELETE'
                });
                
                if (response.success) {
                    this.showToast(`${response.data.deletedCount} tarefas removidas!`, 'success');
                    this.loadTodos();
                }
            } catch (error) {
                this.showToast('Erro ao limpar tarefas concluídas', 'error');
            }
        }
    }

    async seedData() {
        const confirmed = await this.showConfirmModal(
            'Deseja criar tarefas de exemplo? Isso pode adicionar várias tarefas à sua lista.'
        );
        
        if (confirmed) {
            try {
                const response = await this.apiRequest(ENDPOINTS.seed, {
                    method: 'POST'
                });
                
                if (response.success) {
                    this.showToast(`${response.data.createdCount} tarefas de exemplo criadas!`, 'success');
                    this.loadTodos();
                }
            } catch (error) {
                this.showToast('Erro ao criar dados de exemplo', 'error');
            }
        }
    }

    // ===========================
    // MÉTODOS DE UI
    // ===========================
    
    handleAddTodo(e) {
        e.preventDefault();
        
        const formData = new FormData(this.todoForm);
        const todoData = {
            title: formData.get('title').trim(),
            description: formData.get('description').trim(),
            priority: formData.get('priority') || 'medium',
            category: formData.get('category').trim(),
            dueDate: formData.get('dueDate') || null
        };

        if (!todoData.title) {
            this.showToast('O título da tarefa é obrigatório', 'error');
            return;
        }

        this.createTodo(todoData).then(() => {
            this.todoForm.reset();
        }).catch(() => {
            // Erro já tratado na função createTodo
        });
    }

    renderTodos() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.showEmptyState(true);
            this.todosList.innerHTML = '';
            return;
        }

        this.showEmptyState(false);
        this.todosList.innerHTML = filteredTodos.map(todo => this.createTodoHTML(todo)).join('');
        
        // Vincular eventos dos botões
        this.bindTodoEvents();
    }

    createTodoHTML(todo) {
        const dueDate = todo.dueDate ? new Date(todo.dueDate) : null;
        const isOverdue = dueDate && dueDate < new Date() && !todo.completed;
        const formattedDate = dueDate ? this.formatDate(dueDate) : '';

        return `
            <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <div class="todo-header">
                    <div class="todo-info">
                        <h4 class="todo-title">${this.escapeHtml(todo.title)}</h4>
                        ${todo.description ? `<p class="todo-description">${this.escapeHtml(todo.description)}</p>` : ''}
                        
                        <div class="todo-meta">
                            <span class="todo-priority ${todo.priority}">
                                <i class="fas ${this.getPriorityIcon(todo.priority)}"></i>
                                ${this.getPriorityLabel(todo.priority)}
                            </span>
                            
                            ${todo.category ? `
                                <span class="todo-category">
                                    <i class="fas fa-tag"></i>
                                    ${this.escapeHtml(todo.category)}
                                </span>
                            ` : ''}
                            
                            ${formattedDate ? `
                                <span class="todo-date ${isOverdue ? 'overdue' : ''}">
                                    <i class="fas fa-calendar-alt"></i>
                                    ${formattedDate}
                                    ${isOverdue ? '(Vencida)' : ''}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="todo-actions">
                        <button class="btn-toggle ${todo.completed ? 'completed' : ''}" 
                                data-id="${todo.id}" 
                                title="${todo.completed ? 'Marcar como pendente' : 'Marcar como concluída'}">
                            <i class="fas ${todo.completed ? 'fa-undo' : 'fa-check'}"></i>
                        </button>
                        <button class="btn-edit" data-id="${todo.id}" title="Editar tarefa">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" data-id="${todo.id}" title="Remover tarefa">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    bindTodoEvents() {
        // Toggle buttons
        document.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.toggleTodo(id);
            });
        });

        // Delete buttons
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.dataset.id;
                const todo = this.todos.find(t => t.id === id);
                
                const confirmed = await this.showConfirmModal(
                    `Deseja remover a tarefa "${todo?.title}"?`
                );
                
                if (confirmed) {
                    this.deleteTodo(id);
                }
            });
        });

        // Edit buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.editTodo(id);
            });
        });
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        // Preencher o formulário com os dados da tarefa
        document.getElementById('title').value = todo.title;
        document.getElementById('description').value = todo.description || '';
        document.getElementById('priority').value = todo.priority;
        document.getElementById('category').value = todo.category || '';
        
        if (todo.dueDate) {
            const date = new Date(todo.dueDate);
            document.getElementById('dueDate').value = date.toISOString().split('T')[0];
        }

        // Alterar o comportamento do formulário para edição
        this.todoForm.dataset.editId = id;
        const submitBtn = this.todoForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Salvar Alterações';
        submitBtn.className = 'btn-success';

        // Adicionar botão de cancelar
        if (!this.todoForm.querySelector('.btn-cancel-edit')) {
            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn-secondary btn-cancel-edit';
            cancelBtn.innerHTML = '<i class="fas fa-times"></i> Cancelar';
            cancelBtn.addEventListener('click', () => this.cancelEdit());
            submitBtn.parentNode.insertBefore(cancelBtn, submitBtn.nextSibling);
        }

        // Scroll para o formulário
        document.querySelector('.add-todo-section').scrollIntoView({ behavior: 'smooth' });
    }

    cancelEdit() {
        this.todoForm.reset();
        delete this.todoForm.dataset.editId;
        
        const submitBtn = this.todoForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-plus"></i> Adicionar Tarefa';
        submitBtn.className = 'btn-primary';
        
        const cancelBtn = this.todoForm.querySelector('.btn-cancel-edit');
        if (cancelBtn) cancelBtn.remove();
    }

    // Atualizar handleAddTodo para suportar edição
    handleAddTodo(e) {
        e.preventDefault();
        
        const formData = new FormData(this.todoForm);
        const todoData = {
            title: formData.get('title').trim(),
            description: formData.get('description').trim(),
            priority: formData.get('priority') || 'medium',
            category: formData.get('category').trim(),
            dueDate: formData.get('dueDate') || null
        };

        if (!todoData.title) {
            this.showToast('O título da tarefa é obrigatório', 'error');
            return;
        }

        const editId = this.todoForm.dataset.editId;
        
        if (editId) {
            // Modo edição
            this.updateTodo(editId, todoData).then(() => {
                this.cancelEdit();
            }).catch(() => {
                // Erro já tratado
            });
        } else {
            // Modo criação
            this.createTodo(todoData).then(() => {
                this.todoForm.reset();
            }).catch(() => {
                // Erro já tratado
            });
        }
    }

    // ===========================
    // FILTROS E BUSCA
    // ===========================
    
    applyFilters() {
        this.filters.status = this.filterStatus.value;
        this.filters.priority = this.filterPriority.value;
        this.filters.search = this.filterSearch.value.toLowerCase();
        
        this.renderTodos();
    }

    getFilteredTodos() {
        return this.todos.filter(todo => {
            // Filtro por status
            if (this.filters.status !== '') {
                const isCompleted = this.filters.status === 'true';
                if (todo.completed !== isCompleted) return false;
            }

            // Filtro por prioridade
            if (this.filters.priority && todo.priority !== this.filters.priority) {
                return false;
            }

            // Filtro por busca
            if (this.filters.search) {
                const searchText = this.filters.search;
                const matchTitle = todo.title.toLowerCase().includes(searchText);
                const matchDescription = todo.description?.toLowerCase().includes(searchText);
                const matchCategory = todo.category?.toLowerCase().includes(searchText);
                
                if (!matchTitle && !matchDescription && !matchCategory) {
                    return false;
                }
            }

            return true;
        });
    }

    clearFilters() {
        this.filterStatus.value = '';
        this.filterPriority.value = '';
        this.filterSearch.value = '';
        this.filters = { status: '', priority: '', search: '' };
        this.renderTodos();
        this.showToast('Filtros limpos', 'success');
    }

    // ===========================
    // UTILITÁRIOS
    // ===========================
    
    updateStats(stats) {
        this.totalTodosEl.textContent = stats.total || 0;
        this.completedTodosEl.textContent = stats.completed || 0;
        this.pendingTodosEl.textContent = stats.pending || 0;
    }

    showLoading(show) {
        if (show) {
            this.loadingEl.classList.remove('hidden');
            this.emptyStateEl.classList.add('hidden');
        } else {
            this.loadingEl.classList.add('hidden');
        }
    }

    showEmptyState(show) {
        if (show) {
            this.emptyStateEl.classList.remove('hidden');
        } else {
            this.emptyStateEl.classList.add('hidden');
        }
    }

    showToast(message, type = 'success') {
        this.toastEl.textContent = message;
        this.toastEl.className = `toast ${type}`;
        this.toastEl.classList.remove('hidden');
        
        setTimeout(() => {
            this.toastEl.classList.add('hidden');
        }, 4000);
    }

    showConfirmModal(message) {
        return new Promise((resolve) => {
            this.confirmMessage.textContent = message;
            this.confirmModal.classList.remove('hidden');
            
            const handleConfirm = () => {
                this.hideConfirmModal();
                cleanup();
                resolve(true);
            };
            
            const handleCancel = () => {
                this.hideConfirmModal();
                cleanup();
                resolve(false);
            };
            
            const cleanup = () => {
                this.confirmOk.removeEventListener('click', handleConfirm);
                this.confirmCancel.removeEventListener('click', handleCancel);
            };
            
            this.confirmOk.addEventListener('click', handleConfirm);
            this.confirmCancel.addEventListener('click', handleCancel);
        });
    }

    hideConfirmModal() {
        this.confirmModal.classList.add('hidden');
    }

    getPriorityIcon(priority) {
        const icons = {
            urgent: 'fa-exclamation-triangle',
            high: 'fa-arrow-up',
            medium: 'fa-minus',
            low: 'fa-arrow-down'
        };
        return icons[priority] || 'fa-minus';
    }

    getPriorityLabel(priority) {
        const labels = {
            urgent: 'Urgente',
            high: 'Alta',
            medium: 'Média',
            low: 'Baixa'
        };
        return labels[priority] || 'Média';
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(date);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// ===========================
// INICIALIZAÇÃO
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});