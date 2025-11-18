from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

# создание бд и таблицы
def init_db():
    conn = sqlite3.connect('users.db')

    cursor = conn.cursor()
    
    # создать таблицу пользователей, если ее не существует
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE
        )
    ''')
    
    # тестовые пользователи
    cursor.execute("SELECT COUNT(*) FROM users")

    if cursor.fetchone()[0] == 0:
        cursor.execute("INSERT INTO users (name, email) VALUES (?, ?)", 
                      ('Дарья Цуркина', 'daria@gmail.com'))
        cursor.execute("INSERT INTO users (name, email) VALUES (?, ?)", 
                      ('Олеся Иванченко', 'olesya@mail.ru'))
        cursor.execute("INSERT INTO users (name, email) VALUES (?, ?)", 
                      ('Стас Шеминов', 'stasprod@gmail.com'))
        print("Добавлены тестовые пользователи")
    
    conn.commit()
    conn.close()

    print("База данных инициализирована")

with app.app_context():
    init_db()


# получение всех пользователей
@app.route('/users', methods=['GET'])

def get_all_users():
    try:
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        
        cursor.execute("SELECT id, name, email FROM users")
        users = cursor.fetchall()
        
        # преобразование в список словарей
        users_list = []
        for user in users:
            users_list.append({
                'id': user[0],
                'name': user[1],
                'email': user[2]
            })
        
        conn.close()
        return jsonify(users_list)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# получение пользователя по ID
@app.route('/users/<int:user_id>', methods=['GET'])

def get_user(user_id):
    try:
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        
        cursor.execute("SELECT id, name, email FROM users WHERE id = ?", (user_id,))
        user = cursor.fetchone()
        
        conn.close()
        
        if user:
            return jsonify({
                'id': user[0],
                'name': user[1],
                'email': user[2]
            })
        else:
            return jsonify({'error': 'Пользователь не найден'}), 404
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# добавление нового пользователя
@app.route('/users', methods=['POST'])
def add_user():
    try:
        data = request.get_json()
        
        # проверка наличия всех нужных полей
        if not data or 'name' not in data or 'email' not in data:
            return jsonify({'error': 'Необходимы поля name и email'}), 400
        
        name = data['name']
        email = data['email']
        
        # проверка заполненности полей
        if not name.strip() or not email.strip():
            return jsonify({'error': 'Поля name и email не могут быть пустыми'}), 400
        
        conn = sqlite3.connect('users.db')
        cursor = conn.cursor()
        
        # попытка добавить пользователя
        try:
            cursor.execute("INSERT INTO users (name, email) VALUES (?, ?)", 
                          (name, email))
            user_id = cursor.lastrowid
            
            conn.commit()
            conn.close()
            
            print(f"Добавлен новый пользователь: {name} ({email})")
            
            # вернуть созданного пользователя
            return jsonify({
                'id': user_id,
                'name': name,
                'email': email
            }), 201
            
        except sqlite3.IntegrityError:
            conn.close()
            return jsonify({'error': 'Пользователь с таким email уже существует'}), 400
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# проверка работы сервера
@app.route('/')
def home():
    return jsonify({'message': 'Flask сервер работает!', 'endpoints': ['/users', '/users/<id>']})

if __name__ == '__main__':

    print("Запуск Flask сервера...")

    print("Сервер будет доступен по адресу: http://localhost:5000")

    print("Для остановки сервера нажмите Ctrl+C")
    
    app.run(debug=True, port=5000)