import ExpoModulesCore
import UIKit

public class LauncherIconModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MusclePalLauncherIcon")
    AsyncFunction("setAccent") { (accent: String, promise: Promise) in
      let app = UIApplication.shared
      let iconName = accent == "turquoise" ? nil : "Accent-\(accent)"
      guard app.supportsAlternateIcons, app.applicationState == .active,
            app.alternateIconName != iconName else {
        promise.resolve()
        return
      }
      app.setAlternateIconName(iconName) { error in
        if let error {
          promise.reject(error)
        } else {
          promise.resolve()
        }
      }
    }.runOnQueue(.main)
  }
}
