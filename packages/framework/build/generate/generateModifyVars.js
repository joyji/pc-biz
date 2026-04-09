/*
 * @Author: rhuang
 * @Date: 2022-08-31 09:54:46
 * @LastEditTime: 2022-08-31 11:19:04
 * @LastEditors: rhuang
 * @Description:
 */
import resolveConfig from '../config/inject.js';
import theme from 'ant-design-vue/lib/theme'
import convertLegacyToken from 'ant-design-vue/lib/theme/convertLegacyToken'

const {defaultAlgorithm, defaultSeed} = theme;
const mapToken = defaultAlgorithm(defaultSeed);
const v3Token = convertLegacyToken(mapToken);

var config = resolveConfig();

/**
 * less global variable
 */
export function generateModifyVars() {


//   const modifyVars = getThemeVariables({ dark });
	return {
		...v3Token,
		'@font-size-base': config.fontSize,
		'@tableCellPadding': config.tableCellPadding, '@tableHeadFontSize': config.tableHeadFontSize,
		'@font-size-text': config.cusFontSizeText, '@input-height-base': config.inputHeightBase,
		'@padding-md': config.btnPadding, '@btn-height-base': config.btnHeight,
		'@menuHeight': config.menuHeight, '@formItemBottom': config.formItemBottom,
		'@inputHeightBase': config.inputHeightBase, '@legendBottom': config.legendBottom,
		'@font-family': config.fontFamily, '@primary-color': config.primaryColor,
	};
}
