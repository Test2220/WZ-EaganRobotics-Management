# Navigation module routes - loaded automatically by WZ-Server-Core.ps1
#   /api/nav              -> JSON: categories, registered pages (with status) and every .pode file found in /views
#   /view/:page           -> renders views/<page>.pode
#   /view/:folder/:page   -> renders views/<folder>/<page>.pode
# The /view routes only render files that actually exist under /views (whitelisted by directory scan),
# so new .pode files are reachable in a browser without adding a route or restarting.
# Menu entries live in ./module/navigation/pages.json.

Add-PodeRoute -Method Get -Path "/api/nav" -FilePath "./module/navigation/api/nav-model.ps1"
Add-PodeRoute -Method Get -Path "/view/:page" -FilePath "./module/navigation/api/view-render.ps1"
Add-PodeRoute -Method Get -Path "/view/:folder/:page" -FilePath "./module/navigation/api/view-render.ps1"
