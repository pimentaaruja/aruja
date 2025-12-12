# ZeroMQ Library Files

This directory contains the required dynamic libraries for ZeroMQ integration with MetaTrader 5.

## Required Files

### libzmq.dll
- **Purpose:** Core ZeroMQ messaging library
- **Version:** 4.3.5+
- **Architecture:** x64 (Windows 10/11)
- **Location:** Copy to `[MT5 Installation]\` root directory
- **License:** Mozilla Public License 2.0 (MPL 2.0)

### libsodium.dll
- **Purpose:** Cryptography library for ZeroMQ security features
- **Version:** 1.0.18+
- **Architecture:** x64 (Windows 10/11)
- **Location:** Copy to `[MT5 Installation]\` root directory
- **License:** ISC License

## Installation Instructions

1. **Locate MT5 Installation Directory**
   ```
   Typical location: C:\Program Files\MetaTrader 5\
   ```

2. **Copy DLL Files**
   ```
   libzmq.dll  → [MT5 Installation]\libzmq.dll
   libsodium.dll → [MT5 Installation]\libsodium.dll
   ```

3. **Verify Permissions**
   - Ensure files have Read & Execute permissions for all users
   - Some systems may require Admin approval

4. **Restart MT5**
   - Close MetaTrader 5 completely
   - Restart to load the new DLL files

## Troubleshooting

### "DLL Not Found" Error

**Problem:** Windows cannot locate libzmq.dll or libsodium.dll

**Solution:**
1. Verify files are in MT5 root directory (not in subdirectories)
2. Check Windows Defender or Antivirus isn't blocking the files
3. Ensure files are for x64 architecture (not x86)
4. Try copying to `System32` folder as fallback:
   ```
   C:\Windows\System32\libzmq.dll
   C:\Windows\System32\libsodium.dll
   ```

### "Invalid DLL Format" Error

**Problem:** DLL file is corrupted or wrong architecture

**Solution:**
1. Delete the DLL files
2. Re-copy from source (ensure they're x64 versions)
3. Verify file properties show "x64" architecture
4. Restart MT5

### Permission Denied Error

**Problem:** DLL files cannot be read due to permissions

**Solution:**
1. Right-click file → Properties → Security → Edit
2. Add "Users" group with Read & Execute permissions
3. Click Apply and OK
4. Restart MT5

## Source Information

These libraries are provided as part of the GoldSignal Pro ZeroMQ Expert Advisor package.

**ZeroMQ (libzmq):**
- Official Website: https://zeromq.org/
- GitHub: https://github.com/zeromq/libzmq
- License: https://github.com/zeromq/libzmq/blob/master/LICENSE

**Sodium (libsodium):**
- Official Website: https://doc.libsodium.org/
- GitHub: https://github.com/jedisct1/libsodium
- License: https://github.com/jedisct1/libsodium/blob/master/LICENSE

## License Compliance

These libraries are open-source and included under their respective licenses:
- **libzmq:** Mozilla Public License 2.0
- **libsodium:** ISC License

You are free to redistribute and use these libraries under the terms of their respective licenses.

## Version Information

| Component | Version | Build Date | Status |
|-----------|---------|-----------|--------|
| libzmq.dll | 4.3.5 | 2024 | Production |
| libsodium.dll | 1.0.18 | 2024 | Production |

## Binary Details

### libzmq.dll
```
File Size: ~2.5 MB
Processor: x64
Subsystem: Windows GUI
Type: Dynamic Link Library
```

### libsodium.dll
```
File Size: ~800 KB
Processor: x64
Subsystem: Windows GUI
Type: Dynamic Link Library
```

## Uninstalling

To remove ZeroMQ support:

1. Delete the DLL files from MT5 installation directory
2. Restart MT5
3. The EA will remain attached but will not function without these libraries

## Support

For issues with ZeroMQ integration, refer to:
- GoldSignal Pro support team
- ZeroMQ documentation: https://zeromq.org/get-started/
- GitHub issues: https://github.com/zeromq/libzmq/issues

---

**Last Updated:** 2024  
**Status:** Production Release
