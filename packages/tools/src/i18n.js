import { getItem, setItem } from "./cache";

// 目前支持的语言类型
const langType = [
  {
    lang: "zhCN",
    name: "简体中文",
  },
  {
    lang: "en",
    name: "ENGLISH",
  },
];

// 中线转驼峰
const toHump = (name) => {
  let _name = name;
  if("zh" === name){
    _name = "zhCN"
  }
  return _name.replace(/-([\w+])/g, (all, letter) => {
    return letter.toUpperCase();
  });
};

let lang =
  getItem("lang") || toHump(navigator.language || navigator.browserLanguage);

const use = (dataSource) => {
  setItem("langData", dataSource);
  setItem("lang", lang);
  window.langData = dataSource[lang];
};

const switchLang = (targetLang) => {
  setItem("lang", targetLang);
  window.langData = JSON.parse(getItem("langData"))[targetLang];
};

const updateLangData = (dataSource) => {
  window.langData = {
    ...window.langData,
    ...dataSource,
  };
};

export { use, switchLang, updateLangData, langType, lang };
