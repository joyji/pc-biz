// 所有语言的出入口
import en from './en'
import zhCN from './zh_CN'
import { I18N } from '@amix/tools'

const langObj = {en: {...en}, zhCN: {...zhCN}}
let lang = I18N.lang
window.addEventListener('sessionStorageChange', (event) => {  
    if(event.detail.key === 'lang'){
        lang = event.detail.value || I18N.lang
    }
}); 
export const getComponentLangData = () => langObj[lang]
