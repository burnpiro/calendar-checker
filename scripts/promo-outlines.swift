import Foundation
import AppKit
import CoreText
let data = FileHandle.standardInput.readDataToEndOfFile()
let entries = try JSONSerialization.jsonObject(with: data) as! [[String: Any]]
var result: [String: Any] = [:]
func n(_ x: CGFloat) -> String { String(format: "%.3f", Double(x)) }
for entry in entries {
    let id = entry["id"] as! String
    let text = entry["text"] as! String
    let size = entry["size"] as! Double
    let weight = entry["weight"] as? String ?? "regular"
    let font = NSFont.systemFont(ofSize: size, weight: weight == "bold" ? .bold : weight == "semibold" ? .semibold : .regular)
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: font, .kern: entry["tracking"] as? Double ?? 0]))
    let path = CGMutablePath()
    for rawRun in CTLineGetGlyphRuns(line) as! [CTRun] {
        let count = CTRunGetGlyphCount(rawRun)
        var glyphs = [CGGlyph](repeating: 0, count: count)
        var positions = [CGPoint](repeating: .zero, count: count)
        CTRunGetGlyphs(rawRun, CFRange(location: 0, length: 0), &glyphs)
        CTRunGetPositions(rawRun, CFRange(location: 0, length: 0), &positions)
        let attributes = CTRunGetAttributes(rawRun) as NSDictionary
        let runFont = attributes[kCTFontAttributeName] as! CTFont
        for i in 0..<count {
            if let glyph = CTFontCreatePathForGlyph(runFont, glyphs[i], nil) {
                path.addPath(glyph, transform: CGAffineTransform(translationX: positions[i].x, y: positions[i].y))
            }
        }
    }
    var d = ""
    path.applyWithBlock { raw in
        let e = raw.pointee
        switch e.type {
        case .moveToPoint: d += "M\(n(e.points[0].x)) \(n(e.points[0].y))"
        case .addLineToPoint: d += "L\(n(e.points[0].x)) \(n(e.points[0].y))"
        case .addQuadCurveToPoint: d += "Q\(n(e.points[0].x)) \(n(e.points[0].y)) \(n(e.points[1].x)) \(n(e.points[1].y))"
        case .addCurveToPoint: d += "C\(n(e.points[0].x)) \(n(e.points[0].y)) \(n(e.points[1].x)) \(n(e.points[1].y)) \(n(e.points[2].x)) \(n(e.points[2].y))"
        case .closeSubpath: d += "Z"
        @unknown default: break
        }
    }
    result[id] = ["path": d, "width": CTLineGetTypographicBounds(line, nil, nil, nil)]
}
let output = try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys])
FileHandle.standardOutput.write(output)
