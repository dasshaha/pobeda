from app import app

if __name__ == '__main__':
    print("Запуск Flask сервера...")
    print("Сервер будет доступен по адресу: http://localhost:5000")
    print("Для остановки сервера нажмите Ctrl+C")
    app.run(debug=True, port=5000)