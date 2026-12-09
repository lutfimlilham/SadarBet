#!/usr/bin/env bash
# Menambahkan deep link app.tamengjudol://login-callback agar Google Login kembali ke aplikasi.
set -e
M=android/app/src/main/AndroidManifest.xml
grep -q 'login-callback' "$M" && exit 0
sed -i 's#</activity>#    <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="app.tamengjudol" android:host="login-callback" />\n            </intent-filter>\n        </activity>#' "$M"
echo "manifest dipatch"
