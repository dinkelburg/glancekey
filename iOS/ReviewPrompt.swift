import Foundation
import StoreKit
import UIKit

/// Asks for an App Store rating once the app has proven itself: after 10 successful unlocks and approvals, the first at
/// least 3 days ago, and then at most once per app version. iOS decides whether it really shows (at most three times a
/// year, never in TestFlight, not when turned off in Settings), and only while the app is on screen, so an unlock from
/// Siri or Shortcuts in the background never asks.
@MainActor
enum ReviewPrompt {
    private enum Defaults {
        static let successes = "reviewSuccesses"
        static let firstSuccess = "reviewFirstSuccess"
        static let askedVersion = "reviewAskedVersion"
    }

    static func recordSuccess() {
        let defaults = UserDefaults.standard
        let successes = defaults.integer(forKey: Defaults.successes) + 1
        defaults.set(successes, forKey: Defaults.successes)
        guard let first = defaults.object(forKey: Defaults.firstSuccess) as? Date else {
            defaults.set(Date(), forKey: Defaults.firstSuccess)
            return
        }
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        guard successes >= 10, Date().timeIntervalSince(first) >= 3 * 86_400, defaults.string(forKey: Defaults.askedVersion) != version,
              let scene = UIApplication.shared.connectedScenes
                  .first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene else { return }
        defaults.set(version, forKey: Defaults.askedVersion)
        Task {
            // Let the unlock or approval show as done first.
            try? await Task.sleep(for: .seconds(1.5))
            guard scene.activationState == .foregroundActive else { return }
            AppStore.requestReview(in: scene)
        }
    }
}
