import {cache} from '@amix/tools'
import * as rest from './rest';
import axios from 'axios';

/**
 列表导出并上传到服务器
 @param dataFormId 需导出的模版ID
 @param index
 @param tempSize
 @param tempParams objectId objectType 业务关联对象和类型
 @param cb
 @return (flag, content) 成功时(true, 文件实体) ; 失败时(false, 失败信息)
 */
const loadExport = async (dataFormId, index, tempSize, tempParams, cb) => {
	const param = '1=1';
	const sort = '1=1';

	const reqURL = rest.getRequestURL(`/export/upload/excel/${dataFormId}/${param}/${sort}/${index}-${tempSize}`);

	try {
		const response = await axios.post(reqURL, tempParams, {
			withCredentials: true,
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				'X-SESSION-TOKEN': cache.getSessionId()
			}
		})
		if (response?.data) {
			cb && cb(true, response.data);
		}
	} catch (error) {
		cb && cb(false, error);
	}
};

export {
	loadExport,
};
