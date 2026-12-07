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

  static func adjustedForRequest(_ headers: [String: String], url: URL) -> [String: String] {
    let host = (url.host ?? "").lowercased()
    // Only keep tv.chophim-cdn.fun browser-origin headers when requesting tv.chophim-cdn.fun itself.
    // Segment CDN hosts (e.g. node02.chophim-cdn.fun) may block cross-site Origin/Referer with 403.
    if host == "tv.chophim-cdn.fun" {
      return headers
    }

    var result = headers
    let origin = "\(url.scheme ?? "https")://\(url.host ?? "")/"
    result["Referer"] = origin
    result.removeValue(forKey: "Origin")
    // Keep headers minimal-ish for CDN segment hosts; Sec-Fetch-* can trigger WAF rules.
    result.removeValue(forKey: "Sec-Fetch-Dest")
    result.removeValue(forKey: "Sec-Fetch-Mode")
    result.removeValue(forKey: "Sec-Fetch-Site")
    return result
  }

  // Some CDN hosts (e.g. node*.chophim-cdn.fun) reject browser-shaped
  // cross-site headers with Cloudflare 403. Retry with minimal headers and a
  // same-origin referer to match plain segment fetches.
  static func fallback(for url: URL, base headers: [String: String]) -> [[String: String]] {
    let origin = "\(url.scheme ?? "https")://\(url.host ?? "tv.chophim-cdn.fun")/"
    let ua = headers.first(where: { $0.key.caseInsensitiveCompare("User-Agent") == .orderedSame })?.value
      ?? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"

    let minimal: [String: String] = [
      "User-Agent": ua,
      "Accept": "*/*",
      "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8"
    ]

    var sameOrigin = minimal
    sameOrigin["Referer"] = origin
    sameOrigin["Origin"] = String(origin.dropLast())

    var refererOnly: [String: String] = [
      "User-Agent": ua,
      "Accept": "*/*",
      "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
      "Referer": origin
    ]

    // Preserve any explicit non-browser auth-like headers except the ones that
    // commonly trigger CDN blocking.
    for (name, value) in headers {
      let lower = name.lowercased()
      if ["origin", "referer", "sec-fetch-dest", "sec-fetch-mode", "sec-fetch-site", "cache-control"].contains(lower) {
        continue
      }
      if refererOnly[name] == nil { refererOnly[name] = value }
    }

    // The website now lives on chophim.fit and the CDN allows that origin
    // (Access-Control-Allow-Origin: https://chophim.fit), so try the same
    // Referer/Origin a browser sends from there first.
    var siteOrigin = minimal
    siteOrigin["Referer"] = "https://chophim.fit/"
    siteOrigin["Origin"] = "https://chophim.fit"

    var siteReferer = minimal
    siteReferer["Referer"] = "https://chophim.fit/"

    return [siteOrigin, siteReferer, sameOrigin, minimal, refererOnly]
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
