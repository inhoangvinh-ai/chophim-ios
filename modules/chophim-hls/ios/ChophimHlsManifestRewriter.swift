import Foundation

enum ChophimHlsManifestRewriter {
  static func rewrite(
    _ manifest: String,
    baseURL: URL,
    makeURL: (URL, String) -> URL?
  ) -> String {
    let lines = manifest.components(separatedBy: .newlines)
    var output: [String] = []
    output.reserveCapacity(lines.count)
    var expectingVariant = false

    for line in lines {
      let trimmed = line.trimmingCharacters(in: .whitespaces)

      if trimmed.hasPrefix("#EXT-X-STREAM-INF:") {
        expectingVariant = true
        output.append(line)
        continue
      }

      if trimmed.hasPrefix("#EXT-X-I-FRAME-STREAM-INF:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "manifest", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if trimmed.hasPrefix("#EXT-X-MEDIA:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "manifest", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if trimmed.hasPrefix("#EXT-X-KEY:") || trimmed.hasPrefix("#EXT-X-SESSION-KEY:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "key", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if trimmed.hasPrefix("#EXT-X-MAP:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "init", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if trimmed.hasPrefix("#EXT-X-PART:") || trimmed.hasPrefix("#EXT-X-PRELOAD-HINT:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "segment", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if trimmed.hasPrefix("#EXT-X-SESSION-DATA:") || trimmed.hasPrefix("#EXT-X-DATERANGE:") {
        output.append(
          rewriteURIAttribute(in: line, kind: "asset", baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      if !trimmed.isEmpty && !trimmed.hasPrefix("#") {
        let kind = expectingVariant ? "manifest" : "segment"
        expectingVariant = false
        output.append(
          wrappedURI(trimmed, kind: kind, baseURL: baseURL, makeURL: makeURL)
        )
        continue
      }

      output.append(line)
    }

    return output.joined(separator: "\n")
  }

  private static func rewriteURIAttribute(
    in line: String,
    kind: String,
    baseURL: URL,
    makeURL: (URL, String) -> URL?
  ) -> String {
    guard let regex = try? NSRegularExpression(pattern: #"URI="([^"]*)""#) else {
      return line
    }

    let nsRange = NSRange(line.startIndex..<line.endIndex, in: line)
    let matches = regex.matches(in: line, range: nsRange)
    guard !matches.isEmpty else {
      return line
    }

    var result = line
    for match in matches.reversed() {
      guard match.numberOfRanges >= 2,
            let valueRange = Range(match.range(at: 1), in: result) else {
        continue
      }
      let value = String(result[valueRange])
      let wrapped = wrappedURI(
        value,
        kind: kind,
        baseURL: baseURL,
        makeURL: makeURL
      )
      result.replaceSubrange(valueRange, with: wrapped)
    }
    return result
  }

  private static func wrappedURI(
    _ value: String,
    kind: String,
    baseURL: URL,
    makeURL: (URL, String) -> URL?
  ) -> String {
    guard let absolute = URL(string: value, relativeTo: baseURL)?.absoluteURL,
          let localURL = makeURL(absolute, kind) else {
      return value
    }
    return localURL.absoluteString
  }
}
