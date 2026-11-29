package de.orzu.hybridblock;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(HbHealthPlugin.class);
        registerPlugin(HbWorkoutPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
