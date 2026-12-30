package com.nurvyymelon.meowminum;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MeowWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
