// Builds every shipped brand and muscle image from the source artwork:
//   assets/brand/dumbbell-grip.png and src/accent-colors.json -> launcher icons, alternate accents and transparent in-app logo
//   The original turquoise mark also supplies the favicon, notification icon, and banner mark.
//   assets/brand/chest-identity/ -> splash
//   assets/brand/banner-athletes.png -> banner portraits and Google Play feature graphic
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
let turquoise = CGColor(srgbRed: 0/255, green: 109/255, blue: 105/255, alpha: 1)
let paleMint = CGColor(srgbRed: 144/255, green: 240/255, blue: 231/255, alpha: 1)
// Keep the original drawn chest outline and change only the lime highlights.
func turquoiseHighlights(_ image: CGImage) -> CGImage {
  let context = canvas(image.width, image.height)
  context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
  let bytes = context.data!.assumingMemoryBound(to: UInt8.self)
  for offset in stride(from: 0, to: image.width * image.height * 4, by: 4) {
    let (r, g, b) = (Double(bytes[offset]), Double(bytes[offset + 1]), Double(bytes[offset + 2]))
    if g > 16, r > g * 0.53, r < g * 1.08, b < g * 0.56 {
      bytes[offset] = UInt8(g * 107 / 229)
      bytes[offset + 1] = UInt8(g)
      bytes[offset + 2] = UInt8(g * 219 / 229)
    }
  }
  return context.makeImage()!
}
let identity = "\(brand)/chest-identity"
let mark = fitted(turquoiseHighlights(load("\(identity)/logo-mark.png")), size: 1024, padding: 0.12)
for name in ["logo-mark", "logo-gradient", "logo-wordmark"] {
  let path = "\(identity)/\(name).png"
  write(turquoiseHighlights(load(path)), path)
}
let launcherMark = load("\(brand)/dumbbell-grip.png")
let graphite = CGColor(srgbRed: 22/255, green: 24/255, blue: 29/255, alpha: 1)
func icon(_ image: CGImage, background: CGColor, padding: CGFloat) -> CGImage {
  let c = canvas(1024, 1024, opaque: true)
  let rect = CGRect(x: 0, y: 0, width: 1024, height: 1024)
  c.setFillColor(background)
  c.fill(rect)
  c.draw(fitted(image, size: 1024, padding: padding), in: rect)
  return c.makeImage()!
}
let appIcon = icon(launcherMark, background: graphite, padding: 0.11)
let watchBackground = CGColor(srgbRed: 61/255, green: 92/255, blue: 94/255, alpha: 1)
let watchIcon = icon(launcherMark, background: watchBackground, padding: 0.15)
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

/// Adds a translucent glass panel that borrows its tint from the banner lighting.
func drawBannerGlass(in context: CGContext) {
  let panel = CGRect(x: 100, y: 205, width: 684, height: 589)
  let shape = CGPath(roundedRect: panel, cornerWidth: 42, cornerHeight: 42, transform: nil)

  context.saveGState()
  context.setShadow(offset: CGSize(width: 0, height: -12), blur: 24, color: CGColor(gray: 0, alpha: 0.22))
  context.addPath(shape)
  context.setFillColor(CGColor(gray: 0, alpha: 0.05))
  context.fillPath()
  context.restoreGState()

  context.saveGState()
  context.addPath(shape)
  context.clip()
  let tint = CGGradient(colorsSpace: sRGB, colors: [
    CGColor(srgbRed: 0.66, green: 0.91, blue: 0.90, alpha: 0.085),
    CGColor(srgbRed: 0.22, green: 0.46, blue: 0.47, alpha: 0.026),
    CGColor(srgbRed: 0.16, green: 0.28, blue: 0.32, alpha: 0.065),
  ] as CFArray, locations: [0, 0.48, 1])!
  context.drawLinearGradient(tint, start: CGPoint(x: 118, y: 810), end: CGPoint(x: 744, y: 205), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])

  // A soft diagonal reflection picks up the lighting already in the studio scene.
  let reflected = CGMutablePath()
  reflected.move(to: CGPoint(x: 100, y: 810))
  reflected.addLine(to: CGPoint(x: 532, y: 810))
  reflected.addLine(to: CGPoint(x: 128, y: 426))
  reflected.addLine(to: CGPoint(x: 89, y: 426))
  reflected.closeSubpath()
  context.saveGState()
  context.addPath(reflected)
  context.clip()
  let sheen = CGGradient(colorsSpace: sRGB, colors: [
    CGColor(srgbRed: 0.84, green: 1, blue: 0.99, alpha: 0.098),
    CGColor(srgbRed: 0.84, green: 1, blue: 0.99, alpha: 0),
  ] as CFArray, locations: [0, 1])!
  context.drawLinearGradient(sheen, start: CGPoint(x: 140, y: 785), end: CGPoint(x: 165, y: 493), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  context.restoreGState()
  context.restoreGState()

  // Catch a second, softer refraction just inside the polished edge.
  context.saveGState()
  let inset = CGPath(roundedRect: panel.insetBy(dx: 4.5, dy: 4.5), cornerWidth: 37.5, cornerHeight: 37.5, transform: nil)
  context.addPath(inset)
  context.setLineWidth(7)
  context.replacePathWithStrokedPath()
  context.clip()
  let refraction = CGGradient(colorsSpace: sRGB, colors: [
    CGColor(srgbRed: 0.72, green: 1, blue: 0.97, alpha: 0.19),
    CGColor(srgbRed: 0.52, green: 0.81, blue: 0.83, alpha: 0.025),
    CGColor(srgbRed: 0.55, green: 0.97, blue: 0.90, alpha: 0.17),
  ] as CFArray, locations: [0, 0.43, 1])!
  context.drawLinearGradient(refraction, start: CGPoint(x: 137, y: 794), end: CGPoint(x: 748, y: 206), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  context.restoreGState()

  // Use a continuous, shaded rim with brighter reflections near opposite corners.
  context.saveGState()
  context.addPath(shape)
  context.setLineWidth(2.1)
  context.replacePathWithStrokedPath()
  context.clip()
  let rim = CGGradient(colorsSpace: sRGB, colors: [
    CGColor(srgbRed: 0.82, green: 1, blue: 0.98, alpha: 0.81),
    CGColor(srgbRed: 0.53, green: 0.88, blue: 0.86, alpha: 0.17),
    CGColor(srgbRed: 0.48, green: 0.87, blue: 0.83, alpha: 0.49),
  ] as CFArray, locations: [0, 0.56, 1])!
  context.drawLinearGradient(rim, start: CGPoint(x: 192, y: 794), end: CGPoint(x: 690, y: 217), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  context.restoreGState()
}

/// The banner pairs the approved athlete identities in the original angled composition.
func makeBanner() -> CGImage {
  let c = canvas(1774, 887, opaque: true)
  let background = CGGradient(
    colorsSpace: sRGB,
    colors: [
      CGColor(srgbRed: 11/255, green: 13/255, blue: 17/255, alpha: 1),
      CGColor(srgbRed: 26/255, green: 42/255, blue: 45/255, alpha: 1),
    ] as CFArray, locations: [0, 1])!
  c.drawLinearGradient(background, start: CGPoint(x: 180, y: 0),
                       end: CGPoint(x: 1530, y: 800),
                       options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
  c.setFillColor(CGColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.024))
  c.move(to: CGPoint(x: 722, y: 0))
  c.addLine(to: CGPoint(x: 1110, y: 887))
  c.addLine(to: CGPoint(x: 1580, y: 887))
  c.addLine(to: CGPoint(x: 1170, y: 0))
  c.closePath()
  c.fillPath()

  drawBannerGlass(in: c)
  c.draw(load("\(brand)/banner-athletes.png"), in: CGRect(x: 793, y: -35, width: 895, height: 895))
  let area = artBounds(launcherMark)
  let width: CGFloat = 360
  let height = area.height * width / area.width
  let centre: CGFloat = 442
  c.draw(launcherMark.cropping(to: area)!, in: CGRect(x: centre - width / 2, y: 595 - height / 2, width: width, height: height))

  let attributes: [CFString: Any] = [
    kCTFontAttributeName: CTFontCreateWithName("Poppins-Bold" as CFString, 102, nil),
    kCTForegroundColorAttributeName: CGColor(gray: 1, alpha: 1),
  ]
  let title = CFAttributedStringCreate(nil, "Muscle Pal" as CFString, attributes as CFDictionary)!
  let line = CTLineCreateWithAttributedString(title)
  let textWidth = CGFloat(CTLineGetTypographicBounds(line, nil, nil, nil))
  c.textPosition = CGPoint(x: centre - textWidth / 2, y: 323)
  CTLineDraw(line, c)
  c.setFillColor(CGColor(srgbRed: 107/255, green: 229/255, blue: 219/255, alpha: 1))
  c.addPath(CGPath(roundedRect: CGRect(x: centre - 137, y: 265, width: 274, height: 5), cornerWidth: 2.5, cornerHeight: 2.5, transform: nil))
  c.fillPath()
  return c.makeImage()!
}

/// The farthest visible pixel from the art's center, used for circular masks.
func visibleRadius(_ image: CGImage, box: CGRect) -> CGFloat {
  let data = pixels(image)
  var radius: CGFloat = 1
  for y in Int(box.minY)..<Int(box.maxY) {
    for x in Int(box.minX)..<Int(box.maxX) where data[(y * image.width + x) * 4 + 3] > 40 {
      radius = max(radius, hypot(CGFloat(x) - box.midX, CGFloat(y) - box.midY))
    }
  }
  return radius
}

/// Android 12+ shows the splash icon through a circle two thirds of its size.
func fitInCircle(_ image: CGImage) -> CGImage {
  let size = image.width
  let box = artBounds(image)
  let radius = CGFloat(size) / 3 * 0.94
  let c = canvas(size, size)
  centred(image, box: box, scale: radius / visibleRadius(image, box: box), in: c, size: size)
  return c.makeImage()!
}

write(resized(appIcon, to: 1024), "\(brand)/icon.png")
write(resized(appIcon, to: 196), "\(brand)/favicon.png")
let darkSplash = splashImage(nameColor: paleMint)
let banner = makeBanner()
write(banner, "\(brand)/banner.png")
let feature = canvas(1024, 500, opaque: true)
let featureHeight = 1024 * CGFloat(banner.height) / CGFloat(banner.width)
feature.draw(banner, in: CGRect(x: 0, y: (500 - featureHeight) / 2, width: 1024, height: featureHeight))
write(feature.makeImage()!, "assets/screenshots/Google-Play/Feature-graphic.png")
write(darkSplash, "\(brand)/splash.png")
write(fitInCircle(darkSplash), "\(brand)/splash-android.png")
write(fitted(launcherMark, size: 256, padding: 0.02), "\(brand)/logo.png")

let adaptiveSize = 1024
let box = artBounds(launcherMark)
let reach = visibleRadius(launcherMark, box: box)

// Keep the art inside the launcher mask, including launchers that crop tighter than 66 dp.
func adaptiveForeground(_ mark: CGImage) -> CGImage {
  let safeRadius = CGFloat(adaptiveSize) * (44.0 / 108.0) / 2
  let foreground = canvas(adaptiveSize, adaptiveSize)
  centred(mark, box: box, scale: safeRadius / reach, in: foreground, size: adaptiveSize)
  return foreground.makeImage()!
}

let foregroundImage = adaptiveForeground(launcherMark)
write(foregroundImage, "\(brand)/adaptive-foreground.png")

// Recolor the turquoise facets and cuff while retaining their shading and the original hand.
func launcherAccent(_ image: CGImage, hex: String) -> CGImage {
  let value = Int(hex.dropFirst(), radix: 16)!
  let accent = [16, 8, 0].map { Double((value >> $0) & 255) / 255 }
  let context = canvas(image.width, image.height)
  context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
  let bytes = context.data!.assumingMemoryBound(to: UInt8.self)
  for offset in stride(from: 0, to: image.width * image.height * 4, by: 4) {
    let alpha = Double(bytes[offset + 3]) / 255
    guard alpha > 0 else { continue }
    let r = Double(bytes[offset]) / (255 * alpha)
    let g = Double(bytes[offset + 1]) / (255 * alpha)
    let b = Double(bytes[offset + 2]) / (255 * alpha)
    let strength = min(1, (min(g, b) - r - 0.09) / 0.15)
    guard strength > 0 else { continue }
    let luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    for (channel, original) in [r, g, b].enumerated() {
      let base = accent[channel]
      let shaded = luminance <= 0.73
        ? base * luminance / 0.73
        : base + (1 - base) * (luminance - 0.73) / 0.27
      let composite = original + (shaded - original) * strength
      bytes[offset + channel] = UInt8((min(1, max(0, composite)) * alpha * 255).rounded())
    }
  }
  return context.makeImage()!
}

struct AccentPalette: Decodable { let dark: String }
let accentPalettes = try JSONDecoder().decode([String: AccentPalette].self,
  from: Data(contentsOf: URL(fileURLWithPath: "src/accent-colors.json")))
let accentIcons = "\(brand)/accent-icons"
try FileManager.default.createDirectory(atPath: accentIcons, withIntermediateDirectories: true)
for (accent, palette) in accentPalettes.sorted(by: { $0.key < $1.key }) where accent != "turquoise" {
  let mark = launcherAccent(launcherMark, hex: palette.dark)
  write(icon(mark, background: graphite, padding: 0.11), "\(accentIcons)/\(accent).png")
  write(resized(adaptiveForeground(mark), to: 432, opaque: false), "\(accentIcons)/\(accent)-foreground.png")
}

// Legacy and round Android icons (older launchers): flat background, no glow ring at the edge.
let flat = canvas(adaptiveSize, adaptiveSize, opaque: true)
flat.setFillColor(graphite)
flat.fill(CGRect(x: 0, y: 0, width: adaptiveSize, height: adaptiveSize))
centred(launcherMark, box: box, scale: CGFloat(adaptiveSize) * 0.36 / reach, in: flat, size: adaptiveSize)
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
      bytes[i] = UInt8(b + (g - b) * 0.38)
      bytes[i + 1] = UInt8(g)
      bytes[i + 2] = UInt8(b + (g - b) * 0.95)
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
