require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

# SONDA (ADR-0044 §2, KO-309): kod jednorazowy; nie trafia do integracji ani do App Store. AlarmKit od iOS 26, cel aplikacji 18.0 (ADR-0006) → framework dołączony słabo.
Pod::Spec.new do |s|
  s.name           = 'OczkoSondaAlarmKit'
  s.version        = package['version']
  s.summary        = 'AlarmKit probe (throwaway)'
  s.description    = 'Schedules a paused AlarmKit timer so the Live Activity card can be tested on a locked iPhone.'
  s.author         = ''
  s.homepage       = 'https://github.com/lkarwowski494/oczko'
  s.platforms      = { :ios => '18.0' } # ADR-0006: minimum iOS 18 bez zmian
  s.source         = { git: '' }
  s.static_framework = true
  s.swift_version  = '5.9'
  s.weak_frameworks = 'AlarmKit'
  s.dependency 'ExpoModulesCore'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'SWIFT_COMPILATION_MODE' => 'wholemodule' }
  s.source_files = "ios/**/*.{h,m,mm,swift,hpp,cpp}"
end
