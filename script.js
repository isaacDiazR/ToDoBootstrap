// Gaming TODO App - JavaScript Controller
class GameTodoController {
    constructor() {
        this.apiUrl = 'https://todoapitest.juansegaliz.com/todos';
        this.todos = [];
        this.filteredTodos = [];
        this.currentEditId = null;
        
        this.init();
    }

    async init() {
        this.showLoadingScreen();
        await this.loadQuests();
        this.hideLoadingScreen();
        this.updateStats();
        this.bindEvents();
    }

    showLoadingScreen() {
        document.getElementById('loadingScreen').classList.remove('d-none');
        document.getElementById('gameInterface').classList.add('d-none');
        
        // Simulate loading progress
        setTimeout(() => {
            const progress = document.querySelector('.loading-progress');
            if (progress) {
                progress.style.width = '100%';
            }
        }, 500);
    }

    hideLoadingScreen() {
        setTimeout(() => {
            document.getElementById('loadingScreen').classList.add('d-none');
            document.getElementById('gameInterface').classList.remove('d-none');
        }, 2000);
    }

    bindEvents() {
        // Form submission
        document.getElementById('questForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveQuest();
        });

        // Filter events
        document.getElementById('priorityFilter').addEventListener('change', () => this.filterQuests());
        document.getElementById('statusFilter').addEventListener('change', () => this.filterQuests());

        // Modal reset events
        const questModal = document.getElementById('questModal');
        questModal.addEventListener('hidden.bs.modal', () => this.resetForm());
    }

    // API Methods
    async makeApiRequest(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`Error HTTP! estado: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error de API:', error);
            this.showNotification('¡Conexión fallida! Verifica tu conexión a internet.', 'error');
            throw error;
        }
    }

    // Load all quests (GET)
    async loadQuests() {
        try {
            this.showNotification('Cargando misiones...', 'info');
            const response = await this.makeApiRequest(this.apiUrl);
            
            if (response.code === 200) {
                this.todos = response.data || [];
                this.filteredTodos = [...this.todos];
                this.renderQuests();
                this.updateStats();
                this.showNotification(`¡Cargadas ${this.todos.length} misiones exitosamente!`, 'success');
            } else {
                throw new Error('Error al cargar las misiones');
            }
        } catch (error) {
            console.error('Error loading quests:', error);
            this.showNotification('¡Error al cargar las misiones!', 'error');
            this.renderEmptyState();
        }
    }

    // Create new quest (POST)
    async createQuest(questData) {
        try {
            this.showNotification('Creando nueva misión...', 'info');
            const response = await this.makeApiRequest(this.apiUrl, {
                method: 'POST',
                body: JSON.stringify(questData)
            });

            if (response.code === 200 || response.code === 201) {
                this.showNotification('¡Misión creada exitosamente!', 'success');
                await this.loadQuests(); // Reload to get the latest data
                return true;
            } else {
                throw new Error('Error al crear la misión');
            }
        } catch (error) {
            console.error('Error creating quest:', error);
            this.showNotification('¡Error al crear la misión!', 'error');
            return false;
        }
    }

    // Update quest (PUT)
    async updateQuest(id, questData) {
        try {
            this.showNotification('Actualizando misión...', 'info');
            const response = await this.makeApiRequest(`${this.apiUrl}/${id}`, {
                method: 'PUT',
                body: JSON.stringify(questData)
            });

            if (response.code === 200) {
                this.showNotification('¡Misión actualizada exitosamente!', 'success');
                await this.loadQuests(); // Reload to get the latest data
                return true;
            } else {
                throw new Error('Error al actualizar la misión');
            }
        } catch (error) {
            console.error('Error updating quest:', error);
            this.showNotification('¡Error al actualizar la misión!', 'error');
            return false;
        }
    }

    // Delete quest (DELETE)
    async deleteQuest(id) {
        try {
            this.showNotification('Eliminando misión...', 'info');
            const response = await this.makeApiRequest(`${this.apiUrl}/${id}`, {
                method: 'DELETE'
            });

            if (response.code === 200) {
                this.showNotification('¡Misión eliminada exitosamente!', 'success');
                await this.loadQuests(); // Reload to get the latest data
                return true;
            } else {
                throw new Error('Error al eliminar la misión');
            }
        } catch (error) {
            console.error('Error deleting quest:', error);
            this.showNotification('¡Error al eliminar la misión!', 'error');
            return false;
        }
    }

    // Get single quest (GET by ID)
    async getQuest(id) {
        try {
            const response = await this.makeApiRequest(`${this.apiUrl}/${id}`);
            
            if (response.code === 200) {
                return response.data;
            } else {
                throw new Error('Error al obtener la misión');
            }
        } catch (error) {
            console.error('Error getting quest:', error);
            this.showNotification('¡Error al cargar los detalles de la misión!', 'error');
            return null;
        }
    }

    // UI Methods
    renderQuests() {
        const container = document.getElementById('questsContainer');
        
        if (this.filteredTodos.length === 0) {
            this.renderEmptyState();
            return;
        }

        container.innerHTML = this.filteredTodos.map(todo => this.createQuestCard(todo)).join('');
    }

    createQuestCard(todo) {
        const priorityLabels = {
            1: '🟡 Baja - Misión Secundaria',
            2: '🟠 Media - Misión Principal', 
            3: '🔴 Alta - Batalla de Jefe'
        };

        const priorityClass = `priority-${todo.priority}`;

        return `
            <div class="col-lg-4 col-md-6 col-12">
                <div class="card quest-card ${todo.isCompleted ? 'completed' : ''} h-100" data-id="${todo.id}">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <span class="priority-badge ${priorityClass}">
                            ${priorityLabels[todo.priority] || 'DESCONOCIDA'}
                        </span>
                        <small class="text-muted">ID: ${todo.id}</small>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title text-success gaming-font">${this.escapeHtml(todo.title)}</h5>
                        <p class="card-text text-light">${this.escapeHtml(todo.description || 'Sin descripción disponible')}</p>
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="badge ${todo.isCompleted ? 'bg-success' : 'bg-warning text-dark'}">
                                <i class="bi bi-${todo.isCompleted ? 'check-circle' : 'clock'}"></i>
                                ${todo.isCompleted ? 'Completada' : 'Pendiente'}
                            </span>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="btn-group w-100" role="group">
                            <button class="btn btn-outline-info btn-sm" onclick="gameController.viewQuest(${todo.id})" title="Ver Detalles">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-outline-warning btn-sm" onclick="gameController.editQuest(${todo.id})" title="Editar Misión">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-${todo.isCompleted ? 'secondary' : 'success'} btn-sm" 
                                    onclick="gameController.toggleComplete(${todo.id})" title="${todo.isCompleted ? 'Marcar como Pendiente' : 'Marcar como Completada'}">
                                <i class="bi bi-${todo.isCompleted ? 'arrow-counterclockwise' : 'check'}"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="gameController.confirmDelete(${todo.id})" title="Eliminar Misión">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderEmptyState() {
        const container = document.getElementById('questsContainer');
        container.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="bi bi-controller display-1"></i>
                    <h3 class="text-muted">No se Encontraron Misiones</h3>
                    <p class="text-secondary">¡Comienza tu aventura gaming creando una nueva misión!</p>
                    <button class="btn btn-success btn-lg mt-3" onclick="showCreateModal()">
                        <i class="bi bi-plus-circle me-2"></i>Crear tu Primera Misión
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const totalQuests = this.todos.length;
        const completedQuests = this.todos.filter(todo => todo.isCompleted).length;
        
        document.getElementById('totalQuests').textContent = totalQuests;
        document.getElementById('completedQuests').textContent = completedQuests;
    }

    filterQuests() {
        const priorityFilter = document.getElementById('priorityFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;

        this.filteredTodos = this.todos.filter(todo => {
            const priorityMatch = !priorityFilter || todo.priority.toString() === priorityFilter;
            const statusMatch = !statusFilter || todo.isCompleted.toString() === statusFilter;
            return priorityMatch && statusMatch;
        });

        this.renderQuests();
    }

    // Modal Methods
    showCreateModal() {
        this.currentEditId = null;
        this.resetForm();
        document.getElementById('questModalTitle').innerHTML = '<i class="bi bi-plus-circle me-2"></i>Nueva Misión';
        const modal = new bootstrap.Modal(document.getElementById('questModal'));
        modal.show();
    }

    async editQuest(id) {
        const quest = await this.getQuest(id);
        if (!quest) return;

        this.currentEditId = id;
        document.getElementById('questModalTitle').innerHTML = '<i class="bi bi-pencil me-2"></i>Editar Misión';
        
        // Fill form with current data
        document.getElementById('questId').value = quest.id;
        document.getElementById('questTitle').value = quest.title;
        document.getElementById('questDescription').value = quest.description || '';
        document.getElementById('questPriority').value = quest.priority;
        document.getElementById('questCompleted').checked = quest.isCompleted;

        const modal = new bootstrap.Modal(document.getElementById('questModal'));
        modal.show();
    }

    async viewQuest(id) {
        const quest = await this.getQuest(id);
        if (!quest) return;

        const priorityLabels = {
            1: '🟡 Prioridad Baja - Misión Secundaria',
            2: '🟠 Prioridad Media - Misión Principal',
            3: '🔴 Prioridad Alta - Batalla de Jefe'
        };

        const detailsHtml = `
            <div class="card bg-dark">
                <div class="card-body">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <div class="card bg-secondary">
                                <div class="card-header">
                                    <i class="bi bi-info-circle me-1"></i>Información Básica
                                </div>
                                <div class="card-body">
                                    <p><strong>ID:</strong> <span class="badge bg-info">${quest.id}</span></p>
                                    <p><strong>Título:</strong><br> ${this.escapeHtml(quest.title)}</p>
                                    <p><strong>Estado:</strong> 
                                        <span class="badge ${quest.isCompleted ? 'bg-success' : 'bg-warning text-dark'}">
                                            <i class="bi bi-${quest.isCompleted ? 'check-circle' : 'clock'}"></i>
                                            ${quest.isCompleted ? 'Completada' : 'Pendiente'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card bg-secondary">
                                <div class="card-header">
                                    <i class="bi bi-gear me-1"></i>Detalles de la Misión
                                </div>
                                <div class="card-body">
                                    <p><strong>Prioridad:</strong><br>
                                        <span class="priority-badge priority-${quest.priority}">
                                            ${priorityLabels[quest.priority] || 'Desconocida'}
                                        </span>
                                    </p>
                                    <p><strong>Descripción:</strong><br> 
                                        ${this.escapeHtml(quest.description || 'Sin descripción disponible')}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div class="col-12">
                            <div class="card bg-secondary">
                                <div class="card-header">
                                    <i class="bi bi-clock-history me-1"></i>Historial de Fechas
                                </div>
                                <div class="card-body">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <p><strong>Creada:</strong><br> 
                                                <small class="text-muted">${this.formatDate(quest.createdAt)}</small>
                                            </p>
                                        </div>
                                        <div class="col-md-6">
                                            <p><strong>Última Actualización:</strong><br> 
                                                <small class="text-muted">${this.formatDate(quest.updatedAt)}</small>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('questDetails').innerHTML = detailsHtml;
        const modal = new bootstrap.Modal(document.getElementById('viewQuestModal'));
        modal.show();
    }

    async saveQuest() {
        const formData = {
            title: document.getElementById('questTitle').value.trim(),
            description: document.getElementById('questDescription').value.trim(),
            priority: parseInt(document.getElementById('questPriority').value),
            isCompleted: document.getElementById('questCompleted').checked
        };

        if (!formData.title) {
            this.showNotification('¡El título de la misión es requerido!', 'error');
            return;
        }

        let success = false;
        if (this.currentEditId) {
            success = await this.updateQuest(this.currentEditId, formData);
        } else {
            success = await this.createQuest(formData);
        }

        if (success) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('questModal'));
            modal.hide();
        }
    }

    async toggleComplete(id) {
        const quest = this.todos.find(todo => todo.id === id);
        if (!quest) return;

        const updatedData = {
            title: quest.title,
            description: quest.description,
            priority: quest.priority,
            isCompleted: !quest.isCompleted
        };

        await this.updateQuest(id, updatedData);
    }

    confirmDelete(id) {
        const quest = this.todos.find(todo => todo.id === id);
        if (!quest) return;

        if (confirm(`¿Estás seguro de que quieres eliminar la misión "${quest.title}"?\n\n¡Esta acción no se puede deshacer!`)) {
            this.deleteQuest(id);
        }
    }

    showStatsModal() {
        const totalQuests = this.todos.length;
        const completedQuests = this.todos.filter(todo => todo.isCompleted).length;
        const pendingQuests = totalQuests - completedQuests;
        const completionRate = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;
        
        const priorityStats = {
            1: this.todos.filter(todo => todo.priority === 1).length,
            2: this.todos.filter(todo => todo.priority === 2).length,
            3: this.todos.filter(todo => todo.priority === 3).length
        };

        const statsHtml = `
            <div class="row g-3">
                <div class="col-md-6">
                    <div class="card bg-success text-dark">
                        <div class="card-body text-center">
                            <i class="bi bi-trophy display-4"></i>
                            <h4>${completedQuests}</h4>
                            <p class="mb-0">Misiones Completadas</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card bg-warning text-dark">
                        <div class="card-body text-center">
                            <i class="bi bi-clock display-4"></i>
                            <h4>${pendingQuests}</h4>
                            <p class="mb-0">Misiones Pendientes</p>
                        </div>
                    </div>
                </div>
                <div class="col-12">
                    <div class="card bg-info text-dark">
                        <div class="card-body">
                            <h5><i class="bi bi-bar-chart me-2"></i>Tasa de Completado</h5>
                            <div class="progress" style="height: 30px;">
                                <div class="progress-bar bg-success" role="progressbar" style="width: ${completionRate}%" 
                                     aria-valuenow="${completionRate}" aria-valuemin="0" aria-valuemax="100">
                                    ${completionRate}%
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12">
                    <div class="card bg-secondary">
                        <div class="card-header">
                            <h5 class="mb-0 text-light"><i class="bi bi-pie-chart me-2"></i>Distribución por Prioridad</h5>
                        </div>
                        <div class="card-body">
                            <div class="row text-center">
                                <div class="col-4">
                                    <div class="priority-badge priority-1 w-100 py-2">
                                        🟡 Baja<br><strong>${priorityStats[1]}</strong>
                                    </div>
                                </div>
                                <div class="col-4">
                                    <div class="priority-badge priority-2 w-100 py-2">
                                        🟠 Media<br><strong>${priorityStats[2]}</strong>
                                    </div>
                                </div>
                                <div class="col-4">
                                    <div class="priority-badge priority-3 w-100 py-2">
                                        🔴 Alta<br><strong>${priorityStats[3]}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('questDetails').innerHTML = statsHtml;
        const modal = new bootstrap.Modal(document.getElementById('viewQuestModal'));
        modal.show();
    }

    resetForm() {
        document.getElementById('questForm').reset();
        document.getElementById('questId').value = '';
        this.currentEditId = null;
    }

    // Utility Methods
    async refreshQuests() {
        this.showNotification('Actualizando misiones...', 'info');
        await this.loadQuests();
        this.filterQuests();
    }

    showNotification(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toastContainer');
        
        // Create Bootstrap toast
        const toastId = 'toast-' + Date.now();
        const iconMap = {
            'success': 'check-circle-fill',
            'error': 'exclamation-triangle-fill', 
            'info': 'info-circle-fill',
            'warning': 'exclamation-triangle-fill'
        };
        
        const colorMap = {
            'success': 'text-success',
            'error': 'text-danger',
            'info': 'text-info', 
            'warning': 'text-warning'
        };

        const toastHtml = `
            <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="${duration}">
                <div class="toast-header bg-dark border-bottom border-secondary">
                    <i class="bi bi-${iconMap[type]} ${colorMap[type]} me-2"></i>
                    <strong class="me-auto text-light gaming-font">Gestor de Misiones</strong>
                    <small class="text-muted">${new Date().toLocaleTimeString()}</small>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
                </div>
                <div class="toast-body bg-dark text-light">
                    <i class="bi bi-${iconMap[type]} ${colorMap[type]} me-2"></i>${message}
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', toastHtml);
        
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement);
        
        // Auto remove after hide
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
        
        toast.show();
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    formatDate(dateString) {
        if (!dateString || dateString === '0001-01-01T00:00:00+00:00') {
            return 'No disponible';
        }
        
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES') + ' ' + date.toLocaleTimeString('es-ES');
        } catch (error) {
            return 'Fecha inválida';
        }
    }
}

// Global Functions (called from HTML)
window.showCreateModal = function() {
    gameController.showCreateModal();
};

window.refreshQuests = function() {
    gameController.refreshQuests();
};

window.filterQuests = function() {
    gameController.filterQuests();
};

window.saveQuest = function() {
    gameController.saveQuest();
};

window.showStats = function() {
    gameController.showStatsModal();
};

// Initialize the application
let gameController;
document.addEventListener('DOMContentLoaded', function() {
    gameController = new GameTodoController();
});

// Handle keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+N or Cmd+N to create new quest
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        showCreateModal();
    }
    
    // F5 to refresh (prevent default and use our refresh)
    if (e.key === 'F5') {
        e.preventDefault();
        refreshQuests();
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modal => {
            const instance = bootstrap.Modal.getInstance(modal);
            if (instance) {
                instance.hide();
            }
        });
    }
});

// Handle online/offline status
window.addEventListener('online', function() {
    gameController.showNotification('¡Conexión restaurada! 🎮', 'success');
});

window.addEventListener('offline', function() {
    gameController.showNotification('¡Conexión perdida! Verifica tu internet. 📡', 'error', 5000);
});