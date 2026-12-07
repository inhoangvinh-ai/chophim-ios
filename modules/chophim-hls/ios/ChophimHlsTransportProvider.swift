import ExpoVideo
import Foundation

final class ChophimHlsTransportProvider: VideoAssetTransportProvider {
  static let providerIdentifier = "com.chophim.hls-transport"

  let identifier = ChophimHlsTransportProvider.providerIdentifier
  let priority = 1000

  func makeLoadPlan(for source: VideoAssetSourceDescriptor) -> VideoAssetLoadPlan? {
    guard !source.hasDRM else {
      return nil
    }

    guard let optIn = source.headers?.first(where: {
      $0.key.caseInsensitiveCompare(ChophimHlsHeaders.optInHeader) == .orderedSame
    })?.value, optIn == "1" else {
      return nil
    }

    guard source.contentTypeHint == .hls ||
          source.url.pathExtension.lowercased() == "m3u8" else {
      return nil
    }

    let server = ChophimHlsLocalServer.shared
    let port: UInt16
    do {
      port = try server.start()
    } catch {
      NSLog("[ChophimHls] Could not start local proxy: \(error.localizedDescription)")
      return nil
    }
    guard port > 0 else {
      return nil
    }

    let session = server.createSession(headers: source.headers ?? [:])
    guard let assetURL = server.localURL(
      original: source.url,
      kind: "manifest",
      session: session
    ) else {
      server.removeSession(session)
      return nil
    }

    return VideoAssetLoadPlan(
      assetURL: assetURL,
      reportedContentTypeHint: .hls,
      onAssetDeinit: {
        server.removeSession(session)
      }
    )
  }
}
