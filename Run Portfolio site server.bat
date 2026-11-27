@echo off
setlocal EnableExtensions
title Portfolio Site Server
cd /d "%~dp0"

echo ============================================
echo   Rajarshi Portfolio Site - Local Server
echo ============================================
echo.

:: Find an available port starting from 8080
set "PORT=8080"
for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "for($p=8080;$p -le 8099;$p++){try{$l=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,$p);$l.Start();$l.Stop();Write-Output $p;break}catch{}}"`) do set "PORT=%%P"

set "URL=http://localhost:%PORT%/index.html"
echo Starting server at http://localhost:%PORT%
echo Press Ctrl+C or close this window to stop the server.
echo.

:: Open browser shortly after server starts
start "" cmd /c "ping -n 2 127.0.0.1 >nul && start %URL%"

:: 1. Try Python 3
where python >nul 2>&1
if %errorlevel%==0 (
  python -c "import sys; sys.exit(0 if sys.version_info[0]>=3 else 1)" >nul 2>&1
  if %errorlevel%==0 (
    echo [Runtime: Python 3]
    python -c "import mimetypes, http.server, socketserver; mimetypes.add_type('application/javascript', '.js'); mimetypes.add_type('text/css', '.css'); Handler = http.server.SimpleHTTPRequestHandler; Handler.extensions_map.update({'.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}); socketserver.TCPServer.allow_reuse_address = True; httpd = socketserver.TCPServer(('127.0.0.1', %PORT%), Handler); httpd.serve_forever()"
    goto :end
  )
)

:: 2. Try Python Launcher (py -3)
where py >nul 2>&1
if %errorlevel%==0 (
  py -3 -c "import sys; sys.exit(0 if sys.version_info[0]>=3 else 1)" >nul 2>&1
  if %errorlevel%==0 (
    echo [Runtime: Python 3 ^(py^)]
    py -3 -c "import mimetypes, http.server, socketserver; mimetypes.add_type('application/javascript', '.js'); mimetypes.add_type('text/css', '.css'); Handler = http.server.SimpleHTTPRequestHandler; Handler.extensions_map.update({'.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml'}); socketserver.TCPServer.allow_reuse_address = True; httpd = socketserver.TCPServer(('127.0.0.1', %PORT%), Handler); httpd.serve_forever()"
    goto :end
  )
)

:: 3. Try Node.js
where node >nul 2>&1
if %errorlevel%==0 (
  echo [Runtime: Node.js]
  node -e "const http=require('http'),fs=require('fs'),path=require('path');const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'};const root=process.cwd();http.createServer((req,res)=>{let u=decodeURIComponent((req.url||'/').split('?')[0]);if(u==='/')u='/index.html';const fp=path.normalize(path.join(root,u));if(!fp.startsWith(root)){res.writeHead(403);return res.end('Forbidden');}fs.readFile(fp,(err,data)=>{if(err){res.writeHead(404);return res.end('Not Found');}const ext=path.extname(fp).toLowerCase();res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream'});res.end(data);});}).listen(%PORT%,'127.0.0.1');"
  goto :end
)

:: 4. Try PHP
where php >nul 2>&1
if %errorlevel%==0 (
  echo [Runtime: PHP]
  php -S localhost:%PORT%
  goto :end
)

:: 5. Fallback: Built-in Windows PowerShell HTTP Server (zero dependencies)
echo [Runtime: Windows PowerShell]
powershell -NoProfile -ExecutionPolicy Bypass -Command "$root=(Get-Location).Path;$mime=@{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.mjs'='application/javascript; charset=utf-8';'.json'='application/json; charset=utf-8';'.png'='image/png';'.jpg'='image/jpeg';'.jpeg'='image/jpeg';'.gif'='image/gif';'.svg'='image/svg+xml';'.webp'='image/webp';'.ico'='image/x-icon';'.woff'='font/woff';'.woff2'='font/woff2'};$listener=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,%PORT%);$listener.Start();try{while($true){$client=$listener.AcceptTcpClient();try{$stream=$client.GetStream();$reader=New-Object System.IO.StreamReader($stream,[System.Text.Encoding]::ASCII,$false,1024,$true);$reqLine=$reader.ReadLine();if(-not $reqLine){$client.Close();continue};while(($line=$reader.ReadLine()) -and $line -ne ''){};$parts=$reqLine.Split(' ');$rawPath=if($parts.Length -ge 2){$parts[1]}else{'/'};$rel=([Uri]::UnescapeDataString(($rawPath -split '\?')[0])).TrimStart('/');if([string]::IsNullOrEmpty($rel)){$rel='index.html'};$full=[System.IO.Path]::GetFullPath((Join-Path $root $rel));if(-not $full.StartsWith($root,[System.StringComparison]::OrdinalIgnoreCase)){$body=[System.Text.Encoding]::UTF8.GetBytes('Forbidden');$hdr=\"HTTP/1.1 403 Forbidden`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n\";$hb=[System.Text.Encoding]::ASCII.GetBytes($hdr);$stream.Write($hb,0,$hb.Length);$stream.Write($body,0,$body.Length)}elseif(Test-Path $full -PathType Leaf){$ext=[System.IO.Path]::GetExtension($full).ToLowerInvariant();$ct=if($mime.ContainsKey($ext)){$mime[$ext]}else{'application/octet-stream'};$body=[System.IO.File]::ReadAllBytes($full);$hdr=\"HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n\";$hb=[System.Text.Encoding]::ASCII.GetBytes($hdr);$stream.Write($hb,0,$hb.Length);$stream.Write($body,0,$body.Length)}else{$body=[System.Text.Encoding]::UTF8.GetBytes('Not Found');$hdr=\"HTTP/1.1 404 Not Found`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n\";$hb=[System.Text.Encoding]::ASCII.GetBytes($hdr);$stream.Write($hb,0,$hb.Length);$stream.Write($body,0,$body.Length)}}finally{$client.Close()}}}finally{$listener.Stop()}"

:end
echo.
echo Server stopped.
pause
