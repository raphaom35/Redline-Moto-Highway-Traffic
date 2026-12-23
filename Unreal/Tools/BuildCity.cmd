@echo off
setlocal
call "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" >nul
if errorlevel 1 exit /b 1
pushd "%TEMP%"
cl /nologo /W4 /WX /EHsc /std:c++20 "%~dp0CityExport.cpp" /Fe:RedlineCity.exe && RedlineCity.exe "%~dp0..\..\quadras.js"
set result=%errorlevel%
popd
exit /b %result%
