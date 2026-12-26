$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

function Test-PortFree($p) {
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $async = $client.BeginConnect("127.0.0.1", $p, $null, $null)
        $ok = $async.AsyncWaitHandle.WaitOne(300)
        $connected = $false
        if ($ok) {
            try { $client.EndConnect($async); $connected = $client.Connected } catch { $connected = $false }
        }
        $client.Close()
        return (-not $connected)
    } catch {
        return $true
    }
}

# Always pick a free port starting at 5188 so no other project's server is ever used
$port = 5188
while (-not (Test-PortFree $port) -and $port -lt 5220) { $port++ }
$url = "http://localhost:$port"

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  RetailFin Pro - Local Website Launcher" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan

if (-not (Test-Path "node_modules\.bin\vite.cmd")) {
    Write-Host "First-time setup: installing packages (npm install)..." -ForegroundColor Yellow
    npm install
}

# Background job opens the browser ONLY for this RetailFin Pro server once ready
$watcher = {
    param($u)
    for ($i = 0; $i -lt 90; $i++) {
        try {
            $req = [System.Net.WebRequest]::Create($u)
            $req.Timeout = 1000
            $resp = $req.GetResponse()
            $html = ""
            try {
                $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
                $html = $reader.ReadToEnd()
                $reader.Close()
            } catch {}
            $resp.Close()
            if ($html -like "*RetailFin Pro*") {
                Start-Process $u
            }
            break
        } catch {
            Start-Sleep -Milliseconds 1000
        }
    }
}
Start-Job -ScriptBlock $watcher -ArgumentList $url | Out-Null

Write-Host "Starting RetailFin Pro server at $url ..." -ForegroundColor Green
Write-Host "Your browser will open automatically in a few seconds." -ForegroundColor Yellow
Write-Host "To STOP the website, close this window or press Ctrl+C." -ForegroundColor Gray
Write-Host ""

npm run dev -- --port $port --strictPort
