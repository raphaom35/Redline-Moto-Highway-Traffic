@echo off
setlocal
call "%ProgramFiles(x86)%\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" >nul
if errorlevel 1 exit /b 1
pushd "%TEMP%"
cl /nologo /W4 /WX /EHsc /std:c++20 "%~dp0SerraTest.cpp" /Fe:RedlineSerraTest.exe && RedlineSerraTest.exe "%~dp0..\Content\Redline\Raio600.bin"
set result=%errorlevel%
popd
exit /b %result%
