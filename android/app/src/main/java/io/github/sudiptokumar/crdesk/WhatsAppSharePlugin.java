package io.github.sudiptokumar.crdesk;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Shares text directly into the WhatsApp app with an ACTION_SEND intent,
 * so the announcement opens in WhatsApp's own contact picker instead of
 * routing through wa.me / api.whatsapp.com web pages.
 */
@CapacitorPlugin(name = "WhatsAppShare")
public class WhatsAppSharePlugin extends Plugin {

    private static final String[] WHATSAPP_PACKAGES = { "com.whatsapp", "com.whatsapp.w4b" };

    @PluginMethod
    public void share(PluginCall call) {
        String text = call.getString("text");
        if (text == null || text.isEmpty()) {
            call.reject("No text to share");
            return;
        }
        for (String pkg : WHATSAPP_PACKAGES) {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.setPackage(pkg);
            intent.putExtra(Intent.EXTRA_TEXT, text);
            try {
                getActivity().startActivity(intent);
                JSObject result = new JSObject();
                result.put("package", pkg);
                call.resolve(result);
                return;
            } catch (ActivityNotFoundException ignored) {
                // WhatsApp variant not installed; try the next one.
            }
        }
        call.reject("WhatsApp is not installed");
    }
}
