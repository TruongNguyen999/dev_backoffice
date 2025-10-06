@echo off
title Start All bePOS backoffice

REM === backoffice ===
start "backoffice" cmd /k "cd /d D:\Projects\bePOS\dev_backoffice && nvm use 12.22.12 && ng serve"
