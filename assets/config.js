/**
 * 站点下载配置：所有 GitHub Release 链接与资源匹配规则集中在这里。
 * 发新版时通常只需在 GitHub 上传附件，无需改本文件；
 * 若附件命名变化，只改 assetPatterns / slots 即可。
 */
window.TENDON_SITE_CONFIG = {
  repo: 'Amyhappy132/For_Tendon',
  github: 'https://github.com/Amyhappy132/For_Tendon',
  releases: 'https://github.com/Amyhappy132/For_Tendon/releases',
  docs: 'https://github.com/Amyhappy132/For_Tendon#readme',
  issues: 'https://github.com/Amyhappy132/For_Tendon/issues',

  android: {
    version: '2.0',
    minOs: 'Android 8.0+（API 26）',
    packageName: 'com.example.tendonai',
    // 优先级从高到低：优先 release 包，避免误选 debug / unaligned
    assetPatterns: [
      /tendonai.*release.*\.apk$/i,
      /tendon.*release.*\.apk$/i,
      /tendonai.*\.apk$/i,
      /\.apk$/i
    ],
    excludePatterns: [/debug/i, /unaligned/i]
  },

  windows: {
    version: '1.0.0',
    minOs: 'Windows 10 / 11（64 位）',
    assetPatterns: [
      /wristguard.*win.*\.zip$/i,
      /tendonai.*win.*\.zip$/i,
      /wristguard.*\.zip$/i,
      /wristguard.*\.exe$/i,
      /\.zip$/i,
      /\.exe$/i
    ],
    // 若 Release 单独上传了三款客户端，这里会显示各自的下载按钮
    slots: [
      { key: 'patient', label: '患者端 WristGuard', patterns: [/patient.*\.zip$/i, /wristguard.*\.exe$/i] },
      { key: 'doctor', label: '医生端 Electron', patterns: [/doctor.*\.zip$/i, /doctor.*\.exe$/i] },
      { key: 'admin', label: '管理端 Electron', patterns: [/admin.*\.zip$/i, /admin.*\.exe$/i] }
    ]
  }
};
