{
    $root      = Get-PodeServerPath
    $viewsRoot = (Resolve-Path (Join-Path $root 'views')).Path

    $registry = Get-Content -Path (Join-Path $root 'module/navigation/pages.json') -Raw | ConvertFrom-Json

    $settings = $null
    $settingsPath = Join-Path $root 'data/server.json'
    if (Test-Path $settingsPath) {
        $settings = Get-Content -Path $settingsPath -Raw | ConvertFrom-Json
    }

    # modules that are off, worked out the same way the loader in WZ-Server-Core.ps1 does
    $offModules = @{}
    foreach ($name in @($settings.disabledModules)) { if ($name) { $offModules[$name] = "$name module is disabled in data/server.json" } }
    Get-ChildItem -Path (Join-Path $root 'module') -Directory | ForEach-Object {
        $cfgPath = Join-Path $_.FullName 'module.json'
        if (Test-Path $cfgPath) {
            try {
                $cfg = Get-Content -Path $cfgPath -Raw | ConvertFrom-Json
                if ($null -ne $cfg.enabled -and -not [bool]$cfg.enabled) { $offModules[$_.Name] = "$($_.Name) module is disabled in its module.json" }
            } catch { }
        }
    }

    # every .pode file under /views, keyed by "folder/name" (hashtable keys are case-insensitive)
    $files = [ordered]@{}
    Get-ChildItem -Path $viewsRoot -Filter '*.pode' -Recurse -File | Sort-Object FullName | ForEach-Object {
        $rel  = $_.FullName.Substring($viewsRoot.Length).TrimStart('\', '/') -replace '\\', '/'
        $name = $rel -replace '\.pode$', ''
        $files[$name] = [ordered]@{
            view       = $name
            url        = "/view/$name"
            empty      = ($_.Length -eq 0)
            registered = $false
            title      = $null
        }
    }

    $pages = foreach ($p in $registry.pages) {
        $status = 'ok'
        $reason = $null
        if ($p.view) {
            if (-not $files.Contains($p.view)) {
                $status = 'missing'
                $reason = "views/$($p.view).pode does not exist"
            }
            else {
                $files[$p.view].registered = $true
                $files[$p.view].title      = $p.title
                if ($files[$p.view].empty) { $status = 'empty'; $reason = "views/$($p.view).pode is empty" }
            }
        }
        if ($status -eq 'ok' -and $p.module -and $offModules.ContainsKey($p.module)) {
            $status = 'disabled'
            $reason = $offModules[$p.module]
        }
        if ($status -eq 'ok' -and $p.requires) {
            if (-not ($settings -and $settings.($p.requires) -eq $true)) {
                $status = 'disabled'
                $reason = "$($p.requires) is off in data/server.json"
            }
        }

        [ordered]@{
            title       = $p.title
            route       = $p.route
            view        = $p.view
            category    = $p.category
            description = $p.description
            display     = [bool]$p.display
            confirm     = [bool]$p.confirm
            hidden      = [bool]$p.hidden
            requires    = $p.requires
            module      = $p.module
            status      = $status
            reason      = $reason
        }
    }

    Write-PodeJsonResponse -Value @{
        categories = @($registry.categories)
        pages      = @($pages)
        files      = @($files.Values)
    }
}
