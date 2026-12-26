@echo off
title RetailFin Pro - Local Website Server
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Website.ps1"
if errorlevel 1 pause
