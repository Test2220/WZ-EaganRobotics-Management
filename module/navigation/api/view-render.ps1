{
    $folder = $WebEvent.Parameters['folder']
    $page   = $WebEvent.Parameters['page']
    $wanted = if ([string]::IsNullOrEmpty($folder)) { "$page.pode" } else { "$folder/$page.pode" }

    $viewsRoot = (Resolve-Path (Join-Path (Get-PodeServerPath) 'views')).Path

    # only render a file that really exists under /views (blocks ../ tricks and typos)
    $match = Get-ChildItem -Path $viewsRoot -Filter '*.pode' -Recurse -File | Where-Object {
        ($_.FullName.Substring($viewsRoot.Length).TrimStart('\', '/') -replace '\\', '/') -eq $wanted
    } | Select-Object -First 1

    if ($null -eq $match) {
        Set-PodeResponseStatus -Code 404
        return
    }

    $view = ($match.FullName.Substring($viewsRoot.Length).TrimStart('\', '/') -replace '\\', '/') -replace '\.pode$', ''
    Write-PodeViewResponse -Path $view
}
