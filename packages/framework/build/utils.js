/*
 * @Author: rhuang
 * @Date: 2022-08-31 11:47:13
 * @LastEditTime: 2022-08-31 11:53:01
 * @LastEditors: rhuang
 * @Description:
 */
const getImageUrl = name => {
	return new URL(name, import.meta.url).href;
};

export {
	getImageUrl
}
