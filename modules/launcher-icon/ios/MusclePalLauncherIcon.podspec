Pod::Spec.new do |s|
  s.name           = 'MusclePalLauncherIcon'
  s.version        = '1.0.0'
  s.summary        = 'Matches the Muscle Pal launcher icon to the selected accent'
  s.description    = s.summary
  s.author         = ''
  s.homepage       = 'https://oktayshakirov.com'
  s.license        = 'MIT'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files   = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
