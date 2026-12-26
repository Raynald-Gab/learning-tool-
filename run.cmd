@echo off
rem Runs one exercise:  .\run 1 2   means lesson 1, exercise 2
setlocal enabledelayedexpansion
if "%~2"=="" (
  echo Use it like this:  .\run 1 2     ^(lesson 1, exercise 2^)
  exit /b 1
)
cd /d "%~dp0"
set "BIN="
where javac >nul 2>nul
if errorlevel 1 (
  rem No JDK on the PATH, so use the one inside the VS Code Java extension
  for /d %%d in ("%USERPROFILE%\.vscode\extensions\redhat.java-*") do for /d %%j in ("%%d\jre\*") do if exist "%%j\bin\javac.exe" set "BIN=%%j\bin\"
  if not defined BIN (
    echo Java was not found. Install a JDK, see README.md.
    exit /b 1
  )
)
set "N=0%~1"
set "N=!N:~-2!"
set "FILE="
for /d %%m in ("src\m!N!_*") do for %%f in ("%%m\Ex%~2_*.java") do (
  set "FILE=%%f"
  set "CLASS=%%~nxm.%%~nf"
)
if not defined FILE (
  echo There is no exercise %~1.%~2
  exit /b 1
)
set "OUT=%TEMP%\java-course-classes"
"!BIN!javac" -encoding UTF-8 -d "!OUT!" -sourcepath src "!FILE!" && "!BIN!java" -Djdk.net.unixdomain.tmpdir=. -cp "!OUT!" !CLASS!
