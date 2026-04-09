var title = {
  'zhCN': '融资租赁业务系统-新小微',
  'en': 'Amix management platform'
};

// 获取浏览器语言设置标题内容
var type = sessionStorage && sessionStorage.getItem('lang') || navigator.language || navigator.browserLanguage;

document.title = title[type.replace(/-([\w+])/g, function(all, letter) {
  return letter.toUpperCase();
})];
