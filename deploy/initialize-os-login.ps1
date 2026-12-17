# Run locally as the CamWalk project administrator, never from Actions.
# Only -TemporaryGrant allows changing IAM. No SSH key or service account key is created.
[CmdletBinding()]
param([switch]$TemporaryGrant)

$ErrorActionPreference = 'Stop'
$service = 'camwalk-release@camwalk.iam.gserviceaccount.com'
$options = @('--configuration=camwalk-prod', '--project=camwalk', '--quiet')
$account = & gcloud.cmd config get-value account @options
if ($LASTEXITCODE -ne 0 -or $account -notmatch '^[\w.+-]+@[\w.-]+$' -or $account -like '*.gserviceaccount.com') {
    throw 'Sign in to the camwalk-prod configuration with your administrator account.'
}
$options += "--account=$account"
$id = & gcloud.cmd iam service-accounts describe $service '--format=value(uniqueId)' @options
if ($LASTEXITCODE -ne 0 -or $id -notmatch '^\d+$') { throw 'Cannot verify the release service account.' }

function Get-CamWalkLoginToken {
    # Windows PowerShell wraps native stderr as ErrorRecords. Never echo token output.
    $ErrorActionPreference = 'Continue'
    $result = & gcloud.cmd auth print-access-token @options "--impersonate-service-account=$service" `
        --lifetime=300s --verbosity=error 2>&1
    if ($LASTEXITCODE -eq 0 -and $result -is [string] -and $result -match '^\S+$') { return $result }
    if ("$result" -match 'iam\.serviceAccounts\.getAccessToken') { return $null }
    throw 'Could not obtain a short-lived token. Check your gcloud sign-in and the IAM Credentials API.'
}

$conditionFile = $null
$granted = $false
try {
    $token = Get-CamWalkLoginToken
    if (-not $token) {
        if (-not $TemporaryGrant) {
            throw 'Impersonation is unavailable. Review the temporary grant instructions in deploy/README.md.'
        }
        $expires = [DateTime]::UtcNow.AddMinutes(10).ToString("yyyy-MM-dd'T'HH:mm:ss'Z'")
        $conditionFile = [System.IO.Path]::GetTempFileName()
        $condition = @{
            title = 'CamWalkProfile-' + [Guid]::NewGuid().ToString('N')
            expression = "request.time < timestamp('$expires')"
        }
        $condition | ConvertTo-Json | Set-Content -LiteralPath $conditionFile -Encoding ASCII
        $binding = @($service, "--member=user:$account", '--role=roles/iam.serviceAccountTokenCreator',
            "--condition-from-file=$conditionFile", '--format=none')
        Write-Host "Allowing $account to impersonate only $service until $expires at the latest."
        & gcloud.cmd iam service-accounts add-iam-policy-binding @binding @options
        if ($LASTEXITCODE -ne 0) { throw 'Could not add the time-limited service account binding.' }
        $granted = $true
        Write-Host 'Waiting for Google IAM to propagate the change...'
        for ($attempt = 0; $attempt -lt 24 -and -not $token; $attempt++) {
            Start-Sleep -Seconds 15
            $token = Get-CamWalkLoginToken
        }
        if (-not $token) { throw 'Impersonation did not become available in time.' }
    }

    # Ask OS Login to create or return its own Linux identity in the VM's region.
    $profile = Invoke-RestMethod -Method Post -MaximumRedirection 0 -TimeoutSec 60 `
        -Uri "https://oslogin.googleapis.com/v1/users/$service/projects/camwalk" `
        -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' `
        -Body '{"regions":["europe-west2"]}'
    if ($profile.username -cne "sa_$id") {
        throw 'The returned Linux username does not match the service account. Stop before installing.'
    }
} finally {
    $token = $null
    try {
        if ($granted) {
            & gcloud.cmd iam service-accounts remove-iam-policy-binding @binding @options
            if ($LASTEXITCODE -ne 0) {
                throw "Verify removal of $($condition.title) on $service. Its condition expires at $expires."
            }
            Write-Host 'Temporary IAM binding removed.'
        }
    } finally {
        if ($conditionFile) { Remove-Item -LiteralPath $conditionFile -Force }
    }
}
Write-Output 'Run this in the original administrator SSH window.'
Write-Output "getent passwd $($profile.username) && bash install-vm.sh $($profile.username)"
