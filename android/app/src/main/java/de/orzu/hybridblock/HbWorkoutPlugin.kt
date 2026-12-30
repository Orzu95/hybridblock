package de.orzu.hybridblock

import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Training auf dem Sperrbildschirm: dauerhafte Benachrichtigung mit aktueller Übung, Satz, Pausen-Countdown
 * und den Knöpfen „Satz erledigt“, „+30 s“, „Pause beenden“. Die Knöpfe gehen über HbWorkoutReceiver an die App (Event "action").
 * Läuft die App nicht mehr, wird die Aktion gemerkt und beim nächsten Start über pending() abgeholt.
 */
@CapacitorPlugin(name = "HbWorkout")
class HbWorkoutPlugin : Plugin() {
    companion object {
        const val CHANNEL = "hb_workout2"
        const val NOTIF_ID = 9101
        const val PREFS = "hb_workout"
        var instance: HbWorkoutPlugin? = null

        fun deliver(ctx: Context, action: String) {
            val p = instance
            if (p != null) {
                val o = JSObject()
                o.put("a", action)
                o.put("t", System.currentTimeMillis())
                p.notifyListeners("action", o, true)
            } else {
                ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("pending", action).putLong("pendingT", System.currentTimeMillis()).apply()
            }
        }
    }

    override fun load() {
        instance = this
        if (Build.VERSION.SDK_INT >= 26) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            /* Kanal mit Standard-Wichtigkeit (ohne Ton/Vibration): stumme Kanäle (LOW) blendet Android auf dem Sperrbildschirm aus */
            try { nm.deleteNotificationChannel("hb_workout") } catch (e: Exception) {}
            val ch = NotificationChannel(CHANNEL, context.getString(R.string.workout_channel_name), NotificationManager.IMPORTANCE_DEFAULT)
            ch.setSound(null, null)
            ch.enableVibration(false)
            ch.description = context.getString(R.string.workout_channel_description)
            ch.lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
            ch.setShowBadge(false)
            nm.createNotificationChannel(ch)
        }
    }

    override fun handleOnDestroy() {
        if (instance === this) instance = null
        super.handleOnDestroy()
    }

    private fun actionIntent(a: String, req: Int): PendingIntent {
        val i = Intent(context, HbWorkoutReceiver::class.java).setAction("de.orzu.hybridblock.WORKOUT_" + a).putExtra("a", a)
        return PendingIntent.getBroadcast(context, req, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    @PluginMethod
    fun enabled(call: PluginCall) {
        val o = JSObject()
        o.put("value", NotificationManagerCompat.from(context).areNotificationsEnabled())
        call.resolve(o)
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    fun show(call: PluginCall) {
        val title = call.getString("title") ?: ""
        val text = call.getString("text") ?: ""
        val sub = call.getString("sub")
        val restEnd = call.getLong("restEnd") ?: 0L
        val canDone = call.getBoolean("canDone") ?: true
        val lDone = call.getString("lDone") ?: "Satz erledigt"
        val lAdd = call.getString("lAdd") ?: "+30 s"
        val lSkip = call.getString("lSkip") ?: "Pause beenden"
        val open = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val openPi = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val b = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_workout)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPi)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
        if (!sub.isNullOrEmpty()) b.setSubText(sub)
        val resting = restEnd > System.currentTimeMillis()
        if (resting) {
            b.setUsesChronometer(true).setChronometerCountDown(true).setWhen(restEnd).setShowWhen(true)
        } else {
            b.setShowWhen(false)
        }
        if (canDone) b.addAction(0, lDone, actionIntent("done", 1))
        if (resting) {
            b.addAction(0, lAdd, actionIntent("add30", 2))
            b.addAction(0, lSkip, actionIntent("skip", 3))
        }
        try {
            NotificationManagerCompat.from(context).notify(NOTIF_ID, b.build())
            call.resolve()
        } catch (e: SecurityException) {
            call.reject("notifications_off")
        }
    }

    @PluginMethod
    fun hide(call: PluginCall) {
        NotificationManagerCompat.from(context).cancel(NOTIF_ID)
        call.resolve()
    }

    @PluginMethod
    fun pending(call: PluginCall) {
        val sp = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val a = sp.getString("pending", null)
        val t = sp.getLong("pendingT", 0L)
        sp.edit().remove("pending").remove("pendingT").apply()
        val o = JSObject()
        if (a != null && System.currentTimeMillis() - t < 10 * 60 * 1000) {
            o.put("a", a)
            o.put("t", t)
        }
        call.resolve(o)
    }
}

class HbWorkoutReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        val a = intent.getStringExtra("a") ?: return
        HbWorkoutPlugin.deliver(ctx, a)
    }
}
