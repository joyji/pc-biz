/* 公共方法 */
/* 获取文件后缀 */
const getImageUrl = name => {
  return new URL(name, import.meta.url).href;
};

export const suffix = (text) => {
  const suffixName = text.substring(text.lastIndexOf('.') + 1)
  return text === suffixName ? 'folder' : suffixName
}

/* 获取文件名 */
export const suffixName = (text) => {
  const pattern = /\.{1}[a-z]{1,}$/
  if (pattern.exec(text) !== null) {
    return (text.slice(0, pattern.exec(text).index))
  }
  return text
}
// 校验文件命名规则
export const volidateFileName = /[*|\\:\"<>?/\s]/

/* 计算文件大小 */
export const getFileSize = (fileByte) => {
  const fileSizeByte = fileByte
  let fileSizeMsg = ''
  if (fileSizeByte < 1048576) fileSizeMsg = `${(fileSizeByte / 1024).toFixed(2)}KB`
  else if (fileSizeByte === 1048576) fileSizeMsg = '1MB'
  else if (fileSizeByte > 1048576 && fileSizeByte < 1073741824) fileSizeMsg = `${(fileSizeByte / (1024 * 1024)).toFixed(2)}MB`
  else if (fileSizeByte > 1048576 && fileSizeByte === 1073741824) fileSizeMsg = '1GB'
  else if (fileSizeByte > 1073741824 && fileSizeByte < 1099511627776) fileSizeMsg = `${(fileSizeByte / (1024 * 1024 * 1024)).toFixed(2)}GB`
  else if (fileSizeByte > 1073741824 && fileSizeByte === 1099511627776) fileSizeMsg = '1TB'
  else fileSizeMsg = `${(fileSizeByte / (1024 * 1024 * 1024 * 1024)).toFixed(2)}TB`
  return fileSizeMsg
}

// 2.不同类型所对应的图片路径
const FILE_TYPE_PATH = {
  common: getImageUrl('../../../public/img/svg/common.svg'),
  folder: getImageUrl('../../../public/img/svg/folder.svg'),
  folderOpen: getImageUrl('../../../public/img/svg/folder-open.svg'),
  ai: getImageUrl('../../../public/img/svg/ai.svg'),
  app: getImageUrl('../../../public/img/svg/app.svg'),
  axure: getImageUrl('../../../public/img/svg/axure.svg'),
  book: getImageUrl('../../../public/img/svg/book.svg'),
  css: getImageUrl('../../../public/img/svg/css.svg'),
  dmg: getImageUrl('../../../public/img/svg/dmg.svg'),
  excel: getImageUrl('../../../public/img/svg/excel.svg'),
  exe: getImageUrl('../../../public/img/svg/exe.svg'),
  html: getImageUrl('../../../public/img/svg/html.svg'),
  img: getImageUrl('../../../public/img/svg/img.svg'),
  java: getImageUrl('../../../public/img/svg/java.svg'),
  js: getImageUrl('../../../public/img/svg/js.svg'),
  json: getImageUrl('../../../public/img/svg/json.svg'),
  keynote: getImageUrl('../../../public/img/svg/keynote.svg'),
  md: getImageUrl('../../../public/img/svg/md.svg'),
  music: getImageUrl('../../../public/img/svg/music.svg'),
  numbers: getImageUrl('../../../public/img/svg/numbers.svg'),
  pages: getImageUrl('../../../public/img/svg/pages.svg'),
  pdf: getImageUrl('../../../public/img/svg/pdf.svg'),
  php: getImageUrl('../../../public/img/svg/php.svg'),
  pkg: getImageUrl('../../../public/img/svg/pkg.svg'),
  ppt: getImageUrl('../../../public/img/svg/ppt.svg'),
  psd: getImageUrl('../../../public/img/svg/psd.svg'),
  python: getImageUrl('../../../public/img/svg/python.svg'),
  sh: getImageUrl('../../../public/img/svg/sh.svg'),
  sketch: getImageUrl('../../../public/img/svg/sketch.svg'),
  sql: getImageUrl('../../../public/img/svg/sql.svg'),
  text: getImageUrl('../../../public/img/svg/text.svg'),
  video: getImageUrl('../../../public/img/svg/video.svg'),
  vue: getImageUrl('../../../public/img/svg/vue.svg'),
  word: getImageUrl('../../../public/img/svg/word.svg'),
  xmind: getImageUrl('../../../public/img/svg/xmind.svg'),
  iso: getImageUrl('../../../public/img/svg/iso.svg'),
  zip: getImageUrl('../../../public/img/svg/zip.svg')
}

// 1.文件类型 集合
const FILE_TYPE_MAP = {
  folder: ['folder'],
  folderOpen: ['folder-open'],
  ai: ['ai', 'eps'],
  app: ['app'],
  axure: ['rp'],
  book: ['mobi', 'oeb', 'lit', 'xeb', 'ebx', 'rb', 'pdb', 'epub', 'azw3', 'hlp', 'chm', 'wdl', 'ceb', 'abm', 'pdg', 'caj'],
  css: ['css', 'less', 'sass'],
  dmg: ['dmg'],
  excel: ['csv', 'fods', 'ods', 'ots', 'xls', 'xlsm', 'xlsx', 'xlt', 'xltm', 'xltx'],
  exe: ['exe'],
  html: ['htm', 'html', 'mht'],
  img: ['png', 'bmp', 'jpg', 'jpeg', 'gif', 'webp', 'tga', 'exif', 'fpx', 'svg', 'hdri', 'raw'],
  java: ['jar', 'java'],
  js: ['js'],
  json: ['json'],
  keynote: ['key'],
  md: ['md', 'markdown'],
  music: ['mp3', 'cda', 'wav', 'wma', 'ra', 'mida', 'ogg', 'ape', 'flac', 'aac'],
  numbers: ['numbers'],
  pages: ['pages'],
  pdf: ['pdf'],
  php: ['php'],
  pkg: ['pkg'],
  ppt: ['fodp', 'odp', 'otp', 'pot', 'potm', 'potx', 'pps', 'ppsm', 'ppsx', 'ppt', 'pptm', 'pptx'],
  psd: ['psd'],
  python: ['python'],
  sh: ['sh'],
  sketch: ['sketch'],
  sql: ['sql'],
  text: ['text', 'txt'],
  video: ['mp4', 'avi', 'mov', 'rmvb', 'rm', 'flv', 'mpeg', 'wmv', 'mkv'],
  vue: ['vue'],
  word: ['doc', 'docm', 'docx', 'dot', 'dotm', 'dotx', 'epub', 'fodt', 'odt', 'ott', 'rtf'],
  xmind: ['xmind'],
  zip: ['zip', 'rar', 'tar', 'gz', 'gzip', 'uue', 'bz2', '7z', 'z', 'ace', 'lzh', 'arj', 'cab'],
  iso: ['iso']
}
// 目前支持通过扩展名,获取文件图标src
export const getFileIcon = (extname) => {
  let fileType = 'common'
  Object.keys(FILE_TYPE_MAP).forEach((type) => {
    FILE_TYPE_MAP[type].forEach((name) => {
      if (name === extname) {
        fileType = type
      }
    })
  })
  Object.keys(FILE_TYPE_PATH).forEach((item) => {
    if (fileType === item) {
      fileType = item
    }
  })
  return FILE_TYPE_PATH[fileType]
}

export const getFileSuffix = (extname) => {
  let fileType = 'common'
  Object.keys(FILE_TYPE_MAP).forEach((type) => {
    FILE_TYPE_MAP[type].forEach((name) => {
      if (name === extname) {
        fileType = type
      }
    })
  })
  return fileType
}
