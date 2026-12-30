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

public class MeowWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "meowminum_widget";
    public static final String ACTION_QUICK_DRINK = "com.nurvyymelon.meowminum.WIDGET_QUICK_DRINK";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_QUICK_DRINK.equals(intent.getAction())) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            int consumed = prefs.getInt("consumedMl", 0);
            int target = Math.max(500, prefs.getInt("targetMl", 2000));
            int remaining = Math.max(0, target - consumed);
            if (remaining > 0) {
                int add = Math.min(250, remaining);
                int pending = prefs.getInt("pendingAddedMl", 0);
                prefs.edit()
                    .putInt("consumedMl", consumed + add)
                    .putInt("pendingAddedMl", pending + add)
                    .apply();
            }
            updateAllWidgets(context);
            MeowWidgetDeluxeProvider.updateAllWidgets(context);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, MeowWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        for (int id : ids) {
            updateWidget(context, mgr, id);
        }
    }

    private static void updateWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        int consumed = prefs.getInt("consumedMl", 0);
        int target = Math.max(500, prefs.getInt("targetMl", 2000));
        int streak = prefs.getInt("streak", 0);
        String catName = prefs.getString("catName", "Mochi");
        String theme = prefs.getString("theme", "aqua");
        if (catName == null || catName.trim().isEmpty()) catName = "Mochi";
        if (theme == null) theme = "aqua";

        int pct = Math.min(100, Math.round((consumed * 100f) / target));
        NumberFormat nf = NumberFormat.getIntegerInstance(new Locale("id", "ID"));

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.meow_widget);

        // Theme-matched widget styling!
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

        views.setInt(R.id.widget_root, "setBackgroundResource", bgRes);
        views.setTextColor(R.id.widget_title, titleCol);
        views.setTextColor(R.id.widget_progress_text, progCol);
        views.setTextColor(R.id.widget_tip_1, tipCol);
        views.setTextColor(R.id.widget_tip_2, tipCol);

        views.setTextViewText(R.id.widget_title, catName + "  •  " + streak + " hr");
        views.setTextViewText(
            R.id.widget_progress_text,
            nf.format(consumed) + " / " + nf.format(target) + " ml (" + pct + "%)"
        );
        views.setProgressBar(R.id.widget_progress_bar, 100, pct, false);
        views.setTextViewText(R.id.widget_btn_drink, pct >= 100 ? "100%!" : "+250 ml");
        views.setTextViewText(
            R.id.widget_tip_1,
            pct >= 100 ? "Mantap! Target hari ini tercapai!" : catName + " jagain jadwal minummu!"
        );
        views.setTextViewText(
            R.id.widget_tip_2,
            pct >= 100 ? "Streak " + streak + " hari — keren banget!" : "Tap +250 ml biar makin segar!"
        );

        // Tap root -> open MeowMinum
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(
            context,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPi);

        // Tap +250 ml -> log water directly from Home Screen!
        Intent drinkIntent = new Intent(context, MeowWidgetProvider.class);
        drinkIntent.setAction(ACTION_QUICK_DRINK);
        PendingIntent drinkPi = PendingIntent.getBroadcast(
            context,
            1,
            drinkIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_btn_drink, drinkPi);

        mgr.updateAppWidget(appWidgetId, views);
    }
}
