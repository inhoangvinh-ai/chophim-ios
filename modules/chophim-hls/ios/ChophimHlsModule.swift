import ExpoModulesCore
import ExpoVideo

public final class ChophimHlsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ChophimHls")

    Function("getDiagnostics") { () -> String in
      ChophimHlsLocalServer.shared.diagnostics()
    }

    OnCreate {
      VideoAssetTransportRegistry.registerProvider(ChophimHlsTransportProvider())
    }

    OnDestroy {
      VideoAssetTransportRegistry.unregisterProvider(
        withId: ChophimHlsTransportProvider.providerIdentifier
      )
    }
  }
}
