/**
 * 框架通用接口
 *
 * 基础框架应用层向视图层返回消息格式规格：{code:2000,msg:'登录成功'}
 * code:
 *  [1000,2000) 空值
 *      1001 --- 表单项字段为空
 *
 *  [2000,3000) 消息发送成功
 *  [3000,4000) 待定
 *  [4000,5000) 消息发送失败
 *      4004 --- 找不到资源
 *      4000 --- bad请求
 *      4008 --- 登录超时
 *  [5000,6000) 服务器错误
 *      5001 --- 服务器返回消息缺失
 *      5005 --- 服务器异常错误
 *
 * **/
import {parseParam} from '@/utils/common'
import {cache, secretTools} from '@amix/tools';
import {notification} from "ant-design-vue"
import {get, post, postRsa} from '../lib/rest';
import config from '../lib/config';

/**
 * 用户登录
 * @param {username,password,rememberMe,language,...restParams}
 * @returns {*}
 */

function openNotification(info) { // 登陆成功跳转首页提示弹窗
	const {userName, loginAddr, loginTime} = info
	notification.open({
		message: '登录信息',
		placement: 'bottomRight',
		duration: '10',
		description: `当前登录用户:${userName}\n上次登录IP:${loginAddr}\n上次登录时间:${loginTime}`,
		className: 'notificationLogin',
		// icon: (
		//   <SmileOutlined
		//     style={{
		//       color: '#108ee9',
		//     }}
		//   />
		// ),
		style: {
			whiteSpace: 'pre-wrap',
		},
		onClick: () => {
			console.log('Notification Clicked!');
		},
	})
}

async function sendLogin(method, url, params) {
	const func = method !== 'post' ? postRsa : post;
	const result = await func(url, {}, params).catch(error => {
		if (error && error.code) {
			return error;
		}
		return {code: '5005', msg: '服务器错误'};
	});
	// 此处应进行大小写转换
	if (result.code === 'Success') {
		const session = 'X-SESSION-TOKEN';
		if (result[session]) {
			cache.setUser(result.user || {});
			cache.setSessionId(result[session]);
			get(`/auth/accessLog/lastLoginInformation/${result.user.code}`).then((result) => {
				openNotification(result);
			});
			return {code: '2000', msg: '登录成功'};
		} else {
			return {code: '5001', msg: "服务器未返回'X-SESSION-TOKEN'"};
		}
	}
	return result || {code: '5005', msg: "服务器错误"};
}

function loginEncryption(loginParams) {
	const _KEY_ = secretTools.createKey();
	cache.setItem('_KEY_', _KEY_);
	loginParams = {...loginParams, _KEY_};
	if (config.encryptionType === 'DEFAULT') {
		const GCM_IV = secretTools.AES_createIV();
		cache.setItem('AES_GCM_PKCS5_IV', GCM_IV);
		loginParams = {...loginParams, AES_GCM_PKCS5_IV: GCM_IV};
	}
	const encryptedData = secretTools.doAsymmetricEncrypt(JSON.stringify(loginParams));
	const destinyKey = secretTools.createAsymmetricDestinyKey(encryptedData);
	return sendLogin('postRsa', '/public/logon', {
		data: encryptedData,
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
			"X-Requested-With": "XMLHttpRequest",
			"destinyKey": destinyKey
		}
	});
}

function loginUnEncryption(loginParams) {
	return sendLogin('post', '/public/logon', {
		data: parseParam(loginParams),
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
			"X-Requested-With": "XMLHttpRequest"
		}
	});

}

export default function login({username, password, rememberMe, language, ...restParams}) {
	if (!username) {
		return {code: '1001', msg: langData.base.appframe.login.accountPlaceholder};
	}
	if (!password) {
		return {code: '1001', msg: langData.base.appframe.login.passwordPlaceholder};
	}
	const iv = Math.uuid(16);
	const loginParams = {
		username,
		password: `${btoa(iv)}.${secretTools.doPasswordEncrypt(password, iv)}`,
		rememberMe,
		language,
		...restParams
	};
	return config.encryption ? loginEncryption(loginParams) : loginUnEncryption(loginParams);
};
