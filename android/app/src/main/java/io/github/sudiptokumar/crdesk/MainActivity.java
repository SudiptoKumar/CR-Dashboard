package io.github.sudiptokumar.crdesk;

import android.graphics.Color;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(WhatsAppSharePlugin.class);
        super.onCreate(savedInstanceState);
        applyThemedBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyThemedBars();
        }
    }

    /**
     * App fills the screen with the same cream theme everywhere, while the
     * status bar stays visible with date/time/battery information and dark
     * icons on cream. No black bar.
     */
    private void applyThemedBars() {
        // Edge-to-edge: app cream background fills behind the bars, so the
        // status bar area is cream (not black) with dark time/battery icons.
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        int cream = Color.parseColor("#FDF6EE");
        getWindow().getDecorView().setBackgroundColor(cream);
        findViewById(android.R.id.content).setBackgroundColor(cream);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.show(WindowInsetsCompat.Type.systemBars());
        controller.setAppearanceLightStatusBars(true);
        controller.setAppearanceLightNavigationBars(true);
    }
}
