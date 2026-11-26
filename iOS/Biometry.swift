import LocalAuthentication

/// Face ID or Touch ID, whichever this iPhone has (iPhone Duo and iPhone SE have Touch ID), for what the app says and
/// shows, and the prompt that asks for it.
enum Biometry {
    static let isTouchID: Bool = {
        let context = LAContext()
        // biometryType is only filled in after asking whether biometrics can be used.
        _ = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil)
        return context.biometryType == .touchID
    }()

    static var name: String { isTouchID ? "Touch ID" : "Face ID" }
    static var symbol: String { isTouchID ? "touchid" : "faceid" }

    /// A context for one prompt, whose success then opens the keys (`DeviceKey`). After a face or finger that doesn't
    /// match, iOS offers "Enter Password", which can't open them (with this policy it only ends the prompt with
    /// `.userFallback`): an empty title hides that button.
    static func context() -> LAContext {
        let context = LAContext()
        context.localizedCancelTitle = "Cancel"
        context.localizedFallbackTitle = ""
        return context
    }
}
