Pod::Spec.new do |s|
  s.name           = 'ChophimHls'
  s.version        = '1.0.0'
  s.summary        = 'Chophim HLS transport provider for expo-video.'
  s.description    = 'Serves HLS through a loopback proxy with browser headers and correct media types.'
  s.author         = 'Chophim'
  s.homepage       = 'https://chophim-cdn.fun'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: 'https://github.com/inhoangvinh-ai/chophim-ios.git' }
  s.static_framework = true
  s.swift_version  = '5.9'

  s.dependency 'ExpoModulesCore'
  s.dependency 'ExpoVideo'

  s.frameworks = 'Network'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }

  s.source_files = '**/*.{h,m,mm,swift,hpp,cpp}'
end
