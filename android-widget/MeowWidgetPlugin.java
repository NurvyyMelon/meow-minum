package com.nurvyymelon.meowminum;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "MeowWidget")
public class MeowWidgetPlugin extends Plugin {

    @PluginMethod
    public void syncState(PluginCall call) {
        int consumedMl = call.getInt("consumedMl", 0);
        int targetMl = call.getInt("targetMl", 2000);
        int streak = call.getInt("streak", 0);
        String catName = call.getString("catName", "Mochi");
        String theme = call.getString("theme", "aqua");

        SharedPreferences prefs = getContext().getSharedPreferences(
            MeowWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        prefs.edit()
            .putInt("consumedMl", consumedMl)
            .putInt("targetMl", targetMl)
            .putInt("streak", streak)
            .putString("catName", catName)
            .putString("theme", theme)
            .apply();

        MeowWidgetProvider.updateAllWidgets(getContext());
        MeowWidgetDeluxeProvider.updateAllWidgets(getContext());
        call.resolve();
    }

    @PluginMethod
    public void consumePendingWidgetDrinks(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(
            MeowWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        int pending = prefs.getInt("pendingAddedMl", 0);
        if (pending > 0) {
            prefs.edit().putInt("pendingAddedMl", 0).apply();
        }
        JSObject ret = new JSObject();
        ret.put("addedMl", pending);
        call.resolve(ret);
    }
}
