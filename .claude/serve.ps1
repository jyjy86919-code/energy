param([string]$Root, [int]$Port = 8123)
$types = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webp' = 'image/webp' }
$base = [IO.Path]::GetFullPath($Root).TrimEnd('\') + '\'
$l = New-Object Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
"serving on $Port"
while ($l.IsListening) {
  $x = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($x.Request.Url.AbsolutePath).TrimStart('/')
    if ($p -eq '') { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $base $p))
    $t = $types[[IO.Path]::GetExtension($f)]
    if ($f.StartsWith($base) -and $t -and (Test-Path -LiteralPath $f -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($f)
      $x.Response.ContentType = $t
      $x.Response.Headers.Add('Cache-Control', 'no-store')
      $x.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $x.Response.StatusCode = 404 }
  } catch { "error: $_" } finally { $x.Response.Close() }
}
