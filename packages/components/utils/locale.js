import localeZhCN from 'ant-design-vue/locale/zh_CN';
import localeEn from 'ant-design-vue/locale/en_US';
import dayjs from 'dayjs';
import { I18N } from '@amix/tools' 

export const getCompLocale = () => {
    dayjs.locale(I18N.lang === 'zhCN' ? 'zh-cn' : 'en');
    return I18N.lang === 'zhCN' ? localeZhCN : localeEn;
}