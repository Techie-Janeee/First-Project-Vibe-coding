document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let todos = JSON.parse(localStorage.getItem('premium-todos')) || [];
    let currentFilter = 'all'; // all, active, completed

    // --- DOM Elements ---
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('date-display');

    // --- Utility ---
    const escapeHTML = (str) => {
        const span = document.createElement('span');
        span.textContent = str;
        return span.innerHTML;
    };

    const updateDate = () => {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    };

    const saveTodos = () => {
        localStorage.setItem('premium-todos', JSON.stringify(todos));
    };

    // --- Core Functions ---
    const addTodo = (text) => {
        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        todos.unshift(newTodo); // Add to beginning
        saveTodos();
        render();
    };

    const toggleTodo = (id) => {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        render();
    };

    const deleteTodo = (id, element) => {
        // Apply fade-out animation class
        element.classList.add('fade-out');
        
        // Wait for animation to finish before removing from DOM and state
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            render();
        }, 300);
    };

    const clearCompleted = () => {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        render();
    };

    // --- Render Logic ---
    const createTodoElement = (todo) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-content" tabindex="0" role="button" aria-label="Toggle task: ${escapeHTML(todo.text)}">
                <div class="checkbox">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;

        const contentDiv = li.querySelector('.todo-content');
        
        // Handle toggling via click
        contentDiv.addEventListener('click', () => toggleTodo(todo.id));
        
        // Handle toggling via Keyboard (Accessibility)
        contentDiv.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleTodo(todo.id);
            }
        });

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTodo(todo.id, li);
        });

        return li;
    };

    const render = () => {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        filteredTodos.forEach(todo => {
            todoList.appendChild(createTodoElement(todo));
        });

        // Update active count correctly
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        // Visually disable clear button if no completed tasks
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
        clearCompletedBtn.style.pointerEvents = hasCompleted ? 'auto' : 'none';
        
        // Show empty state if no todos
        if (todos.length === 0) {
            todoList.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--text-secondary); font-size: 0.95rem;">
                    No tasks yet. Add one above!
                </div>
            `;
        }
    };

    // --- Event Listeners ---
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state class for styling
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Set filter and re-render
            currentFilter = btn.dataset.filter;
            render();
        });
    });

    // --- Initialization ---
    updateDate();
    render();
});
