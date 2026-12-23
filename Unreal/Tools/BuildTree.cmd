@echo off
setlocal
call "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" >nul
if errorlevel 1 exit /b 1
pushd "%TEMP%"
set "RL_BINARY=%TEMP%\redline-autumn-%RANDOM%.bin"
set "RL_OUTPUT=%~dp0..\..\outono.js"
cl /nologo /W4 /WX /O2 /EHsc /std:c++20 "%~dp0Autumn.cpp" /Fe:RedlineAutumn.exe && RedlineAutumn.exe "%~dp0..\Art\SM_Outono.glb" "%RL_BINARY%"
if errorlevel 1 exit /b 1
powershell -NoProfile -Command "$s=[Convert]::ToBase64String([IO.File]::ReadAllBytes($env:RL_BINARY)); [IO.File]::WriteAllText($env:RL_OUTPUT,'const autumnData='+[char]39+$s+[char]39)"
set result=%errorlevel%
popd
exit /b %result%
