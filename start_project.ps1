<#
.SYNOPSIS
    EcoTwin AI - Unified Development Server Launcher
.DESCRIPTION
    Safely clears previous orphaned node/uvicorn processes and starts both 
    FastAPI backend and Vite frontend with local network/smartphone exposure.
#>

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "         EcoTwin AI - Platform Development Startup       " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Stop any previous background instances occupying ports 8000, 5173, 5174
Write-Host "[1/4] Checking and clearing previously running servers..." -ForegroundColor Yellow
$occupiedPorts = @(8000, 5173, 5174)
foreach ($targetPort in $occupiedPorts) {
    $connections = Get-NetTCPConnection -LocalPort $targetPort -ErrorAction SilentlyContinue | Where-Object { $_.OwningProcess -gt 4 }
    foreach ($conn in $connections) {
        $processId = $conn.OwningProcess
        Write-Host "  Stopping process PID $processId holding port $targetPort..." -ForegroundColor DarkYellow
        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
    }
}
Start-Sleep -Seconds 1

# 2. Identify Host Machine IPv4 for Smartphone Access
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254*" 
} | Select-Object -First 1).IPAddress

if (-not $ipAddress) { $ipAddress = "127.0.0.1" }

# 3. Start Backend in new window
Write-Host "[2/4] Starting FastAPI backend on http://0.0.0.0:8000..." -ForegroundColor Yellow
$backendCmd = "cd 'D:\FINAL YEAR PROJECT\backend'; .\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $backendCmd

# 4. Start Frontend in new window
Write-Host "[3/4] Starting React + Vite frontend on port 5173..." -ForegroundColor Yellow
$frontendCmd = "cd 'D:\FINAL YEAR PROJECT\frontend'; npm run dev -- --host 0.0.0.0"
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $frontendCmd

Start-Sleep -Seconds 3

Write-Host "[4/4] Servers successfully initiated!" -ForegroundColor Green
Write-Host "----------------------------------------------------------" -ForegroundColor Cyan
Write-Host "  Laptop Access URLs:" -ForegroundColor White
Write-Host "    Student Portal:   http://localhost:5173/login" -ForegroundColor Green
Write-Host "    Teacher Portal:   http://localhost:5173/teacher/login" -ForegroundColor Cyan
Write-Host "    Swagger Docs:     http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Smartphone Access URLs (Same Wi-Fi network):" -ForegroundColor White
Write-Host "    Student Portal:   http://$($ipAddress):5173/login" -ForegroundColor Green
Write-Host "    Teacher Portal:   http://$($ipAddress):5173/teacher/login" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------" -ForegroundColor Cyan
Write-Host "Tip: To close servers, close the respective terminal windows." -ForegroundColor Gray

