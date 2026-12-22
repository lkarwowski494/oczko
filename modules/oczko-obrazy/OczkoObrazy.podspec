require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

# Moduł Expo (ADR-0007, ADR-0045): przekodowanie zdjęcia do JPEG przez ImageIO. Rdzeń w pakiecie Pakiet/ (`swift test` na macOS), kompilowany
# tu wprost — bez kopii.
Pod::Spec.new do |s|
  s.name           = 'OczkoObrazy'
  s.version        = package['version']
  s.summary        = 'Photo re-encoding to upright JPEG without metadata'
  s.description    = 'Re-encodes a photo to an upright JPEG without EXIF or GPS on a user-initiated queue.'
  s.author         = ''
  s.homepage       = 'https://github.com/lkarwowski494/oczko'
  s.platforms      = { :ios => '18.0' } # ADR-0006: minimum iOS 18
  s.source         = { git: '' }
  s.static_framework = true
  s.swift_version  = '5.9'
  s.frameworks     = 'CoreGraphics', 'ImageIO', 'UniformTypeIdentifiers'
  s.dependency 'ExpoModulesCore'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'SWIFT_COMPILATION_MODE' => 'wholemodule' }
  s.source_files = ['ios/**/*.swift', 'Pakiet/Sources/OczkoObrazyRdzen/*.swift']
end
