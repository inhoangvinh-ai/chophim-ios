import ExpoModulesCore
import ExpoVideo

public final class ChophimHlsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ChophimHls")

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
