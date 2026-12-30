/**
 * Configures the generated Capacitor Android project with:
 * - Custom meow.wav notification sound (res/raw/meow.wav)
 * - White pixel-cat monochrome status-bar icon (res/drawable/ic_stat_meow.png)
 * - Pixel-cat launcher icons across mipmap-* directories
 * - Android 13-16 notification & exact-alarm permissions in AndroidManifest.xml
 * - Light cozy status bar styling so UI never overlaps camera cutout / HyperIsland
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const androidRes = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');
const manifestPath = path.join(rootDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function copyNotificationResources() {
  const rawDir = path.join(androidRes, 'raw');
  const drawableDir = path.join(androidRes, 'drawable');
  await fs.mkdir(rawDir, { recursive: true });
  await fs.mkdir(drawableDir, { recursive: true });

  await fs.copyFile(
    path.join(rootDir, 'android-resources', 'meow.wav'),
    path.join(rawDir, 'meow.wav'),
  );
  await fs.copyFile(
    path.join(rootDir, 'android-resources', 'ic_stat_meow.png'),
    path.join(drawableDir, 'ic_stat_meow.png'),
  );
  await fs.copyFile(
    path.join(rootDir, 'icons', 'icon-192.png'),
    path.join(drawableDir, 'ic_cat_notif.png'),
  );
  console.log('Copied meow.wav, ic_stat_meow.png, and ic_cat_notif.png');
}

async function copyLauncherIcons() {
  const stdIcon = path.join(rootDir, 'icons', 'icon-512.png');
  const maskIcon = path.join(rootDir, 'icons', 'icon-maskable-512.png');

  const mipmapDirs = [
    'mipmap-mdpi',
    'mipmap-hdpi',
    'mipmap-xhdpi',
    'mipmap-xxhdpi',
    'mipmap-xxxhdpi',
  ];

  for (const dirName of mipmapDirs) {
    const dir = path.join(androidRes, dirName);
    if (!(await exists(dir))) continue;
    await fs.copyFile(stdIcon, path.join(dir, 'ic_launcher.png'));
    await fs.copyFile(stdIcon, path.join(dir, 'ic_launcher_round.png'));
    await fs.copyFile(maskIcon, path.join(dir, 'ic_launcher_foreground.png'));
  }

  // Update adaptive icon background color to cozy cream (#FDF8F0)
  const bgPath = path.join(androidRes, 'values', 'ic_launcher_background.xml');
  await fs.writeFile(
    bgPath,
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FDF8F0</color>\n</resources>\n`,
    'utf8',
  );
  console.log('Updated Android launcher icons with pixel cat.');
}

async function installHomeScreenWidget() {
  const widgetSrc = path.join(rootDir, 'android-widget');
  const javaDest = path.join(
    rootDir,
    'android',
    'app',
    'src',
    'main',
    'java',
    'com',
    'nurvyymelon',
    'meowminum',
  );
  const layoutDest = path.join(androidRes, 'layout');
  const drawableDest = path.join(androidRes, 'drawable');
  const xmlDest = path.join(androidRes, 'xml');

  await fs.mkdir(javaDest, { recursive: true });
  await fs.mkdir(layoutDest, { recursive: true });
  await fs.mkdir(drawableDest, { recursive: true });
  await fs.mkdir(xmlDest, { recursive: true });

  await fs.copyFile(path.join(widgetSrc, 'MeowWidgetProvider.java'), path.join(javaDest, 'MeowWidgetProvider.java'));
  await fs.copyFile(path.join(widgetSrc, 'MeowWidgetDeluxeProvider.java'), path.join(javaDest, 'MeowWidgetDeluxeProvider.java'));
  await fs.copyFile(path.join(widgetSrc, 'MeowWidgetPlugin.java'), path.join(javaDest, 'MeowWidgetPlugin.java'));
  await fs.copyFile(path.join(widgetSrc, 'MainActivity.java'), path.join(javaDest, 'MainActivity.java'));
  await fs.copyFile(path.join(widgetSrc, 'meow_widget.xml'), path.join(layoutDest, 'meow_widget.xml'));
  await fs.copyFile(path.join(widgetSrc, 'meow_widget_deluxe.xml'), path.join(layoutDest, 'meow_widget_deluxe.xml'));
  await fs.copyFile(path.join(widgetSrc, 'meow_widget_info.xml'), path.join(xmlDest, 'meow_widget_info.xml'));
  await fs.copyFile(path.join(widgetSrc, 'meow_widget_deluxe_info.xml'), path.join(xmlDest, 'meow_widget_deluxe_info.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_bg.xml'), path.join(drawableDest, 'widget_bg.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_bg_sakura.xml'), path.join(drawableDest, 'widget_bg_sakura.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_bg_ghibli.xml'), path.join(drawableDest, 'widget_bg_ghibli.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_bg_dark.xml'), path.join(drawableDest, 'widget_bg_dark.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_btn_bg.xml'), path.join(drawableDest, 'widget_btn_bg.xml'));
  await fs.copyFile(path.join(widgetSrc, 'widget_btn_500_bg.xml'), path.join(drawableDest, 'widget_btn_500_bg.xml'));
  for (const frame of ['cat_widget_f1.png', 'cat_widget_f2.png', 'cat_widget_f3.png', 'cat_widget_f4.png']) {
    await fs.copyFile(path.join(widgetSrc, frame), path.join(drawableDest, frame));
  }
  console.log('Installed Compact (4x1) & Deluxe (4x2) animated Android Home Screen Widgets.');
}

async function patchAndroidManifest() {
  let xml = await fs.readFile(manifestPath, 'utf8');

  const requiredPermissions = [
    'android.permission.POST_NOTIFICATIONS',
    'android.permission.SCHEDULE_EXACT_ALARM',
    'android.permission.USE_EXACT_ALARM',
    'android.permission.RECEIVE_BOOT_COMPLETED',
    'android.permission.VIBRATE',
    'android.permission.WAKE_LOCK',
  ];

  const missing = requiredPermissions.filter((p) => !xml.includes(p));
  if (missing.length > 0) {
    const block = missing
      .map((p) => `    <uses-permission android:name="${p}" />`)
      .join('\n');
    xml = xml.replace('</manifest>', `${block}\n</manifest>`);
  }

  if (!xml.includes('MeowWidgetProvider')) {
    const widgetReceiver = `        <receiver
            android:name=".MeowWidgetProvider"
            android:exported="true"
            android:label="MeowMinum">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="com.nurvyymelon.meowminum.WIDGET_QUICK_DRINK" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/meow_widget_info" />
        </receiver>
        <receiver
            android:name=".MeowWidgetDeluxeProvider"
            android:exported="true"
            android:label="MeowMinum Deluxe (4x2)">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="com.nurvyymelon.meowminum.WIDGET_DELUXE_250" />
                <action android:name="com.nurvyymelon.meowminum.WIDGET_DELUXE_500" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/meow_widget_deluxe_info" />
        </receiver>
    </application>`;
    xml = xml.replace('    </application>', widgetReceiver);
  }

  await fs.writeFile(manifestPath, xml, 'utf8');
  console.log('Patched AndroidManifest.xml with permissions & Home Screen Widget receiver.');
}

async function patchStyles() {
  const stylesPath = path.join(androidRes, 'values', 'styles.xml');
  if (!(await exists(stylesPath))) return;

  const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <item name="colorPrimary">#0E9AD0</item>
        <item name="colorPrimaryDark">#FDF8F0</item>
        <item name="colorAccent">#0E9AD0</item>
        <item name="android:statusBarColor">#FDF8F0</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="android:navigationBarColor">#FFFDF9</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:windowBackground">#FDF8F0</item>
        <item name="android:statusBarColor">#FDF8F0</item>
        <item name="android:windowLightStatusBar">true</item>
        <item name="android:navigationBarColor">#FFFDF9</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">#FDF8F0</item>
    </style>
</resources>
`;
  await fs.writeFile(stylesPath, stylesXml, 'utf8');
  console.log('Patched values/styles.xml for clean light status bar.');
}

async function patchBuildGradle() {
  const gradlePath = path.join(rootDir, 'android', 'app', 'build.gradle');
  if (!(await exists(gradlePath))) return;
  let gradle = await fs.readFile(gradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode 85');
  gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "9.5.0"');

  // Inject permanent release signingConfig reading from environment variables
  if (!gradle.includes('signingConfigs')) {
    const signingAndBuildTypes = `    signingConfigs {
        release {
            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ksPath != null && new File(ksPath).exists()) {
                storeFile file(ksPath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
                storeType "PKCS12"
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release`;
    gradle = gradle.replace(/    buildTypes \{\s*\r?\n\s*release \{/, signingAndBuildTypes);
  }

  await fs.writeFile(gradlePath, gradle, 'utf8');
  console.log('Updated android/app/build.gradle with permanent release signingConfig & v2.0.0 (code 10)');
}

async function main() {
  await copyNotificationResources();
  await copyLauncherIcons();
  await installHomeScreenWidget();
  await patchAndroidManifest();
  await patchStyles();
  await patchBuildGradle();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
