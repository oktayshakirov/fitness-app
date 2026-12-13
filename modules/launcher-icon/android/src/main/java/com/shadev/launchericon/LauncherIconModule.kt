package com.shadev.launchericon

import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LauncherIconModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("MusclePalLauncherIcon")
        AsyncFunction("setAccent") { accent: String ->
            val context = appContext.reactContext ?: return@AsyncFunction
            val manager = context.packageManager
            val prefix = "${context.packageName}.AccentLauncher_"
            val target = prefix + accent
            val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(context.packageName)
            val aliases = manager.queryIntentActivities(intent, PackageManager.MATCH_DISABLED_COMPONENTS)
                .map { it.activityInfo.name }
                .filter { it.startsWith(prefix) }
            check(target in aliases) { "Missing launcher icon for $accent" }

            val changes = aliases.mapNotNull { name ->
                val component = ComponentName(context.packageName, name)
                val enabled = when (manager.getComponentEnabledSetting(component)) {
                    PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> name == prefix + "turquoise"
                    PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
                    else -> false
                }
                val shouldEnable = name == target
                if (enabled == shouldEnable) return@mapNotNull null
                val state = if (shouldEnable) PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                            else PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                component to state
            }
            if (changes.isEmpty()) return@AsyncFunction

            val flags = PackageManager.DONT_KILL_APP
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                manager.setComponentEnabledSettings(changes.map { (component, state) ->
                    PackageManager.ComponentEnabledSetting(component, state, flags)
                })
            } else {
                // Enable the new launcher before disabling the old one.
                for ((component, state) in changes.sortedBy { it.second }) {
                    manager.setComponentEnabledSetting(component, state, flags)
                }
            }
        }
    }
}
