Write-Host "Starting Django backend..." -ForegroundColor Green
Set-Location backend
.\venv\Scripts\python manage.py runserver 8000
