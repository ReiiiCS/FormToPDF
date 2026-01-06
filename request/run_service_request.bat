@echo off
echo Starting Service Request Form Setup...

:: Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed or not in PATH
    echo Please install Python 3.x from python.org
    pause
    exit /b 1
)

:: Install required packages
echo Installing required packages...
python -m pip install --disable-pip-version-check tkinter tkcalendar reportlab PyPDF2 pyinstaller >nul 2>&1

:: Create executable using PyInstaller
echo Creating executable...
pyinstaller --onefile --windowed --add-data "request.pdf;." servicereq.py

:: Check if executable was created successfully
if exist "dist\servicereq.exe" (
    echo.
    echo Executable created successfully!
    echo You can find servicereq.exe in the 'dist' folder
    echo.
    
    :: Create a shortcut to the executable on the desktop
    echo Creating shortcut...
    powershell "$WS = New-Object -ComObject WScript.Shell; $SC = $WS.CreateShortcut('%USERPROFILE%\Desktop\Service Request Form.lnk'); $SC.TargetPath = '%CD%\dist\servicereq.exe'; $SC.Save()"
    
    echo.
    echo Setup complete! You can:
    echo 1. Run the program from the 'dist' folder
    echo 2. Use the shortcut created on your desktop
    echo.
    pause
) else (
    echo.
    echo Error: Failed to create executable
    echo Please check if all required files are present
    echo.
    pause
    exit /b 1
)

exit /b 0 