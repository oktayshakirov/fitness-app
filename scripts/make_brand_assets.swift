// Builds every shipped brand and muscle image from the source artwork:
//   assets/brand/studio/  -> app icon, Android adaptive layers, splash, favicon, logo
//   assets/ui/muscle-groups/      -> assets/ui/muscles/<muscle>.png, trimmed and small for the UI
// Run from the repo root: swift scripts/make_brand_assets.swift
import CoreGraphics
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!

func load(_ path: String) -> CGImage {
  guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
    let img = CGImageSourceCreateImageAtIndex(src, 0, nil)
  else { fatalError("could not read \(path)") }
  return img
}

func canvas(_ w: Int, _ h: Int, opaque: Bool = false) -> CGContext {
  let info = opaque ? CGImageAlphaInfo.noneSkipLast : CGImageAlphaInfo.premultipliedLast
  let c = CGContext(
    data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
    space: sRGB, bitmapInfo: info.rawValue)!
  c.interpolationQuality = .high
  return c
}

func write(_ img: CGImage, _ path: String) {
  let dest = CGImageDestinationCreateWithURL(
    URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, img, nil)
  guard CGImageDestinationFinalize(dest) else { fatalError("could not write \(path)") }
  print("wrote \(path)")
}

/// Premultiplied RGBA bytes of an image at its own size, top row first.
func pixels(_ img: CGImage) -> [UInt8] {
  let c = canvas(img.width, img.height)
  c.draw(img, in: CGRect(x: 0, y: 0, width: img.width, height: img.height))
  return Array(UnsafeBufferPointer(start: c.data!.assumingMemoryBound(to: UInt8.self), count: img.width * img.height * 4))
}

/// The box around visible pixels; faint generator noise below `threshold` alpha is ignored.
func artBounds(_ img: CGImage, threshold: UInt8 = 40) -> CGRect {
  let p = pixels(img)
  var (x0, y0, x1, y1) = (img.width, img.height, 0, 0)
  for y in 0..<img.height {
    for x in 0..<img.width where p[(y * img.width + x) * 4 + 3] > threshold {
      x0 = min(x0, x); y0 = min(y0, y); x1 = max(x1, x); y1 = max(y1, y)
    }
  }
  return CGRect(x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1)
}

/// Draws the part of `img` inside `box` (top-left origin) scaled by `scale` and centred on a square canvas.
func centred(_ img: CGImage, box: CGRect, scale: CGFloat, in c: CGContext, size: Int) {
  let s = CGFloat(size)
  let cropped = img.cropping(to: box)!
  let w = box.width * scale, h = box.height * scale
  c.draw(cropped, in: CGRect(x: (s - w) / 2, y: (s - h) / 2, width: w, height: h))
}

func resized(_ img: CGImage, to size: Int, opaque: Bool = true) -> CGImage {
  let c = canvas(size, size, opaque: opaque)
  c.draw(img, in: CGRect(x: 0, y: 0, width: size, height: size))
  return c.makeImage()!
}

/// Fits the art to a square with a little padding.
func fitted(_ img: CGImage, size: Int, padding: CGFloat) -> CGImage {
  let box = artBounds(img)
  let scale = CGFloat(size) * (1 - 2 * padding) / max(box.width, box.height)
  let c = canvas(size, size)
  centred(img, box: box, scale: scale, in: c, size: size)
  return c.makeImage()!
}

let brand = "assets/brand"
let cobalt = CGColor(srgbRed: 39/255, green: 71/255, blue: 245/255, alpha: 1)
let paleBlue = CGColor(srgbRed: 190/255, green: 203/255, blue: 1, alpha: 1)
// Three-quarter barbell back squat, 1.15 s into the pipeline's male loop.
let squat = load("\(brand)/studio/barbell-squat.png")
let art = canvas(1024, 1024)
art.setStrokeColor(paleBlue)
art.setLineWidth(14)
art.saveGState()
art.translateBy(x: 512, y: 512)
art.rotate(by: .pi / 9)
art.strokeEllipse(in: CGRect(x: -440, y: -305, width: 880, height: 610))
art.restoreGState()
let bounds = artBounds(squat)
centred(squat, box: bounds, scale: 810 / max(bounds.width, bounds.height), in: art, size: 1024)
let mark = art.makeImage()!
func icon(background: CGColor) -> CGImage {
  let c = canvas(1024, 1024, opaque: true)
  let rect = CGRect(x: 0, y: 0, width: 1024, height: 1024)
  c.setFillColor(background)
  c.fill(rect)
  c.draw(mark, in: rect)
  return c.makeImage()!
}
let appIcon = icon(background: cobalt)
let watchIcon = icon(background: CGColor(srgbRed: 103/255, green: 132/255, blue: 1, alpha: 1))
write(watchIcon, "\(brand)/watch-icon.png")
write(watchIcon, "targets/watch/Assets.xcassets/AppIcon.appiconset/App-Icon-1024x1024@1x.png")
let widgetIcons = "targets/widget/Assets.xcassets/AppIcon.appiconset"
for file in try FileManager.default.contentsOfDirectory(atPath: widgetIcons) where file.hasSuffix(".png") {
  let path = "\(widgetIcons)/\(file)"
  write(resized(appIcon, to: load(path).width), path)
}

/// The logo with the app name under it in Poppins, the name in `nameColor`.
func splashImage(nameColor: CGColor) -> CGImage {
  let size: CGFloat = 512
  let c = canvas(Int(size), Int(size))
  let font = URL(fileURLWithPath: "node_modules/@expo-google-fonts/poppins/700Bold/Poppins_700Bold.ttf")
  CTFontManagerRegisterFontsForURL(font as CFURL, .process, nil)
  let area = artBounds(mark)
  let markHeight: CGFloat = 252
  let scale = markHeight / max(area.width, area.height)
  let (width, height) = (area.width * scale, area.height * scale)
  let top: CGFloat = 92
  c.draw(mark.cropping(to: area)!, in: CGRect(x: (size - width) / 2, y: size - top - height, width: width, height: height))
  let attributes: [CFString: Any] = [
    kCTFontAttributeName: CTFontCreateWithName("Poppins-Bold" as CFString, 60, nil),
    kCTForegroundColorAttributeName: nameColor,
  ]
  let text = CFAttributedStringCreate(nil, "Muscle Pal" as CFString, attributes as CFDictionary)!
  let line = CTLineCreateWithAttributedString(text)
  let textWidth = CGFloat(CTLineGetTypographicBounds(line, nil, nil, nil))
  c.textPosition = CGPoint(x: (size - textWidth) / 2, y: size - top - height - 72)
  CTLineDraw(line, c)
  return c.makeImage()!
}

/// Android 12+ shows the splash icon through a circle two thirds of its size: shrink the whole
/// logo-and-name block until its farthest pixel sits inside that circle.
func fitInCircle(_ img: CGImage) -> CGImage {
  let size = img.width
  let box = artBounds(img)
  let data = pixels(img)
  var reach: CGFloat = 1
  for y in Int(box.minY)..<Int(box.maxY) {
    for x in Int(box.minX)..<Int(box.maxX) where data[(y * size + x) * 4 + 3] > 40 {
      reach = max(reach, hypot(CGFloat(x) - box.midX, CGFloat(y) - box.midY))
    }
  }
  let radius = CGFloat(size) / 3 * 0.94
  let c = canvas(size, size)
  centred(img, box: box, scale: radius / reach, in: c, size: size)
  return c.makeImage()!
}

write(resized(appIcon, to: 1024), "\(brand)/icon.png")
write(resized(appIcon, to: 196), "\(brand)/favicon.png")
let darkSplash = splashImage(nameColor: paleBlue)
let lightSplash = splashImage(nameColor: cobalt)
write(darkSplash, "\(brand)/splash.png")
write(lightSplash, "\(brand)/splash-light.png")
write(fitInCircle(darkSplash), "\(brand)/splash-android.png")
write(fitInCircle(lightSplash), "\(brand)/splash-android-light.png")
write(fitted(mark, size: 256, padding: 0.02), "\(brand)/logo.png")

// Android adaptive icon: the launcher can mask down to a circle of 66/108 of the canvas, so the
// farthest visible pixel from the art's centre has to stay inside that circle.
let box = artBounds(mark)
let data = pixels(mark)
var reach: CGFloat = 0
for y in Int(box.minY)...Int(box.maxY - 1) {
  for x in Int(box.minX)...Int(box.maxX - 1) where data[(y * mark.width + x) * 4 + 3] > 40 {
    reach = max(reach, hypot(CGFloat(x) - box.midX, CGFloat(y) - box.midY))
  }
}
let adaptiveSize = 1024
// Some launchers (Pixel on Android 16) crop tighter than the 66 dp guideline, so stay well inside it.
let safeRadius = CGFloat(adaptiveSize) * (44.0 / 108.0) / 2
let foreground = canvas(adaptiveSize, adaptiveSize)
centred(mark, box: box, scale: safeRadius / reach, in: foreground, size: adaptiveSize)
let foregroundImage = foreground.makeImage()!
write(foregroundImage, "\(brand)/adaptive-foreground.png")

// Legacy and round Android icons (older launchers): flat background, no glow ring at the edge.
let flat = canvas(adaptiveSize, adaptiveSize, opaque: true)
flat.setFillColor(cobalt)
flat.fill(CGRect(x: 0, y: 0, width: adaptiveSize, height: adaptiveSize))
centred(mark, box: box, scale: CGFloat(adaptiveSize) * 0.36 / reach, in: flat, size: adaptiveSize)
write(flat.makeImage()!, "\(brand)/icon-android.png")

// A single alpha silhouette stays legible when tinted by the launcher.
let monoContext = canvas(adaptiveSize, adaptiveSize)
let monoRect = CGRect(x: 0, y: 0, width: adaptiveSize, height: adaptiveSize)
monoContext.clip(to: monoRect, mask: foregroundImage)
monoContext.setFillColor(CGColor(gray: 1, alpha: 1))
monoContext.fill(monoRect)
let mono = monoContext.makeImage()!
write(mono, "\(brand)/adaptive-monochrome.png")
write(fitted(mono, size: 96, padding: 0.02), "\(brand)/notification-icon.png")
let wearLayers = "targets/wear/src/main/res/drawable-nodpi"
write(foregroundImage, "\(wearLayers)/launcher_foreground.png")
write(mono, "\(wearLayers)/launcher_monochrome.png")

// Keep the shading of the source artwork while moving yellow-green highlights into blue.
func studioHighlights(_ image: CGImage) -> CGImage {
  let c = canvas(image.width, image.height)
  c.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
  let bytes = c.data!.assumingMemoryBound(to: UInt8.self)
  for i in stride(from: 0, to: image.width * image.height * 4, by: 4) {
    let r = Double(bytes[i]), g = Double(bytes[i + 1]), b = Double(bytes[i + 2])
    if g >= r * 0.96, g > b * 1.25, r > b * 1.15 {
      bytes[i] = UInt8(b)
      bytes[i + 1] = UInt8(b + (g - b) * 0.30)
      bytes[i + 2] = UInt8(g)
    }
  }
  return c.makeImage()!
}

// Two lights for the Form Studio contact sheet, with registration marks and a floor ellipse.
for (name, inner, outer) in [("warm", [0.94, 0.88, 0.76], [0.32, 0.30, 0.28]),
                             ("cool", [0.78, 0.84, 0.88], [0.23, 0.27, 0.31])] {
  let c = canvas(600, 480, opaque: true)
  let stops = (inner + [1.0] + outer + [1.0]).map { CGFloat($0) }
  let light = CGGradient(colorSpace: sRGB, colorComponents: stops, locations: [0, 1], count: 2)!
  c.drawRadialGradient(light, startCenter: CGPoint(x: 300, y: 240), startRadius: 60,
                       endCenter: CGPoint(x: 300, y: 240), endRadius: 402,
                       options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  c.setStrokeColor(CGColor(gray: 1, alpha: 0.32))
  c.setLineDash(phase: 0, lengths: [5, 9])
  c.strokeLineSegments(between: [CGPoint(x: 300, y: 0), CGPoint(x: 300, y: 480),
                                 CGPoint(x: 0, y: 96), CGPoint(x: 600, y: 96)])
  c.setLineDash(phase: 0, lengths: [])
  c.setLineWidth(2)
  c.setStrokeColor(CGColor(gray: 1, alpha: 0.72))
  c.strokeEllipse(in: CGRect(x: 48, y: 34, width: 504, height: 110))
  for x in [24, 576] {
    for y in [22, 458] {
      c.move(to: CGPoint(x: x == 24 ? 56 : 544, y: y))
      c.addLine(to: CGPoint(x: x, y: y))
      c.addLine(to: CGPoint(x: x, y: y == 22 ? 54 : 426))
    }
  }
  c.strokePath()
  write(c.makeImage()!, "\(brand)/studio/\(name)-stage.png")
}

// Muscle icons: the artwork is 1254 px with wide margins; the UI shows it at 28-64 pt.
let muscles = [
  "chest", "shoulders", "biceps", "triceps", "forearms", "abs", "quadriceps", "hamstrings", "glutes",
  "calves", "lats", "traps", "middle_back", "lower_back", "adductors", "abductors", "neck",
]
let output = "assets/ui/muscles"
try FileManager.default.createDirectory(atPath: output, withIntermediateDirectories: true)
for muscle in muscles {
  write(fitted(studioHighlights(load("assets/ui/muscle-groups/\(muscle).png")), size: 256, padding: 0.03), "\(output)/\(muscle).png")
}

// Model pictures: 2:3 full body with the figure filling the height, so male and female line up,
// and the head-and-shoulders portraits, whose own framing is made for a circular crop.
let models = "assets/ui/models"
try FileManager.default.createDirectory(atPath: models, withIntermediateDirectories: true)
for model in ["male", "female"] {
  let body = load("assets/content/heroes/\(model)/hero.webp")
  let (w, h) = (600, 900)
  let area = artBounds(body)
  let scale = CGFloat(h) * 0.96 / area.height
  let c = canvas(w, h)
  c.draw(
    body.cropping(to: area)!,
    in: CGRect(
      x: (CGFloat(w) - area.width * scale) / 2, y: CGFloat(h) * 0.02,
      width: area.width * scale, height: area.height * scale))
  write(c.makeImage()!, "\(models)/\(model)-body.png")
  let faceSize = area.height * 0.29
  let portrait = CGRect(x: area.midX - faceSize / 2, y: area.minY, width: faceSize, height: faceSize).integral
  write(resized(body.cropping(to: portrait)!, to: 256, opaque: false), "\(models)/\(model)-profile.png")
}
