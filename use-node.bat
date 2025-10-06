@echo off
FOR /F "usebackq delims=" %%v IN (`type .nvmrc`) DO (
    echo Dung Node version: %%v
    nvm use %%v
    call fix-js-assoc.bat
)
ng serve