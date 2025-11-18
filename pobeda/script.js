const API_BASE_URL = 'http://localhost:5000';

// показ сообщений
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');

    const alertId = 'alert-' + Date.now();
    
    const alertHTML = `
        <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    alertContainer.innerHTML += alertHTML;
    
    // автоматическое скрытие сообщения через 5 секунд
    setTimeout(() => {
        const alertElement = document.getElementById(alertId);
        if (alertElement) {
            alertElement.remove();
        }
    }, 5000);
}


// загрузка и отображение пользователей
async function loadUsers() {
    try {
        console.log('Загружаем пользователей...');

        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        const users = await response.json();

        console.log('Получены пользователи:', users);
        displayUsers(users);
        
    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
        showAlert('Не удалось загрузить пользователей. Проверьте, запущен ли бэкенд на localhost:5000', 'danger');
        
        // демо-данные для тестирования
        displayDemoData();
    }
}


// отображение пользователей в таблице
function displayUsers(users) {
    const tableBody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Пользователи не найдены(</td></tr>';
        return;
    }
    
    tableBody.innerHTML = users.map(user => `
        <tr onclick="showUserDetail(${user.id})" class="user-row">
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
        </tr>
    `).join('');
}


// показ демо-данных (если бэкенд не доступен)
function displayDemoData() {
    const tableBody = document.getElementById('usersTableBody');

    tableBody.innerHTML = `
        <tr><td colspan="3" class="text-center text-muted">Бэкенд не доступен. Запустите Flask-сервер на localhost:5000</td></tr>
        
        <tr onclick="showDemoDetail()" class="user-row">
            <td>1</td>
            <td>Арсений Попов (демо)</td>
            <td>arsdvatri@example.com</td>
        </tr>

        <tr onclick="showDemoDetail()" class="user-row">
            <td>2</td>
            <td>Сергей Матвиенко (демо)</td>
            <td>tyser_serg@example.com</td>
        </tr>
    `;
}


// показ деталей пользователя
async function showUserDetail(userId) {
    try {
        console.log(`Загружаем детали пользователя ${userId}...`);
        const response = await fetch(`${API_BASE_URL}/users/${userId}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Пользователь не найден');
            }
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        const user = await response.json();
        displayUserDetail(user);
        
    } catch (error) {
        console.error('Ошибка загрузки деталей пользователя:', error);
        showAlert(error.message, 'danger');
    }
}


// показ демо-детали
function showDemoDetail() {
    const modalContent = document.getElementById('userDetailContent');
    
    modalContent.innerHTML = `
        <div class="text-center">
            <p><strong>Это демо-режим</strong></p>
            <p>Для работы с реальными данными запустите бэкенд:</p>
            <code>flask run</code>
            <p class="mt-3">Убедитесь, что Flask-сервер работает на http://localhost:5000</p>
        </div>
    `;
    
    // показать модальное окно
    const modal = new bootstrap.Modal(document.getElementById('userDetailModal'));
    modal.show();
}


// отображение деталей пользователя в модальном окне
function displayUserDetail(user) {
    const modalContent = document.getElementById('userDetailContent');
    
    modalContent.innerHTML = `
        <p><strong>ID:</strong> ${user.id}</p>
        <p><strong>Имя:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Информация загружена:</strong> ${new Date().toLocaleString()}</p>
    `;
    
    // показать модальное окно
    const modal = new bootstrap.Modal(document.getElementById('userDetailModal'));
    modal.show();
}


// добавить нового пользователя
async function addUser() {
    const nameInput = document.getElementById('userName');

    const emailInput = document.getElementById('userEmail');
    
    const name = nameInput.value.trim();

    const email = emailInput.value.trim();
    
    // валидация
    if (!name) {
        showAlert('Пожалуйста, введите имя пользователя', 'warning');
        nameInput.focus();
        return;
    }
    
    if (!email) {
        showAlert('Пожалуйста, введите email', 'warning');
        emailInput.focus();
        return;
    }
    
    if (!isValidEmail(email)) {
        showAlert('Пожалуйста, введите корректный email', 'warning');
        emailInput.focus();
        return;
    }
    
    try {
        console.log('Отправляем нового пользователя...', { name, email });
        
        // отправить POST запрос на бэкенд
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                email: email
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            throw new Error(errorData.error || `Ошибка HTTP: ${response.status}`);
        }
        
        const newUser = await response.json();

        console.log('Пользователь добавлен:', newUser);
        showAlert(`Пользователь "${name}" успешно добавлен!`);
        
        // закрыть модальное окно
        const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
        modal.hide();
        
        // очистить форму
        document.getElementById('addUserForm').reset();
        
        // обнова списка пользователей
        loadUsers();
        
    } catch (error) {
        console.error('Ошибка добавления пользователя:', error);
        
        showAlert(`Не удалось добавить пользователя: ${error.message}`, 'danger');
    }
}


// валидация email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailRegex.test(email);
}


// обработка отправки формы по Enter
function handleFormKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addUser();
    }
}


document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    
    // обработчик Enter для формы
    const formInputs = document.querySelectorAll('#addUserForm input');

    formInputs.forEach(input => {
        input.addEventListener('keypress', handleFormKeyPress);
    });
});
