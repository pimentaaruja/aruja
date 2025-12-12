# Code Signing Guide

Guide for signing the Trading Application installer and executables.

## Table of Contents

1. [Why Code Signing](#why-code-signing)
2. [Certificate Requirements](#certificate-requirements)
3. [Obtaining a Certificate](#obtaining-a-certificate)
4. [Certificate Storage](#certificate-storage)
5. [Signing Process](#signing-process)
6. [Verification](#verification)
7. [Automated Signing](#automated-signing)
8. [Troubleshooting](#troubleshooting)

## Why Code Signing

Code signing provides several benefits:

- **Trust**: Users can verify the software publisher
- **Integrity**: Ensures code hasn't been tampered with
- **SmartScreen**: Avoids Windows Defender SmartScreen warnings
- **Professional**: Demonstrates commitment to quality and security
- **Compliance**: Required for some enterprise deployments

### Without Code Signing

Users will see warnings like:
- "Windows protected your PC"
- "Unknown publisher"
- "This app might harm your device"

These warnings can prevent installations and reduce trust.

### With Code Signing

- Publisher name displayed
- No SmartScreen warnings (after reputation is built)
- Clean installation experience
- Verified identity

## Certificate Requirements

### Technical Requirements

- **Type**: Code Signing Certificate (not SSL/TLS)
- **Key Size**: 2048-bit RSA minimum (4096-bit recommended)
- **Algorithm**: SHA-256 or better
- **Format**: .pfx (PKCS#12) with private key
- **Validity**: Typically 1-3 years
- **Extended Validation**: Optional but recommended for instant reputation

### Certificate Types

1. **Standard Code Signing**
   - Cost: $100-$300/year
   - Requires basic identity verification
   - Takes 1-7 days to issue
   - Reputation builds over time

2. **Extended Validation (EV) Code Signing**
   - Cost: $300-$500/year
   - Requires extensive identity verification
   - Takes 1-14 days to issue
   - Instant SmartScreen reputation
   - Requires hardware token (USB)

## Obtaining a Certificate

### Recommended Certificate Authorities

1. **DigiCert** (https://www.digicert.com/)
   - Most trusted CA
   - Good customer support
   - ~$474/year for EV

2. **Sectigo (formerly Comodo)** (https://sectigo.com/)
   - Affordable option
   - Good reputation
   - ~$179/year standard, ~$359/year EV

3. **GlobalSign** (https://www.globalsign.com/)
   - Well-established
   - Good for international
   - ~$249/year

4. **SSL.com** (https://www.ssl.com/)
   - Budget-friendly
   - Multiple options
   - ~$159/year standard

### Purchase Process

1. **Choose Certificate Type**
   - Standard or EV
   - Consider budget and needs

2. **Provide Information**
   - Company name (must match legal registration)
   - Address
   - Phone number
   - Email address
   - DUNS number (for EV)

3. **Verification**
   - Phone verification
   - Email verification
   - Business documentation (articles of incorporation)
   - For EV: Additional legal verification

4. **Receive Certificate**
   - Download as .pfx file
   - Store password securely
   - Backup in secure location

### For Individual Developers

Some CAs offer certificates for individual developers:
- Sectigo: Personal Code Signing
- Comodo: Individual Code Signing
- Cost: ~$84-$179/year

Requirements:
- Government-issued ID
- Proof of address
- Notarization may be required

## Certificate Storage

### File-Based Certificates (.pfx)

**Secure Storage:**
1. Store .pfx file in encrypted location
2. Use strong password (20+ characters)
3. Limit file system permissions
4. Regular backups to secure location

**Never:**
- Commit to version control
- Store in cloud without encryption
- Share via email
- Use weak passwords

### Hardware Tokens (EV Certificates)

- USB token provided by CA
- Certificate stored in hardware
- Requires PIN to use
- Cannot be extracted or copied
- Keep in secure location
- Have backup token if possible

### Azure Key Vault (Enterprise)

- Store certificate in Azure Key Vault
- Use managed identity for access
- Audit all signing operations
- Automatic rotation support
- Cost: ~$0.03 per signing operation

## Signing Process

### Prerequisites

Install Windows SDK to get signtool.exe:
- Download: https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/
- Or install via Visual Studio Installer

Verify installation:
```bash
signtool /?
```

### Signing the Application Executable

```bash
signtool sign ^
  /f "C:\path\to\certificate.pfx" ^
  /p "certificate-password" ^
  /tr http://timestamp.digicert.com ^
  /td SHA256 ^
  /fd SHA256 ^
  /d "Trading Application" ^
  /du "https://your-website.com" ^
  "C:\path\to\TradingApp.exe"
```

**Parameters:**
- `/f` - Certificate file path
- `/p` - Certificate password
- `/tr` - Timestamp server URL (RFC 3161)
- `/td` - Timestamp digest algorithm
- `/fd` - File digest algorithm
- `/d` - Description
- `/du` - Product URL

### Signing the MSI Installer

```bash
signtool sign ^
  /f "C:\path\to\certificate.pfx" ^
  /p "certificate-password" ^
  /tr http://timestamp.digicert.com ^
  /td SHA256 ^
  /fd SHA256 ^
  /d "Trading Application Setup" ^
  /du "https://your-website.com" ^
  "C:\path\to\TradingAppSetup.msi"
```

### Signing with Hardware Token (EV)

```bash
# List available certificates
certutil -csp "eToken Base Cryptographic Provider" -key

# Sign using certificate from token
signtool sign ^
  /n "Your Company Name" ^
  /tr http://timestamp.digicert.com ^
  /td SHA256 ^
  /fd SHA256 ^
  /d "Trading Application" ^
  "C:\path\to\TradingApp.exe"
```

### Timestamp Servers

Always use timestamping to ensure signature remains valid after certificate expires.

**Recommended Timestamp Servers:**
- DigiCert: `http://timestamp.digicert.com`
- Sectigo: `http://timestamp.sectigo.com`
- GlobalSign: `http://timestamp.globalsign.com`

**RFC 3161 Servers (preferred):**
- DigiCert: `http://timestamp.digicert.com`
- Sectigo: `http://timestamp.sectigo.com/?td=sha256`

### Signing Multiple Files

```bash
# Sign all executables in a directory
for %f in (*.exe) do signtool sign /f cert.pfx /p pass /tr http://timestamp.digicert.com /td SHA256 /fd SHA256 "%f"
```

## Verification

### Verify Signature

```bash
signtool verify /pa "C:\path\to\TradingApp.exe"
```

**Expected Output:**
```
Successfully verified: C:\path\to\TradingApp.exe

Number of files successfully Verified: 1
```

### Check Signature Details

```bash
signtool verify /pa /v "C:\path\to\TradingApp.exe"
```

Shows:
- Signer certificate details
- Timestamp information
- Certificate chain
- Validity period

### GUI Verification (Windows)

1. Right-click signed file
2. Select Properties
3. Go to Digital Signatures tab
4. Select signature and click Details
5. Verify:
   - Signer name matches
   - Timestamp is present
   - Certificate is valid

### PowerShell Verification

```powershell
Get-AuthenticodeSignature "C:\path\to\TradingApp.exe" | Format-List *
```

## Automated Signing

### Build Script Integration

Create `sign.bat`:

```batch
@echo off
set SIGNTOOL="C:\Program Files (x86)\Windows Kits\10\bin\10.0.22621.0\x64\signtool.exe"
set CERT_FILE=C:\certificates\codesign.pfx
set TIMESTAMP=http://timestamp.digicert.com

%SIGNTOOL% sign /f %CERT_FILE% /p %CERT_PASSWORD% /tr %TIMESTAMP% /td SHA256 /fd SHA256 /d "Trading Application" %1

if %ERRORLEVEL% NEQ 0 (
    echo Signing failed!
    exit /b 1
)

echo Signed successfully: %1
```

Usage:
```batch
sign.bat TradingApp.exe
```

### MSBuild Integration

Add to `.csproj`:

```xml
<Target Name="SignOutput" AfterTargets="Build" Condition="'$(Configuration)' == 'Release'">
  <Exec Command="signtool sign /f $(CertificateFile) /p $(CertificatePassword) /tr http://timestamp.digicert.com /td SHA256 /fd SHA256 $(TargetPath)" />
</Target>
```

### Azure DevOps Pipeline

```yaml
- task: PowerShell@2
  displayName: 'Sign Application'
  inputs:
    targetType: 'inline'
    script: |
      $cert = Get-PfxCertificate -FilePath "$(CertificatePath)"
      Set-AuthenticodeSignature -FilePath "$(Build.ArtifactStagingDirectory)\TradingApp.exe" -Certificate $cert -TimestampServer "http://timestamp.digicert.com"
```

### GitHub Actions

```yaml
- name: Sign Application
  run: |
    echo "${{ secrets.CERTIFICATE_BASE64 }}" | base64 --decode > certificate.pfx
    signtool sign /f certificate.pfx /p "${{ secrets.CERTIFICATE_PASSWORD }}" /tr http://timestamp.digicert.com /td SHA256 /fd SHA256 TradingApp.exe
    rm certificate.pfx
```

## Certificate Placeholders

For development/testing without a real certificate:

### Create Self-Signed Certificate

```powershell
# Create self-signed certificate
$cert = New-SelfSignedCertificate `
    -Type CodeSigningCert `
    -Subject "CN=Development Certificate" `
    -CertStoreLocation "Cert:\CurrentUser\My" `
    -KeyExportPolicy Exportable `
    -KeySpec Signature `
    -NotAfter (Get-Date).AddYears(2)

# Export to PFX
$password = ConvertTo-SecureString -String "DevPassword123" -Force -AsPlainText
Export-PfxCertificate -Cert $cert -FilePath "dev-cert.pfx" -Password $password

# Import to Trusted Root (for testing only!)
Import-Certificate -FilePath "dev-cert.cer" -CertStoreLocation "Cert:\LocalMachine\Root"
```

**Warning:** Self-signed certificates are for development only. Users will still see warnings.

### Test Certificate Locations

Store test certificates at:
```
certificates/
├── dev-cert.pfx (gitignored)
├── test-cert.pfx (gitignored)
└── README.txt (placeholder instructions)
```

`certificates/README.txt`:
```
CERTIFICATE PLACEHOLDER

For production builds, place your code signing certificate here as:
- production-cert.pfx

For development, create a self-signed certificate:
See docs/SIGNING.md for instructions

DO NOT commit actual certificates to version control!
```

## Troubleshooting

### Error: "SignTool Error: No certificates were found that met all the given criteria"

**Solution:**
- Verify certificate file exists
- Check password is correct
- Ensure certificate hasn't expired
- Try `/debug` flag for more info

### Error: "The specified timestamp server could not be reached"

**Solution:**
- Check internet connection
- Try alternative timestamp server
- Add `/debug` flag to see details
- Retry (temporary network issue)

### Error: "This certificate or its signature has been revoked"

**Solution:**
- Certificate has been revoked by CA
- Contact CA for replacement
- Check if certificate was compromised

### Warning: "The file is signed but the signature is not trusted"

**Solution:**
- Certificate chain not complete
- Signing CA not trusted by Windows
- Add `/pa` flag to verify
- Import CA root certificate

### Signature Valid but SmartScreen Warning

**Cause:** New certificate without reputation

**Solution:**
- EV certificate gives instant reputation
- Standard certificate: Wait for reputation to build
- Sign many files with same certificate
- Distribute widely to build reputation
- Submit to Microsoft for review

### Error: "Access Denied" when signing

**Solution:**
- Run as Administrator
- Check file permissions
- Ensure file isn't locked by another process
- Disable antivirus temporarily

## Best Practices

1. **Always Timestamp**: Signature remains valid after cert expiry
2. **Use SHA-256**: Don't use SHA-1 (deprecated)
3. **Secure Storage**: Keep certificate secure at all times
4. **Backup**: Maintain secure backups of certificate
5. **Document Process**: Keep clear signing procedures
6. **Audit Trail**: Log all signing operations
7. **Regular Renewal**: Renew certificate before expiration
8. **Test First**: Test with self-signed before production
9. **Verify Always**: Check signature after signing
10. **Revoke if Compromised**: Immediately revoke if certificate compromised

## Security Considerations

### Protecting Your Certificate

- Use strong password (20+ characters, mixed case, numbers, symbols)
- Store in encrypted location or hardware token
- Never commit to version control
- Never share or send via email
- Limit access to authorized personnel only
- Use separate certificate for production vs development
- Monitor certificate usage for unauthorized access
- Revoke immediately if compromised

### Certificate Lifecycle

1. **Request**: Verify information is accurate
2. **Receive**: Store securely immediately
3. **Deploy**: Use only on authorized build systems
4. **Renew**: Start renewal 30 days before expiry
5. **Revoke**: If compromised or organization changes
6. **Retire**: Securely delete expired certificates

## Cost Considerations

### Annual Costs

- Standard Certificate: $100-$300/year
- EV Certificate: $300-$500/year
- Renewal: Usually same price
- Additional years: May offer discounts

### Cost Optimization

- Multi-year purchases (often 10-20% discount)
- Bulk purchasing (if multiple products)
- Yearly renewal planning
- Compare providers annually

### ROI Justification

Benefits outweigh costs:
- Increased user trust
- Reduced support calls about warnings
- Professional appearance
- Enterprise requirements
- Regulatory compliance

## References

- [Microsoft Code Signing Best Practices](https://docs.microsoft.com/en-us/windows-hardware/drivers/dashboard/code-signing-best-practices)
- [DigiCert Code Signing Guide](https://www.digicert.com/code-signing/)
- [SignTool Documentation](https://docs.microsoft.com/en-us/windows/win32/seccrypto/signtool)

---

**Last Updated**: 2024
**Version**: 1.0.0
