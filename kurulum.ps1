# MAX-FİT — Supabase + Vercel otomatik kurulum
# Çalıştırma (site klasöründe):  powershell -ExecutionPolicy Bypass -File .\kurulum.ps1
# Girdiğiniz gizli bilgiler yalnızca bu bilgisayarda (.env.local) ve Vercel'de saklanır.

$ErrorActionPreference = "Continue"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$OutputEncoding = $utf8
[Console]::OutputEncoding = $utf8
Set-Location -Path $PSScriptRoot

function Read-Secret([string]$prompt) {
  $s = Read-Host -Prompt $prompt -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringAuto($b).Trim() } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
function Step([string]$t) { Write-Host ""; Write-Host "=== $t ===" -ForegroundColor Yellow }
function Fail([string]$t) { Write-Host "HATA: $t" -ForegroundColor Red; exit 1 }

Step "1/6 Bilgiler"
Write-Host "Supabase panelinden: Project Settings > Database > Connection string (URI)  ve  Project Settings > API"
$dbUrl = Read-Secret "Veritabanı bağlantı adresi (postgresql://...)"
if ($dbUrl -notmatch '^postgres(ql)?://') { Fail "Bağlantı adresi postgresql:// ile başlamalı." }
$ref = $null
if ($dbUrl -match 'postgres\.([a-z0-9]{20})[:@]') { $ref = $Matches[1] }
$defUrl = if ($ref) { "https://$ref.supabase.co" } else { "" }
$sbUrl = Read-Host -Prompt "Supabase Project URL [Enter = $defUrl]"
if (-not $sbUrl) { $sbUrl = $defUrl }
if ($sbUrl -notmatch '^https://[a-z0-9]+\.supabase\.co$') { Fail "Project URL https://xxxx.supabase.co biçiminde olmalı." }
$sbKey = Read-Secret "Supabase service_role anahtarı (API sayfasında 'Reveal')"
if ($sbKey.Length -lt 30) { Fail "service_role anahtarı çok kısa görünüyor." }
$adminEmail = Read-Host -Prompt "Yönetim paneli giriş e-postası"
$adminPass = Read-Secret "Yönetim paneli şifresi (en az 12 karakter)"
if ($adminPass.Length -lt 12) { Fail "Şifre en az 12 karakter olmalı." }
$project = Read-Host -Prompt "Vercel proje adı [Enter = maxfit]"
if (-not $project) { $project = "maxfit" }
$siteUrl = Read-Host -Prompt "Sitenin adresi [Enter = https://$project.vercel.app]"
if (-not $siteUrl) { $siteUrl = "https://$project.vercel.app" }
$siteUrl = $siteUrl.TrimEnd("/")
$bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$sessionSecret = [Convert]::ToBase64String($bytes).TrimEnd("=").Replace("+", "-").Replace("/", "_")

Step "2/6 Yerel ayar dosyası (.env.local)"
if (Test-Path .env.local) { Copy-Item .env.local ".env.local.yedek" -Force; Write-Host "Eski dosya .env.local.yedek olarak saklandı." }
@"
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAIL=$adminEmail
ADMIN_PASSWORD=$adminPass
SESSION_SECRET=$sessionSecret
NEXT_PUBLIC_SUPABASE_URL=$sbUrl
SUPABASE_SERVICE_ROLE_KEY=$sbKey
RESEND_API_KEY=
MAIL_FROM=
NOTIFY_EMAIL=
"@ | ForEach-Object { [IO.File]::WriteAllText((Join-Path $PSScriptRoot ".env.local"), $_, $utf8) }
Write-Host "✓ .env.local yazıldı"

Step "3/6 Paketler"
npm install --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { Fail "npm install başarısız." }

Step "4/6 Veritabanı tablosu ve ürün verisi"
$env:DATABASE_URL = $dbUrl
node scripts/apply-schema.mjs
$code = $LASTEXITCODE
Remove-Item Env:\DATABASE_URL
if ($code -ne 0) { Fail "Şema uygulanamadı. Bağlantı adresini ve şifreyi kontrol edin." }
npm run seed
if ($LASTEXITCODE -ne 0) { Fail "Ürün verisi yüklenemedi." }

Step "5/6 Vercel hesabına giriş ve proje"
Write-Host "Tarayıcı açılacak; Vercel hesabınızla girişi onaylayın."
npx --yes vercel@latest login
if ($LASTEXITCODE -ne 0) { Fail "Vercel girişi yapılamadı." }
npx --yes vercel@latest link --yes --project $project
if ($LASTEXITCODE -ne 0) { Fail "Vercel projesi oluşturulamadı/bağlanamadı." }
cmd /c "npx --yes vercel@latest git connect https://github.com/ofitoz93/maxfit.git --yes >nul 2>&1"
if ($LASTEXITCODE -ne 0) { Write-Host "Not: GitHub bağlantısı kurulamadı; Vercel > Project > Settings > Git bölümünden 'maxfit' deposunu bağlayın." -ForegroundColor DarkYellow }

$vars = [ordered]@{
  "NEXT_PUBLIC_SITE_URL"      = $siteUrl
  "ADMIN_EMAIL"               = $adminEmail
  "ADMIN_PASSWORD"            = $adminPass
  "SESSION_SECRET"            = $sessionSecret
  "NEXT_PUBLIC_SUPABASE_URL"  = $sbUrl
  "SUPABASE_SERVICE_ROLE_KEY" = $sbKey
}
foreach ($k in $vars.Keys) {
  foreach ($envName in @("production", "preview")) {
    cmd /c "npx --yes vercel@latest env rm $k $envName --yes >nul 2>&1"
    $tmp = [IO.Path]::GetTempFileName()
    [IO.File]::WriteAllText($tmp, [string]$vars[$k], $utf8)   # satır sonu olmadan
    cmd /c "npx --yes vercel@latest env add $k $envName < `"$tmp`" >nul"
    $code = $LASTEXITCODE
    Remove-Item $tmp -Force
    if ($code -ne 0) { Fail "$k Vercel'e eklenemedi." }
  }
  Write-Host "✓ $k"
}

Step "6/6 Yayına alma"
npx --yes vercel@latest deploy --prod --yes
if ($LASTEXITCODE -ne 0) { Fail "Yayına alma başarısız. Vercel panelindeki derleme kaydına bakın." }

Write-Host ""
Write-Host "Bitti. Site: $siteUrl   Panel: $siteUrl/yonetim" -ForegroundColor Green
Write-Host "Güvenlik: Supabase veritabanı şifrenizi sohbette paylaştıysanız Supabase > Project Settings > Database > Reset database password ile değiştirin." -ForegroundColor Yellow
