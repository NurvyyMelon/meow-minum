package com.nurvyymelon.meowminum;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.util.Locale;

public class MeowWidgetDeluxeProvider extends AppWidgetProvider {

    public static final String ACTION_DRINK_250 = "com.nurvyymelon.meowminum.WIDGET_DELUXE_250";
    public static final String ACTION_DRINK_500 = "com.nurvyymelon.meowminum.WIDGET_DELUXE_500";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent.getAction();
        int delta = 0;
        if (ACTION_DRINK_250.equals(action)) delta = 250;
        else if (ACTION_DRINK_500.equals(action)) delta = 500;

        if (delta > 0) {
            SharedPreferences prefs = context.getSharedPreferences(
                MeowWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE
            );
            int consumed = prefs.getInt("consumedMl", 0);
            int target = Math.max(500, prefs.getInt("targetMl", 2000));
            int remaining = Math.max(0, target - consumed);
            if (remaining > 0) {
                int add = Math.min(delta, remaining);
                int pending = prefs.getInt("pendingAddedMl", 0);
                prefs.edit()
                    .putInt("consumedMl", consumed + add)
                    .putInt("pendingAddedMl", pending + add)
                    .apply();
            }
            MeowWidgetProvider.updateAllWidgets(context);
            updateAllWidgets(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, MeowWidgetDeluxeProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        for (int id : ids) {
            updateWidget(context, mgr, id);
        }
    }

    private static void updateWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(
            MeowWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        int consumed = prefs.getInt("consumedMl", 0);
        int target = Math.max(500, prefs.getInt("targetMl", 2000));
        int streak = prefs.getInt("streak", 0);
        String catName = prefs.getString("catName", "Mochi");
        String theme = prefs.getString("theme", "aqua");
        if (catName == null || catName.trim().isEmpty()) catName = "Mochi";
        if (theme == null) theme = "aqua";

        int pct = Math.min(100, Math.round((consumed * 100f) / target));
        NumberFormat nf = NumberFormat.getIntegerInstance(new Locale("id", "ID"));

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.meow_widget_deluxe);

        boolean isDark = "tokyo".equals(theme) || "galaxy".equals(theme);
        boolean isPink = "sakura".equals(theme) || "pink".equals(theme) || "berry".equals(theme);
        boolean isGreen = "ghibli".equals(theme);

        int bgRes = R.drawable.widget_bg;
        int titleCol = Color.parseColor("#19242E");
        int progCol = Color.parseColor("#0369A1");
        int tipCol = Color.parseColor("#5B6E7D");

        if (isDark) {
            bgRes = R.drawable.widget_bg_dark;
            titleCol = Color.parseColor("#F3F5FF");
            progCol = Color.parseColor("#7DD3FC");
            tipCol = Color.parseColor("#A5B4FC");
        } else if (isPink) {
            bgRes = R.drawable.widget_bg_sakura;
            titleCol = Color.parseColor("#4A1931");
            progCol = Color.parseColor("#DB2777");
            tipCol = Color.parseColor("#9D4B6D");
        } else if (isGreen) {
            bgRes = R.drawable.widget_bg_ghibli;
            titleCol = Color.parseColor("#1B4332");
            progCol = Color.parseColor("#2D936C");
            tipCol = Color.parseColor("#52796F");
        }

        views.setInt(R.id.deluxe_root, "setBackgroundResource", bgRes);
        views.setTextColor(R.id.deluxe_title, titleCol);
        views.setTextColor(R.id.deluxe_progress_text, progCol);
        views.setTextColor(R.id.deluxe_tip_1, tipCol);
        views.setTextColor(R.id.deluxe_tip_2, tipCol);

        views.setTextViewText(R.id.deluxe_title, catName + "  •  Streak " + streak + " hr");
        views.setTextViewText(
            R.id.deluxe_progress_text,
            nf.format(consumed) + " / " + nf.format(target) + " ml (" + pct + "%)"
        );
        views.setProgressBar(R.id.deluxe_progress_bar, 100, pct, false);
        views.setTextViewText(R.id.deluxe_btn_250, pct >= 100 ? "Target 100%!" : "+250 ml (Gelas)");
        views.setTextViewText(R.id.deluxe_btn_500, pct >= 100 ? "Buka App" : "+500 ml (Botol)");
        views.setTextViewText(
            R.id.deluxe_tip_1,
            pct >= 100 ? "Keren cuy! Target hari ini penuh!" : catName + " siap nemenin kamu minum!"
        );
        views.setTextViewText(
            R.id.deluxe_tip_2,
            pct >= 100 ? "Streak " + streak + " hari — mantap banget!" : "Tap +250 ml atau +500 ml langsung!"
        );

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(
            context,
            10,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.deluxe_root, openPi);

        Intent drink250 = new Intent(context, MeowWidgetDeluxeProvider.class);
        drink250.setAction(ACTION_DRINK_250);
        PendingIntent pi250 = PendingIntent.getBroadcast(
            context,
            11,
            drink250,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.deluxe_btn_250, pi250);

        Intent drink500 = new Intent(context, MeowWidgetDeluxeProvider.class);
        drink500.setAction(ACTION_DRINK_500);
        PendingIntent pi500 = PendingIntent.getBroadcast(
            context,
            12,
            drink500,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.deluxe_btn_500, pct >= 100 ? openPi : pi500);

        mgr.updateAppWidget(appWidgetId, views);
    }
}
