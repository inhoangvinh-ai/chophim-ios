import Foundation

enum ChophimHlsHeaders {
  static let optInHeader = "X-Chophim-Hls-Proxy"

  private static let droppedHeaders: Set<String> = [
    "accept-encoding",
    "connection",
    "content-length",
    "host",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "range",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade"
  ]

  static func normalized(_ headers: [String: String]) -> [String: String] {
    var result: [String: String] = [:]

    for (name, value) in headers {
      let lowercased = name.lowercased()
      if lowercased == optInHeader.lowercased() || droppedHeaders.contains(lowercased) {
        continue
      }
      result[name] = value
    }

    setDefault(
      "User-Agent",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) " +
        "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 " +
        "Mobile/15E148 Safari/604.1",
      in: &result
    )
    setDefault("Referer", "https://tv.chophim-cdn.fun/", in: &result)
    setDefault("Origin", "https://tv.chophim-cdn.fun", in: &result)
    setDefault("Accept", "*/*", in: &result)
    setDefault("Accept-Language", "vi-VN,vi;q=0.9,en;q=0.8", in: &result)
    setDefault("Sec-Fetch-Dest", "video", in: &result)
    setDefault("Sec-Fetch-Mode", "cors", in: &result)
    setDefault("Sec-Fetch-Site", "same-site", in: &result)
    setDefault("Cache-Control", "no-cache", in: &result)

    return result
  }

  private static func setDefault(
    _ name: String,
    _ value: String,
    in headers: inout [String: String]
  ) {
    let exists = headers.keys.contains {
      $0.caseInsensitiveCompare(name) == .orderedSame
    }
    if !exists {
      headers[name] = value
    }
  }
}
