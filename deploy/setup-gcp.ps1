# One-time setup for the owner of jizhang495/camwalk. Review before running.
# Never run this from CI. It changes IAM in the camwalk project.
$ErrorActionPreference = 'Stop'
$project = 'camwalk'
$vm = 'camwalk-live'
$zone = 'europe-west2-b'
$sa = "camwalk-release@$project.iam.gserviceaccount.com"
$repository = 'jizhang495/camwalk'
$repoId = '1499189613'
$ownerId = '65609744'
$pool = 'camwalk-actions'

function Invoke-CamWalkGcloud {
    & gcloud.cmd @args --configuration=camwalk-prod --project=camwalk --quiet
    if ($LASTEXITCODE -ne 0) { throw "gcloud failed. Inspect the last command before continuing." }
}

$number = Invoke-CamWalkGcloud projects describe $project '--format=value(projectNumber)'
$ip = Invoke-CamWalkGcloud compute instances describe $vm "--zone=$zone" '--format=value(networkInterfaces[0].networkIP)'
if ($number -notmatch '^\d+$' -or $ip -notmatch '^\d+(\.\d+){3}$') { throw 'Missing project number or internal VM address.' }
$provider = "projects/$number/locations/global/workloadIdentityPools/$pool"
$condition = "assertion.repository_id == '$repoId' && assertion.repository_owner_id == '$ownerId' && assertion.repository == '$repository' && assertion.ref == 'refs/heads/main' && assertion.event_name == 'push' && assertion.environment == 'production' && assertion.workflow_ref == '$repository/.github/workflows/camwalk.yml@refs/heads/main'"

Invoke-CamWalkGcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com
Invoke-CamWalkGcloud iam service-accounts create camwalk-release --display-name='CamWalk production releases'
Invoke-CamWalkGcloud iam workload-identity-pools create $pool --location=global
Invoke-CamWalkGcloud iam workload-identity-pools providers create-oidc github --location=global `
    "--workload-identity-pool=$pool" '--issuer-uri=https://token.actions.githubusercontent.com' `
    '--attribute-mapping=google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' `
    "--attribute-condition=$condition"

# gcloud's IAP SSH lookup needs project and instance discovery, but no VM edit rights.
Invoke-CamWalkGcloud iam roles create camwalkReleaseLookup --title='CamWalk release lookup' `
    '--permissions=compute.projects.get,compute.instances.get,compute.instances.list' --stage=GA
Invoke-CamWalkGcloud projects add-iam-policy-binding $project "--member=serviceAccount:$sa" `
    "--role=projects/$project/roles/camwalkReleaseLookup" --condition=None --format=none
Invoke-CamWalkGcloud compute instances add-iam-policy-binding $vm "--zone=$zone" `
    "--member=serviceAccount:$sa" --role=roles/compute.osLogin --format=none
Invoke-CamWalkGcloud projects add-iam-policy-binding $project "--member=serviceAccount:$sa" `
    --role=roles/iap.tunnelResourceAccessor `
    "--condition=title=CamWalkSSH,expression=destination.port == 22 && destination.ip == '$ip'" --format=none
Invoke-CamWalkGcloud iam service-accounts add-iam-policy-binding $sa `
    "--member=principalSet://iam.googleapis.com/$provider/attribute.repository_id/$repoId" `
    --role=roles/iam.workloadIdentityUser --format=none

$id = Invoke-CamWalkGcloud iam service-accounts describe $sa '--format=value(uniqueId)'
if ($id -notmatch '^\d+$') { throw 'Check the OS Login username manually.' }
Write-Output "VM setup command: bash install-vm.sh sa_$id"
Write-Output "GitHub repository variable CAMWALK_WIF_PROVIDER: $provider/providers/github"
